/** Connexion : identifiant + mot de passe. La double authentification, si elle est active, suit sur /auth/mfa. */
import { permissionsOf, publicUser } from '../../_lib/auth';
import { logActivity, purgeExpired } from '../../_lib/audit';
import { HttpError, json, now, readJson, str } from '../../_lib/http';
import { DUMMY_HASH, verifyPassword } from '../../_lib/password';
import { clearFailures, IP_MAX_FAILURES, ipKey, lockedUntil, LOGIN_MAX_FAILURES, loginKey, recordFailure } from '../../_lib/ratelimit';
import { ABSOLUTE_TIMEOUT_MS, createSession, sessionCookie, stageOf } from '../../_lib/session';
import type { PagesFunction, UserRow } from '../../_lib/types';

const INVALID = 'Identifiant ou mot de passe incorrect.';

function lockedError(until: number): HttpError {
  const minutes = Math.max(1, Math.ceil((until - now()) / 60000));
  return new HttpError(429, 'locked', `Trop de tentatives. Réessayez dans ${minutes} min.`, { retryAfterMinutes: minutes });
}

export const onRequestPost: PagesFunction = async ({ request, env, waitUntil }) => {
  const body = await readJson(request);
  const login = str(body, 'login', { max: 64 }).trim().toLowerCase();
  const password = str(body, 'password', { max: 128 });
  if (!env.PASSWORD_PEPPER) throw new HttpError(500, 'server_misconfigured', 'Configuration serveur incomplète (PASSWORD_PEPPER).');

  const keys = [loginKey(login), await ipKey(request, env.PASSWORD_PEPPER)];
  const until = await lockedUntil(env.DB, keys);
  if (until) throw lockedError(until);

  const user = await env.DB.prepare('SELECT * FROM users WHERE login = ?').bind(login).first<UserRow>();
  // Le hachage est calculé même si le compte n'existe pas : la durée de réponse ne révèle rien.
  const passwordOk = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH, env.PASSWORD_PEPPER);

  if (!user || !passwordOk || !user.active) {
    const lockedLogin = await recordFailure(env.DB, keys[0], LOGIN_MAX_FAILURES);
    const lockedIp = await recordFailure(env.DB, keys[1], IP_MAX_FAILURES);
    if (user) {
      await logActivity(env.DB, user, 'auth.login_failed', user.login, user.active ? null : { reason: 'compte désactivé' });
      if (lockedLogin) await logActivity(env.DB, user, 'auth.locked', user.login);
    }
    if (lockedLogin || lockedIp) throw lockedError(await lockedUntil(env.DB, keys));
    throw new HttpError(401, 'invalid_credentials', INVALID);
  }

  await clearFailures(env.DB, keys[0]);
  const token = await createSession(env.DB, user, request);
  const stage = stageOf(user, false);
  if (stage !== 'mfa') {
    // Sans double authentification active, la connexion est complète dès maintenant.
    await env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').bind(now(), user.id).run();
    await logActivity(env.DB, user, 'auth.login', user.login);
  }
  waitUntil(purgeExpired(env.DB));

  return json(
    { stage, user: publicUser(user), permissions: permissionsOf(user.role) },
    { headers: { 'Set-Cookie': sessionCookie(token, ABSOLUTE_TIMEOUT_MS / 1000) } },
  );
};
