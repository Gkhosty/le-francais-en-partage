/** Codes de secours de la double authentification : 10 codes à usage unique, stockés hachés. */
import { randomToken, sha256Hex } from './crypto';
import { now } from './http';
import type { D1Database } from './types';

const CODE_COUNT = 10;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function normalize(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Remplace les codes de secours d'un compte et renvoie les nouveaux codes en clair (affichés une seule fois). */
export async function regenerateRecoveryCodes(db: D1Database, userId: number): Promise<string[]> {
  const codes = Array.from({ length: CODE_COUNT }, () => {
    const raw = randomToken(10, ALPHABET);
    return `${raw.slice(0, 5)}-${raw.slice(5)}`;
  });
  const hashes = await Promise.all(codes.map((code) => sha256Hex(normalize(code))));
  await db.batch([
    db.prepare('DELETE FROM recovery_codes WHERE user_id = ?').bind(userId),
    ...hashes.map((hash) => db.prepare('INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?)').bind(userId, hash)),
  ]);
  return codes;
}

/** Consomme un code de secours ; renvoie true s'il était valide et inutilisé. */
export async function consumeRecoveryCode(db: D1Database, userId: number, code: string): Promise<boolean> {
  const normalized = normalize(code);
  if (normalized.length !== 10) return false;
  const hash = await sha256Hex(normalized);
  const result = await db
    .prepare('UPDATE recovery_codes SET used_at = ? WHERE user_id = ? AND code_hash = ? AND used_at IS NULL')
    .bind(now(), userId, hash)
    .run();
  return result.meta.changes === 1;
}

export async function remainingRecoveryCodes(db: D1Database, userId: number): Promise<number> {
  const row = await db
    .prepare('SELECT COUNT(*) AS n FROM recovery_codes WHERE user_id = ? AND used_at IS NULL')
    .bind(userId)
    .first<{ n: number }>();
  return row?.n ?? 0;
}
