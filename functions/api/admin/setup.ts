/**
 * Installation : création du tout premier compte administrateur.
 * Possible uniquement tant qu'aucun compte n'existe, et avec le code ADMIN_SETUP_TOKEN (secret Cloudflare).
 */
import { normalizeDisplayName, normalizeLogin } from '../_lib/auth';
import { logActivity } from '../_lib/audit';
import { timingSafeEqualString } from '../_lib/crypto';
import { HttpError, json, now, readJson, str } from '../_lib/http';
import { hashPassword, passwordPolicyError } from '../_lib/password';
import type { PagesFunction } from '../_lib/types';

async function hasUsers(db: Parameters<PagesFunction>[0]['env']['DB']): Promise<boolean> {
  return (await db.prepare('SELECT 1 FROM users LIMIT 1').first()) !== null;
}

export const onRequestGet: PagesFunction = async ({ env }) => json({ needed: !(await hasUsers(env.DB)) });

export const onRequestPost: PagesFunction = async ({ request, env }) => {
  if (await hasUsers(env.DB)) throw new HttpError(409, 'already_installed', "L'installation a déjà été faite.");

  const expected = env.ADMIN_SETUP_TOKEN;
  if (!expected || expected.length < 24) {
    throw new HttpError(500, 'server_misconfigured', "Configuration serveur incomplète (ADMIN_SETUP_TOKEN).");
  }

  const body = await readJson(request);
  if (!timingSafeEqualString(str(body, 'setupToken', { max: 200 }), expected)) {
    throw new HttpError(403, 'bad_setup_token', "Code d'installation incorrect.");
  }
  const login = normalizeLogin(str(body, 'login', { max: 64 }));
  const displayName = normalizeDisplayName(str(body, 'displayName', { max: 80 }));
  const password = str(body, 'password', { max: 128 });
  const policy = passwordPolicyError(password, login);
  if (policy) throw new HttpError(400, 'weak_password', policy);

  const hash = await hashPassword(password, env.PASSWORD_PEPPER);
  const time = now();
  // Insertion conditionnelle : deux installations simultanées ne peuvent pas créer deux comptes.
  const result = await env.DB.prepare(
    `INSERT INTO users (login, display_name, role, active, password_hash, must_change_password, created_at, updated_at)
     SELECT ?, ?, 'admin', 1, ?, 0, ?, ? WHERE NOT EXISTS (SELECT 1 FROM users)`,
  )
    .bind(login, displayName, hash, time, time)
    .run();
  if (result.meta.changes !== 1) throw new HttpError(409, 'already_installed', "L'installation a déjà été faite.");

  await logActivity(env.DB, { id: result.meta.last_row_id, login }, 'setup.completed', login);
  return json({ ok: true }, { status: 201 });
};
