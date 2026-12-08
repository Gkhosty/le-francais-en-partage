/** Régénère ses codes de secours (les anciens deviennent invalides). Mot de passe exigé. */
import { requireAuth } from '../../../_lib/auth';
import { logActivity } from '../../../_lib/audit';
import { HttpError, json, readJson, str } from '../../../_lib/http';
import { regenerateRecoveryCodes } from '../../../_lib/mfa';
import { verifyPassword } from '../../../_lib/password';
import type { PagesFunction } from '../../../_lib/types';

export const onRequestPost: PagesFunction = async ({ request, env, data }) => {
  const { user } = requireAuth(data);
  if (!user.totp_secret) throw new HttpError(409, 'not_enabled', "La double authentification n'est pas active.");

  const body = await readJson(request);
  if (!(await verifyPassword(str(body, 'password', { max: 128 }), user.password_hash, env.PASSWORD_PEPPER))) {
    throw new HttpError(400, 'invalid_password', 'Mot de passe incorrect.');
  }
  const recoveryCodes = await regenerateRecoveryCodes(env.DB, user.id);
  await logActivity(env.DB, user, 'auth.recovery_codes_regenerated', user.login);
  return json({ recoveryCodes });
};
