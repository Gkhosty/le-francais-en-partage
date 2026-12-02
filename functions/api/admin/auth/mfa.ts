/** Deuxième étape de connexion : code TOTP ou code de secours. */
import { permissionsOf, publicUser, requireSession } from '../../_lib/auth';
import { logActivity } from '../../_lib/audit';
import { HttpError, json, now, readJson, str } from '../../_lib/http';
import { consumeRecoveryCode, remainingRecoveryCodes } from '../../_lib/mfa';
import { clearFailures, lockedUntil, LOGIN_MAX_FAILURES, loginKey, recordFailure } from '../../_lib/ratelimit';
import { clearSessionCookie, deleteSession, markMfaVerified, stageOf } from '../../_lib/session';
import { verifyTotp } from '../../_lib/totp';
import type { PagesFunction } from '../../_lib/types';

function lockedResponse(): Response {
  return json(
    { error: 'locked', message: 'Trop de tentatives. Reconnectez-vous plus tard.' },
    { status: 429, headers: { 'Set-Cookie': clearSessionCookie() } },
  );
}

export const onRequestPost: PagesFunction = async ({ request, env, data }) => {
  const auth = requireSession(data);
  const { user } = auth;
  if (auth.stage !== 'mfa' || !user.totp_secret) throw new HttpError(409, 'not_needed', 'Aucune vérification en attente.');

  // Les erreurs de code comptent dans le même compteur que les erreurs de mot de passe.
  const key = loginKey(user.login);
  if (await lockedUntil(env.DB, [key])) {
    await deleteSession(env.DB, auth.sessionId);
    return lockedResponse();
  }

  const body = await readJson(request);
  const code = str(body, 'code', { max: 20 }).replace(/\s+/g, '');
  let usedRecovery = false;

  const counter = await verifyTotp(user.totp_secret, code, now(), user.totp_last_counter);
  if (counter !== null) {
    await env.DB.prepare('UPDATE users SET totp_last_counter = ? WHERE id = ?').bind(counter, user.id).run();
  } else if (await consumeRecoveryCode(env.DB, user.id, code)) {
    usedRecovery = true;
  } else {
    await logActivity(env.DB, user, 'auth.mfa_failed', user.login);
    if (await recordFailure(env.DB, key, LOGIN_MAX_FAILURES)) {
      await logActivity(env.DB, user, 'auth.locked', user.login);
      await deleteSession(env.DB, auth.sessionId);
      return lockedResponse();
    }
    throw new HttpError(401, 'invalid_code', 'Code incorrect.');
  }

  await clearFailures(env.DB, key);
  await markMfaVerified(env.DB, auth.sessionId);
  await env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(now(), user.id).run();
  await logActivity(env.DB, user, 'auth.login', user.login, { doubleAuthentification: usedRecovery ? 'code de secours' : 'application' });
  if (usedRecovery) await logActivity(env.DB, user, 'auth.recovery_code_used', user.login);

  return json({
    stage: stageOf(user, true),
    user: publicUser(user),
    permissions: permissionsOf(user.role),
    recoveryCodesLeft: usedRecovery ? await remainingRecoveryCodes(env.DB, user.id) : undefined,
  });
};
