/** Lecture des statistiques de PDF par période (jours en heure de Paris, bornes incluses). */
import { catalogFiles, documentByFile, sourceLabel } from './catalog';
import { HttpError } from './http';
import { ACTION_LABELS, DEVICE_LABELS, parisDay, type Device, type PdfAction } from './stats';
import type { D1Database } from './types';

export interface Period {
  from: string;
  to: string;
}

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 800;

function validDay(value: string): boolean {
  return DAY_PATTERN.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

/** Période demandée ; par défaut les 30 derniers jours, aujourd'hui compris. */
export function periodFromUrl(url: URL, time: number): Period {
  const to = url.searchParams.get('to') || parisDay(time);
  const from = url.searchParams.get('from') || parisDay(time - 29 * 24 * 60 * 60 * 1000);
  if (!validDay(from) || !validDay(to)) throw new HttpError(400, 'invalid_input', 'Date invalide (format AAAA-MM-JJ).');
  if (from > to) throw new HttpError(400, 'invalid_input', 'La date de début doit précéder la date de fin.');
  const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000 + 1;
  if (days > MAX_DAYS) throw new HttpError(400, 'invalid_input', `Période trop longue (${MAX_DAYS} jours au maximum).`);
  return { from, to };
}

const HUMAN = 'is_bot = 0 AND day >= ? AND day <= ?';

const fileById = new Map<string, string>();
for (const doc of catalogFiles()) fileById.set(doc.id, doc.file);

interface CountRow {
  key: string | null;
  count: number;
  visitors: number;
}

async function grouped(db: D1Database, column: string, period: Period, limit = 1000): Promise<CountRow[]> {
  const { results } = await db
    .prepare(
      `SELECT ${column} AS key, COUNT(*) AS count, COUNT(DISTINCT visitor) AS visitors
       FROM pdf_events WHERE ${HUMAN} GROUP BY ${column} ORDER BY count DESC, key LIMIT ?`,
    )
    .bind(period.from, period.to, limit)
    .all<CountRow>();
  return results;
}

export interface DocumentStat {
  file: string;
  id: string | null;
  title: string;
  folder: string;
  count: number;
  visitors: number;
  actions: Record<PdfAction, number>;
  /** Clics sur les boutons du site (actions demandées). */
  requested: Record<RequestedAction, number>;
}

export type RequestedAction = 'consult' | 'open' | 'print' | 'download';

export const REQUESTED_LABELS: Record<RequestedAction, string> = {
  consult: 'Clic « Consulter »',
  open: 'Clic « Ouvrir le PDF »',
  print: 'Clic « Imprimer »',
  download: 'Clic « Télécharger »',
};

function emptyRequested(): Record<RequestedAction, number> {
  return { consult: 0, open: 0, print: 0, download: 0 };
}

function emptyActions(): Record<PdfAction, number> {
  return { print: 0, download: 0, tab: 0, embedded: 0, other: 0 };
}

export async function documentStats(db: D1Database, period: Period): Promise<DocumentStat[]> {
  const { results } = await db
    .prepare(
      `SELECT file, action, COUNT(*) AS count FROM pdf_events WHERE ${HUMAN} GROUP BY file, action`,
    )
    .bind(period.from, period.to)
    .all<{ file: string; action: PdfAction; count: number }>();
  const visitors = await grouped(db, 'file', period);
  const visitorsByFile = new Map(visitors.map((row) => [row.key ?? '', row.visitors]));

  const byFile = new Map<string, DocumentStat>();
  const entry = (file: string): DocumentStat => {
    let stat = byFile.get(file);
    if (!stat) {
      const doc = documentByFile(file);
      stat = {
        file,
        id: doc?.id ?? null,
        title: doc?.title ?? file,
        folder: doc?.folder ?? file.split('/')[0],
        count: 0,
        visitors: visitorsByFile.get(file) ?? 0,
        actions: emptyActions(),
        requested: emptyRequested(),
      };
      byFile.set(file, stat);
    }
    return stat;
  };
  for (const row of results) {
    const stat = entry(row.file);
    stat.count += row.count;
    stat.actions[row.action] = (stat.actions[row.action] ?? 0) + row.count;
  }

  const clicks = await db
    .prepare(
      `SELECT target, action, COUNT(*) AS count FROM click_events
       WHERE kind = 'click' AND is_bot = 0 AND day >= ? AND day <= ? GROUP BY target, action`,
    )
    .bind(period.from, period.to)
    .all<{ target: string; action: RequestedAction; count: number }>();
  for (const row of clicks.results) {
    const file = fileById.get(row.target);
    if (!file) continue;
    entry(file).requested[row.action] += row.count;
  }

  const total = (d: DocumentStat) => d.count + Object.values(d.requested).reduce((a, b) => a + b, 0);
  return [...byFile.values()].sort((a, b) => b.count - a.count || total(b) - total(a) || a.title.localeCompare(b.title));
}

export async function clickOverview(db: D1Database, period: Period) {
  const actions = await db
    .prepare(
      `SELECT action, COUNT(*) AS count FROM click_events WHERE kind = 'click' AND is_bot = 0 AND day >= ? AND day <= ? GROUP BY action`,
    )
    .bind(period.from, period.to)
    .all<{ action: RequestedAction; count: number }>();
  const pages = await db
    .prepare(
      `SELECT target, COUNT(*) AS count, COUNT(DISTINCT visitor) AS visitors FROM click_events
       WHERE kind = 'page' AND is_bot = 0 AND day >= ? AND day <= ? GROUP BY target ORDER BY count DESC, target LIMIT 60`,
    )
    .bind(period.from, period.to)
    .all<{ target: string; count: number; visitors: number }>();
  const totals = await db
    .prepare(
      `SELECT SUM(CASE WHEN kind = 'page' THEN 1 ELSE 0 END) AS pageViews,
              SUM(CASE WHEN kind = 'click' THEN 1 ELSE 0 END) AS clicks,
              COUNT(DISTINCT visitor) AS visitors
       FROM click_events WHERE is_bot = 0 AND day >= ? AND day <= ?`,
    )
    .bind(period.from, period.to)
    .first<{ pageViews: number | null; clicks: number | null; visitors: number }>();
  return {
    pageViews: totals?.pageViews ?? 0,
    clicks: totals?.clicks ?? 0,
    visitors: totals?.visitors ?? 0,
    actions: (Object.keys(REQUESTED_LABELS) as RequestedAction[]).map((action) => ({
      action,
      label: REQUESTED_LABELS[action],
      count: actions.results.find((r) => r.action === action)?.count ?? 0,
    })),
    pages: pages.results.map((row) => ({ path: row.target, label: sourceLabel(row.target), count: row.count, visitors: row.visitors })),
  };
}

export interface DailyStat {
  day: string;
  count: number;
  visitors: number;
  pageViews: number;
}

export async function dailyStats(db: D1Database, period: Period): Promise<DailyStat[]> {
  const rows = await grouped(db, 'day', period, MAX_DAYS);
  const views = await db
    .prepare(`SELECT day, COUNT(*) AS n FROM click_events WHERE kind = 'page' AND is_bot = 0 AND day >= ? AND day <= ? GROUP BY day`)
    .bind(period.from, period.to)
    .all<{ day: string; n: number }>();
  const byDay = new Map<string, DailyStat>();
  for (const row of rows) byDay.set(row.key ?? '', { day: row.key ?? '', count: row.count, visitors: row.visitors, pageViews: 0 });
  for (const row of views.results) {
    const stat = byDay.get(row.day) ?? { day: row.day, count: 0, visitors: 0, pageViews: 0 };
    stat.pageViews = row.n;
    byDay.set(row.day, stat);
  }
  return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day));
}

export async function overview(db: D1Database, period: Period) {
  const totals = await db
    .prepare(`SELECT COUNT(*) AS count, COUNT(DISTINCT visitor) AS visitors, COUNT(DISTINCT file) AS documents FROM pdf_events WHERE ${HUMAN}`)
    .bind(period.from, period.to)
    .first<{ count: number; visitors: number; documents: number }>();
  const bots = await db
    .prepare('SELECT COUNT(*) AS n FROM pdf_events WHERE is_bot = 1 AND day >= ? AND day <= ?')
    .bind(period.from, period.to)
    .first<{ n: number }>();
  const first = await db
    .prepare('SELECT MIN(at) AS at FROM (SELECT MIN(at) AS at FROM pdf_events UNION ALL SELECT MIN(at) FROM click_events)')
    .first<{ at: number | null }>();

  const [actions, devices, sources, countries, daily, documents, requested] = await Promise.all([
    grouped(db, 'action', period),
    grouped(db, 'device', period),
    grouped(db, 'source', period, 15),
    grouped(db, 'country', period, 10),
    dailyStats(db, period),
    documentStats(db, period),
    clickOverview(db, period),
  ]);

  const folders = new Map<string, { folder: string; count: number; documents: number }>();
  for (const doc of documents) {
    const folder = folders.get(doc.folder) ?? { folder: doc.folder, count: 0, documents: 0 };
    folder.count += doc.count;
    folder.documents += 1;
    folders.set(doc.folder, folder);
  }

  return {
    period,
    collectingSince: first?.at ?? null,
    totals: { count: totals?.count ?? 0, visitors: totals?.visitors ?? 0, documents: totals?.documents ?? 0, bots: bots?.n ?? 0 },
    actions: (Object.keys(ACTION_LABELS) as PdfAction[]).map((action) => {
      const row = actions.find((r) => r.key === action);
      return { action, label: ACTION_LABELS[action], count: row?.count ?? 0 };
    }),
    devices: (Object.keys(DEVICE_LABELS) as Device[]).map((device) => {
      const row = devices.find((r) => r.key === device);
      return { device, label: DEVICE_LABELS[device], count: row?.count ?? 0 };
    }),
    sources: sources.map((row) => ({ source: row.key, label: sourceLabel(row.key), count: row.count })),
    countries: countries.map((row) => ({ country: row.key, count: row.count })),
    daily,
    documents,
    requested,
    folders: [...folders.values()].sort((a, b) => b.count - a.count || a.folder.localeCompare(b.folder)),
  };
}

export interface RawEvent {
  at: number;
  day: string;
  file: string;
  action: PdfAction;
  revalidated: number;
  device: Device;
  source: string | null;
  country: string | null;
}

export async function rawEvents(db: D1Database, period: Period, limit: number): Promise<RawEvent[]> {
  const { results } = await db
    .prepare(
      `SELECT at, day, file, action, revalidated, device, source, country FROM pdf_events WHERE ${HUMAN} ORDER BY at DESC LIMIT ?`,
    )
    .bind(period.from, period.to, limit)
    .all<RawEvent>();
  return results;
}
