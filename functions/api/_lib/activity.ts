/** Lecture filtrée de l'historique (consultation et export). */
import { ACTIVITY_LABELS, type ActivityAction } from './audit';
import { HttpError } from './http';
import type { D1Database } from './types';

export interface ActivityRow {
  id: number;
  at: number;
  user_id: number | null;
  user_login: string | null;
  action: ActivityAction;
  target: string | null;
  details: string | null;
}

export interface ActivityFilters {
  from: number | null;
  to: number | null;
  action: string | null;
  user: string | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** « AAAA-MM-JJ » en heure de Paris → horodatage (ms). end = fin de journée incluse. */
export function parseDay(value: string | null, end: boolean): number | null {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new HttpError(400, 'invalid_input', 'Date invalide (format AAAA-MM-JJ).');
  const utc = Date.parse(`${value}T00:00:00Z`);
  if (Number.isNaN(utc)) throw new HttpError(400, 'invalid_input', 'Date invalide.');
  const offset = parisOffsetMs(utc);
  return utc - offset + (end ? DAY_MS : 0);
}

/** Décalage de l'heure de Paris par rapport à UTC à un instant donné (heure d'été comprise). */
function parisOffsetMs(utc: number): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(utc));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute')) - utc;
}

export function filtersFromUrl(url: URL): ActivityFilters {
  const action = url.searchParams.get('action');
  if (action && !(action in ACTIVITY_LABELS)) throw new HttpError(400, 'invalid_input', 'Type d’action inconnu.');
  const user = url.searchParams.get('user');
  return {
    from: parseDay(url.searchParams.get('from'), false),
    to: parseDay(url.searchParams.get('to'), true),
    action: action || null,
    user: user ? user.trim().toLowerCase().slice(0, 64) : null,
  };
}

function where(filters: ActivityFilters): { sql: string; values: unknown[] } {
  const clauses: string[] = [];
  const values: unknown[] = [];
  if (filters.from !== null) {
    clauses.push('at >= ?');
    values.push(filters.from);
  }
  if (filters.to !== null) {
    clauses.push('at < ?');
    values.push(filters.to);
  }
  if (filters.action) {
    clauses.push('action = ?');
    values.push(filters.action);
  }
  if (filters.user) {
    clauses.push('user_login = ?');
    values.push(filters.user);
  }
  return { sql: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', values };
}

export async function countActivity(db: D1Database, filters: ActivityFilters): Promise<number> {
  const { sql, values } = where(filters);
  const row = await db.prepare(`SELECT COUNT(*) AS n FROM activity ${sql}`).bind(...values).first<{ n: number }>();
  return row?.n ?? 0;
}

export async function listActivity(db: D1Database, filters: ActivityFilters, limit: number, offset: number): Promise<ActivityRow[]> {
  const { sql, values } = where(filters);
  const { results } = await db
    .prepare(`SELECT * FROM activity ${sql} ORDER BY at DESC, id DESC LIMIT ? OFFSET ?`)
    .bind(...values, limit, offset)
    .all<ActivityRow>();
  return results;
}

export function presentActivity(row: ActivityRow) {
  let details: Record<string, unknown> | null = null;
  if (row.details) {
    try {
      details = JSON.parse(row.details) as Record<string, unknown>;
    } catch {
      details = null;
    }
  }
  return {
    id: row.id,
    at: row.at,
    user: row.user_login,
    action: row.action,
    label: ACTIVITY_LABELS[row.action] ?? row.action,
    target: row.target,
    details,
  };
}
