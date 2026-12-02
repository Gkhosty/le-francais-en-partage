/** Réinitialise le mot de passe d'un autre compte : mot de passe provisoire, à changer à la connexion suivante. */
import { requireAuth } from '../../../_lib/auth';
import { logActivity } from '../../../_lib/audit';
import { HttpError, json, now } from '../../../_lib/http';
import { hashPassword } from '../../../_lib/password';
import { clearFailures, loginKey } from '../../../_lib/ratelimit';
import { deleteUserSessions } from '../../../_lib/session';
import { findUser, temporaryPassword } from '../../../_lib/users';
import type { PagesFunction } from '../../../_lib/types';

export const onRequestPost: PagesFunction<'id'> = async ({ env, data, params }) => {
  const auth = requireAuth(data, 'users.manage');
  const user = await findUser(env.DB, params.id);
  if (user.id === auth.user.id) throw new HttpError(409, 'self_change', 'Utilisez « Mon compte » pour changer votre mot de passe.');

  const password = temporaryPassword();
  await env.DB.prepare('UPDATE users SET password_hash = ?, must_change_password = 1, updated_at = ? WHERE id = ?')
    .bind(await hashPassword(password, env.PASSWORD_PEPPER), now(), user.id)
    .run();
  await deleteUserSessions(env.DB, user.id);
  await clearFailures(env.DB, loginKey(user.login));
  await logActivity(env.DB, auth.user, 'user.password_reset', user.login);
  return json({ temporaryPassword: password });
};
