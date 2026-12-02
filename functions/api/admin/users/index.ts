/** Liste et création des comptes (rôle admin). */
import { isRole, normalizeDisplayName, normalizeLogin, publicUser, requireAuth } from '../../_lib/auth';
import { logActivity } from '../../_lib/audit';
import { HttpError, json, now, readJson, str } from '../../_lib/http';
import { hashPassword } from '../../_lib/password';
import { temporaryPassword } from '../../_lib/users';
import type { PagesFunction, UserRow } from '../../_lib/types';

export const onRequestGet: PagesFunction = async ({ env, data }) => {
  requireAuth(data, 'users.manage');
  const { results } = await env.DB.prepare('SELECT * FROM users ORDER BY active DESC, login').all<UserRow>();
  return json({ users: results.map(publicUser) });
};

export const onRequestPost: PagesFunction = async ({ request, env, data }) => {
  const auth = requireAuth(data, 'users.manage');
  const body = await readJson(request);
  const login = normalizeLogin(str(body, 'login', { max: 64 }));
  const displayName = normalizeDisplayName(str(body, 'displayName', { max: 80 }));
  const role = body.role;
  if (!isRole(role)) throw new HttpError(400, 'invalid_input', 'Rôle invalide.');

  const exists = await env.DB.prepare('SELECT 1 FROM users WHERE login = ?').bind(login).first();
  if (exists) throw new HttpError(409, 'login_taken', 'Cet identifiant est déjà utilisé.');

  const password = temporaryPassword();
  const time = now();
  const result = await env.DB.prepare(
    `INSERT INTO users (login, display_name, role, active, password_hash, must_change_password, created_at, updated_at)
     VALUES (?, ?, ?, 1, ?, 1, ?, ?)`,
  )
    .bind(login, displayName, role, await hashPassword(password, env.PASSWORD_PEPPER), time, time)
    .run();

  const user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(result.meta.last_row_id).first<UserRow>();
  await logActivity(env.DB, auth.user, 'user.created', login, { role });
  // Le mot de passe provisoire n'est renvoyé qu'une fois : il n'est stocké nulle part en clair.
  return json({ user: user ? publicUser(user) : null, temporaryPassword: password }, { status: 201 });
};
