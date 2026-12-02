/** Règles communes de gestion des comptes. */
import { randomToken } from './crypto';
import { HttpError } from './http';
import type { D1Database, UserRow } from './types';

/** Mot de passe provisoire de 16 caractères (conforme à la règle des 14 caractères minimum). */
export function temporaryPassword(): string {
  return randomToken(16);
}

export async function findUser(db: D1Database, rawId: string | string[]): Promise<UserRow> {
  const id = Number(Array.isArray(rawId) ? rawId[0] : rawId);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, 'not_found', 'Compte introuvable.');
  const user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<UserRow>();
  if (!user) throw new HttpError(404, 'not_found', 'Compte introuvable.');
  return user;
}

/** Refuse toute opération qui laisserait la plateforme sans administrateur actif. */
export async function assertAnotherActiveAdmin(db: D1Database, userId: number): Promise<void> {
  const row = await db
    .prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1 AND id <> ?")
    .bind(userId)
    .first<{ n: number }>();
  if (!row || row.n < 1) {
    throw new HttpError(409, 'last_admin', 'Impossible : ce compte est le dernier administrateur actif.');
  }
}
