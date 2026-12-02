/** Réinitialise la double authentification d'un autre compte (téléphone perdu) : il devra la reconfigurer. */
import { requireAuth } from '../../../_lib/auth';
import { logActivity } from '../../../_lib/audit';
import { HttpError, json, now } from '../../../_lib/http';
import { deleteUserSessions } from '../../../_lib/session';
import { findUser } from '../../../_lib/users';
import type { PagesFunction } from '../../../_lib/types';

export const onRequestPost: PagesFunction<'id'> = async ({ env, data, params }) => {
  const auth = requireAuth(data, 'users.manage');
  const user = await findUser(env.DB, params.id);
  if (user.id === auth.user.id) throw new HttpError(409, 'self_change', 'Vous ne pouvez pas réinitialiser votre propre double authentification.');

  await env.DB.batch([
    env.DB.prepare('UPDATE users SET totp_secret = NULL, totp_pending_secret = NULL, totp_last_counter = 0, updated_at = ? WHERE id = ?').bind(now(), user.id),
    env.DB.prepare('DELETE FROM recovery_codes WHERE user_id = ?').bind(user.id),
  ]);
  await deleteUserSessions(env.DB, user.id);
  await logActivity(env.DB, auth.user, 'user.totp_reset', user.login);
  return json({ ok: true });
};
