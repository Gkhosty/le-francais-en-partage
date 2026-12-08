/**
 * Protection contre la force brute : compteurs d'échecs par identifiant et par adresse.
 * L'adresse IP n'est jamais stockée en clair : seule une empreinte HMAC (clé = poivre serveur) est conservée.
 */
import { hmacSha256, toHex } from './crypto';
import { now } from './http';
import type { D1Database } from './types';

export const LOGIN_MAX_FAILURES = 5;
export const IP_MAX_FAILURES = 20;
const BASE_LOCK_MS = 15 * 60 * 1000;
const MAX_LOCK_MS = 24 * 60 * 60 * 1000;
/** Un compteur sans nouvel échec depuis 24 h repart de zéro. */
const RESET_AFTER_MS = 24 * 60 * 60 * 1000;

interface AttemptRow {
  key: string;
  failures: number;
  locked_until: number;
  updated_at: number;
}

export async function ipKey(request: Request, pepper: string): Promise<string> {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'inconnue';
  return `ip:${toHex(await hmacSha256(pepper, `ip:${ip}`)).slice(0, 32)}`;
}

export function loginKey(login: string): string {
  return `login:${login.trim().toLowerCase()}`;
}

/** Renvoie la date de fin de blocage (ms) si l'une des clés est bloquée, sinon 0. */
export async function lockedUntil(db: D1Database, keys: string[]): Promise<number> {
  const time = now();
  let until = 0;
  for (const key of keys) {
    const row = await db.prepare('SELECT * FROM login_attempts WHERE key = ?').bind(key).first<AttemptRow>();
    if (row && row.locked_until > time) until = Math.max(until, row.locked_until);
  }
  return until;
}

/** Enregistre un échec ; renvoie true si cet échec déclenche un blocage. */
export async function recordFailure(db: D1Database, key: string, maxFailures: number): Promise<boolean> {
  const time = now();
  const row = await db.prepare('SELECT * FROM login_attempts WHERE key = ?').bind(key).first<AttemptRow>();
  const previous = row && time - row.updated_at < RESET_AFTER_MS ? row.failures : 0;
  const failures = previous + 1;
  let locked = 0;
  if (failures >= maxFailures) {
    // 15 min au seuil, puis durée doublée à chaque échec supplémentaire, plafonnée à 24 h.
    locked = time + Math.min(BASE_LOCK_MS * 2 ** (failures - maxFailures), MAX_LOCK_MS);
  }
  await db
    .prepare(
      `INSERT INTO login_attempts (key, failures, locked_until, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET failures = excluded.failures, locked_until = excluded.locked_until, updated_at = excluded.updated_at`,
    )
    .bind(key, failures, locked, time)
    .run();
  return locked > 0;
}

export async function clearFailures(db: D1Database, key: string): Promise<void> {
  await db.prepare('DELETE FROM login_attempts WHERE key = ?').bind(key).run();
}
