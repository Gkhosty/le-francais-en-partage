/**
 * Tableau de bord : uniquement des données réellement enregistrées.
 * Les statistiques de fréquentation ne sont pas encore collectées (lot 2) : elles sont signalées comme absentes.
 */
import { presentActivity, type ActivityRow } from '../_lib/activity';
import { permissionsOf, requireAuth } from '../_lib/auth';
import { json, now } from '../_lib/http';
import type { PagesFunction } from '../_lib/types';

export const onRequestGet: PagesFunction = async ({ env, data }) => {
  const { user } = requireAuth(data);
  const canSeeActivity = permissionsOf(user.role).includes('activity.read');

  const users = await env.DB.prepare(
    "SELECT COUNT(*) AS total, SUM(active) AS active, SUM(CASE WHEN role = 'admin' AND active = 1 THEN 1 ELSE 0 END) AS admins FROM users",
  ).first<{ total: number; active: number; admins: number }>();
  const sessions = await env.DB.prepare('SELECT COUNT(DISTINCT user_id) AS n FROM sessions WHERE expires_at > ?')
    .bind(now())
    .first<{ n: number }>();

  let recentActivity: ReturnType<typeof presentActivity>[] = [];
  let failedLogins24h: number | null = null;
  if (canSeeActivity) {
    const { results } = await env.DB.prepare('SELECT * FROM activity ORDER BY at DESC, id DESC LIMIT 8').all<ActivityRow>();
    recentActivity = results.map(presentActivity);
    const failed = await env.DB.prepare("SELECT COUNT(*) AS n FROM activity WHERE action = 'auth.login_failed' AND at > ?")
      .bind(now() - 24 * 60 * 60 * 1000)
      .first<{ n: number }>();
    failedLogins24h = failed?.n ?? 0;
  }

  return json({
    users: { total: users?.total ?? 0, active: users?.active ?? 0, admins: users?.admins ?? 0 },
    connectedAccounts: sessions?.n ?? 0,
    failedLogins24h,
    recentActivity,
    statistics: { collecting: false },
  });
};
