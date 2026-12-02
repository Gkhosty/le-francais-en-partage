/** Désactive sa propre double authentification (interdit au rôle admin, pour qui elle est obligatoire). */
import { publicUser, requireAuth } from '../../../_lib/auth';
import { logActivity } from '../../../_lib/audit';
import { HttpError, json, now, readJson, str } from '../../../_lib/http';
import { verifyPassword } from '../../../_lib/password';
import type { PagesFunction } from '../../../_lib/types';

export const onRequestPost: PagesFunction = async ({ request, env, data }) => {
  const { user } = requireAuth(data);
  if (user.role === 'admin') throw new HttpError(403, 'forbidden', 'La double authentification est obligatoire pour le rôle administrateur.');
  if (!user.totp_secret) throw new HttpError(409, 'not_enabled', "La double authentification n'est pas active.");

  const body = await readJson(request);
  if (!(await verifyPassword(str(body, 'password', { max: 128 }), user.password_hash, env.PASSWORD_PEPPER))) {
    throw new HttpError(400, 'invalid_password', 'Mot de passe incorrect.');
  }

  await env.DB.batch([
    env.DB.prepare('UPDATE users SET totp_secret = NULL, totp_pending_secret = NULL, totp_last_counter = 0, updated_at = ? WHERE id = ?').bind(now(), user.id),
    env.DB.prepare('DELETE FROM recovery_codes WHERE user_id = ?').bind(user.id),
  ]);
  await logActivity(env.DB, user, 'auth.totp_disabled', user.login);
  return json({ user: publicUser({ ...user, totp_secret: null }) });
};
