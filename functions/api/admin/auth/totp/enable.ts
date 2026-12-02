/** Active la double authentification après vérification d'un premier code ; renvoie les codes de secours. */
import { permissionsOf, publicUser, requireSession } from '../../../_lib/auth';
import { logActivity } from '../../../_lib/audit';
import { HttpError, json, now, readJson, str } from '../../../_lib/http';
import { regenerateRecoveryCodes } from '../../../_lib/mfa';
import { deleteUserSessions, markMfaVerified, stageOf } from '../../../_lib/session';
import { verifyTotp } from '../../../_lib/totp';
import type { PagesFunction } from '../../../_lib/types';

export const onRequestPost: PagesFunction = async ({ request, env, data }) => {
  const auth = requireSession(data);
  if (auth.stage !== 'enroll' && auth.stage !== 'full') {
    throw new HttpError(403, 'stage_incomplete', 'Terminez la connexion.', { stage: auth.stage });
  }
  const { user } = auth;
  if (user.totp_secret) throw new HttpError(409, 'already_enabled', 'La double authentification est déjà active.');
  if (!user.totp_pending_secret) throw new HttpError(409, 'no_pending_secret', "Recommencez l'activation.");

  const body = await readJson(request);
  const code = str(body, 'code', { max: 10 }).replace(/\s+/g, '');
  const counter = await verifyTotp(user.totp_pending_secret, code, now(), 0);
  if (counter === null) throw new HttpError(400, 'invalid_code', "Code incorrect. Vérifiez l'heure de votre téléphone et réessayez.");

  await env.DB.prepare(
    'UPDATE users SET totp_secret = totp_pending_secret, totp_pending_secret = NULL, totp_last_counter = ?, updated_at = ? WHERE id = ?',
  )
    .bind(counter, now(), user.id)
    .run();
  await markMfaVerified(env.DB, auth.sessionId);
  await deleteUserSessions(env.DB, user.id, auth.sessionId);
  const recoveryCodes = await regenerateRecoveryCodes(env.DB, user.id);
  await logActivity(env.DB, user, 'auth.totp_enabled', user.login);

  const updated = { ...user, totp_secret: user.totp_pending_secret, totp_pending_secret: null };
  return json({ stage: stageOf(updated, true), user: publicUser(updated), permissions: permissionsOf(user.role), recoveryCodes });
};
