/**
 * Sessions d'administration.
 * Le navigateur garde un jeton aléatoire de 256 bits dans un cookie HttpOnly limité à /api/admin ;
 * la base ne stocke que son empreinte SHA-256.
 */
import { randomBytes, sha256Hex, toBase64Url } from './crypto';
import { now } from './http';
import type { D1Database, Stage, UserRow } from './types';

export const SESSION_COOKIE = '__Secure-lfp_admin';
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
export const ABSOLUTE_TIMEOUT_MS = 8 * 60 * 60 * 1000;
/** Délai pour terminer la double authentification ou le changement de mot de passe après la saisie du mot de passe. */
export const PENDING_TIMEOUT_MS = 10 * 60 * 1000;
/** On n'écrit last_seen_at qu'une fois par minute au plus, pour limiter les écritures. */
const TOUCH_INTERVAL_MS = 60 * 1000;

interface SessionRow {
  id: string;
  user_id: number;
  created_at: number;
  last_seen_at: number;
  expires_at: number;
  mfa_verified: number;
}

export function stageOf(user: UserRow, mfaVerified: boolean): Stage {
  if (user.totp_secret && !mfaVerified) return 'mfa';
  if (user.must_change_password) return 'password';
  if (user.role === 'admin' && !user.totp_secret) return 'enroll';
  return 'full';
}

export function readSessionToken(request: Request): string | null {
  const header = request.headers.get('Cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === SESSION_COOKIE) {
      const value = rest.join('=');
      return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : null;
    }
  }
  return null;
}

export function sessionCookie(token: string, maxAgeSeconds: number): string {
  return `${SESSION_COOKIE}=${token}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export async function createSession(db: D1Database, user: UserRow, request: Request): Promise<string> {
  const token = toBase64Url(randomBytes(32));
  const id = await sha256Hex(token);
  const time = now();
  const userAgent = (request.headers.get('User-Agent') ?? '').slice(0, 200);
  await db
    .prepare('INSERT INTO sessions (id, user_id, created_at, last_seen_at, expires_at, mfa_verified, user_agent) VALUES (?, ?, ?, ?, ?, 0, ?)')
    .bind(id, user.id, time, time, time + ABSOLUTE_TIMEOUT_MS, userAgent)
    .run();
  return token;
}

export interface ResolvedSession {
  id: string;
  user: UserRow;
  mfaVerified: boolean;
}

/** Retrouve la session valide associée au jeton, ou null (expirée, inconnue, compte désactivé). */
export async function resolveSession(db: D1Database, token: string): Promise<ResolvedSession | null> {
  const id = await sha256Hex(token);
  const session = await db.prepare('SELECT * FROM sessions WHERE id = ?').bind(id).first<SessionRow>();
  if (!session) return null;

  const time = now();
  const user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(session.user_id).first<UserRow>();
  const mfaVerified = session.mfa_verified === 1;
  const pending = user ? stageOf(user, mfaVerified) !== 'full' : false;
  const idleLimit = pending ? PENDING_TIMEOUT_MS : IDLE_TIMEOUT_MS;

  if (!user || !user.active || session.expires_at <= time || time - session.last_seen_at > idleLimit) {
    await db.prepare('DELETE FROM sessions WHERE id = ?').bind(id).run();
    return null;
  }

  if (time - session.last_seen_at > TOUCH_INTERVAL_MS) {
    await db.prepare('UPDATE sessions SET last_seen_at = ? WHERE id = ?').bind(time, id).run();
  }
  return { id, user, mfaVerified };
}

export async function markMfaVerified(db: D1Database, sessionId: string): Promise<void> {
  await db.prepare('UPDATE sessions SET mfa_verified = 1, last_seen_at = ? WHERE id = ?').bind(now(), sessionId).run();
}

export async function deleteSession(db: D1Database, sessionId: string): Promise<void> {
  await db.prepare('DELETE FROM sessions WHERE id = ?').bind(sessionId).run();
}

/** Ferme toutes les sessions d'un compte, sauf éventuellement la session courante. */
export async function deleteUserSessions(db: D1Database, userId: number, exceptSessionId?: string): Promise<void> {
  if (exceptSessionId) {
    await db.prepare('DELETE FROM sessions WHERE user_id = ? AND id <> ?').bind(userId, exceptSessionId).run();
  } else {
    await db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId).run();
  }
}
