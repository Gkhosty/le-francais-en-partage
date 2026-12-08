/** Prépare l'activation de la double authentification : nouveau secret en attente, à confirmer par un code. */
import { requireSession } from '../../../_lib/auth';
import { HttpError, json, now } from '../../../_lib/http';
import { generateTotpSecret, otpauthUri } from '../../../_lib/totp';
import type { PagesFunction } from '../../../_lib/types';

export const onRequestPost: PagesFunction = async ({ env, data }) => {
  const auth = requireSession(data);
  if (auth.stage !== 'enroll' && auth.stage !== 'full') {
    throw new HttpError(403, 'stage_incomplete', 'Terminez la connexion.', { stage: auth.stage });
  }
  if (auth.user.totp_secret) throw new HttpError(409, 'already_enabled', 'La double authentification est déjà active.');

  const secret = generateTotpSecret();
  await env.DB.prepare('UPDATE users SET totp_pending_secret = ?, updated_at = ? WHERE id = ?').bind(secret, now(), auth.user.id).run();
  return json({ secret, uri: otpauthUri(secret, auth.user.login) });
};
