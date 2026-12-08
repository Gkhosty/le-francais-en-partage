/** Modification et suppression d'un compte (rôle admin). */
import { isRole, normalizeDisplayName, publicUser, requireAuth } from '../../_lib/auth';
import { logActivity } from '../../_lib/audit';
import { HttpError, json, now, readJson } from '../../_lib/http';
import { deleteUserSessions } from '../../_lib/session';
import { assertAnotherActiveAdmin, findUser } from '../../_lib/users';
import type { PagesFunction, UserRow } from '../../_lib/types';

export const onRequestPatch: PagesFunction<'id'> = async ({ request, env, data, params }) => {
  const auth = requireAuth(data, 'users.manage');
  const user = await findUser(env.DB, params.id);
  const body = await readJson(request);
  const self = user.id === auth.user.id;

  const changes: Partial<Pick<UserRow, 'display_name' | 'role' | 'active'>> = {};
  if (body.displayName !== undefined) {
    if (typeof body.displayName !== 'string') throw new HttpError(400, 'invalid_input', 'Nom affiché invalide.');
    changes.display_name = normalizeDisplayName(body.displayName);
  }
  if (body.role !== undefined) {
    if (!isRole(body.role)) throw new HttpError(400, 'invalid_input', 'Rôle invalide.');
    changes.role = body.role;
  }
  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') throw new HttpError(400, 'invalid_input', 'Statut invalide.');
    changes.active = body.active ? 1 : 0;
  }

  const losesAdmin = user.role === 'admin' && user.active === 1 && ((changes.role && changes.role !== 'admin') || changes.active === 0);
  if (losesAdmin) {
    if (self) throw new HttpError(409, 'self_change', 'Vous ne pouvez pas retirer vos propres droits ni désactiver votre compte.');
    await assertAnotherActiveAdmin(env.DB, user.id);
  }
  if (Object.keys(changes).length === 0) return json({ user: publicUser(user) });

  const updated: UserRow = { ...user, ...changes, updated_at: now() };
  await env.DB.prepare('UPDATE users SET display_name = ?, role = ?, active = ?, updated_at = ? WHERE id = ?')
    .bind(updated.display_name, updated.role, updated.active, updated.updated_at, user.id)
    .run();
  // Un changement de rôle ou une désactivation prend effet immédiatement : les sessions sont fermées.
  if ((changes.role && changes.role !== user.role) || changes.active === 0) await deleteUserSessions(env.DB, user.id);

  const details: Record<string, unknown> = {};
  if (changes.display_name !== undefined && changes.display_name !== user.display_name) details.nom = changes.display_name;
  if (changes.role !== undefined && changes.role !== user.role) details.role = `${user.role} → ${changes.role}`;
  if (changes.active !== undefined && changes.active !== user.active) details.actif = changes.active === 1;
  await logActivity(env.DB, auth.user, 'user.updated', user.login, details);
  return json({ user: publicUser(updated) });
};

export const onRequestDelete: PagesFunction<'id'> = async ({ env, data, params }) => {
  const auth = requireAuth(data, 'users.manage');
  const user = await findUser(env.DB, params.id);
  if (user.id === auth.user.id) throw new HttpError(409, 'self_change', 'Vous ne pouvez pas supprimer votre propre compte.');
  if (user.role === 'admin' && user.active === 1) await assertAnotherActiveAdmin(env.DB, user.id);

  await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id).run();
  await logActivity(env.DB, auth.user, 'user.deleted', user.login);
  return json({ ok: true });
};
