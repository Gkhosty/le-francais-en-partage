/** Déconnexion : la session est supprimée côté serveur et le cookie effacé. */
import { logActivity } from '../../_lib/audit';
import { json } from '../../_lib/http';
import { clearSessionCookie, deleteSession } from '../../_lib/session';
import type { PagesFunction } from '../../_lib/types';

export const onRequestPost: PagesFunction = async ({ env, data }) => {
  if (data.auth) {
    await deleteSession(env.DB, data.auth.sessionId);
    if (data.auth.stage === 'full') await logActivity(env.DB, data.auth.user, 'auth.logout', data.auth.user.login);
  }
  return json({ ok: true }, { headers: { 'Set-Cookie': clearSessionCookie() } });
};
