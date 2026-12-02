/** Changement de son propre mot de passe (obligatoire après un mot de passe provisoire). */
import { requireSession } from '../../_lib/auth';
import { logActivity } from '../../_lib/audit';
import { HttpError, json, now, readJson, str } from '../../_lib/http';
import { hashPassword, passwordPolicyError, verifyPassword } from '../../_lib/password';
import { LOGIN_MAX_FAILURES, loginKey, recordFailure } from '../../_lib/ratelimit';
import { deleteUserSessions, stageOf } from '../../_lib/session';
import type { PagesFunction } from '../../_lib/types';

export const onRequestPost: PagesFunction = async ({ request, env, data }) => {
  const auth = requireSession(data);
  if (auth.stage === 'mfa') throw new HttpError(403, 'stage_incomplete', 'Terminez la double authentification.', { stage: auth.stage });
  const { user } = auth;

  const body = await readJson(request);
  const current = str(body, 'currentPassword', { max: 128 });
  const next = str(body, 'newPassword', { max: 128 });

  if (!(await verifyPassword(current, user.password_hash, env.PASSWORD_PEPPER))) {
    await recordFailure(env.DB, loginKey(user.login), LOGIN_MAX_FAILURES);
    throw new HttpError(400, 'invalid_password', 'Mot de passe actuel incorrect.');
  }
  const policy = passwordPolicyError(next, user.login);
  if (policy) throw new HttpError(400, 'weak_password', policy);
  if (next === current) throw new HttpError(400, 'weak_password', "Le nouveau mot de passe doit être différent de l'actuel.");

  const hash = await hashPassword(next, env.PASSWORD_PEPPER);
  await env.DB.prepare('UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?')
    .bind(hash, now(), user.id)
    .run();
  // Les autres sessions ouvertes avec l'ancien mot de passe sont fermées.
  await deleteUserSessions(env.DB, user.id, auth.sessionId);
  await logActivity(env.DB, user, 'auth.password_changed', user.login);

  // Ici la double authentification éventuelle est déjà faite (l'étape « mfa » est refusée plus haut).
  return json({ ok: true, stage: stageOf({ ...user, must_change_password: 0 }, true) });
};
