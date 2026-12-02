/** Paramètres de l'administration (rôle admin). */
import { requireAuth } from '../_lib/auth';
import { logActivity } from '../_lib/audit';
import { HttpError, json, readJson } from '../_lib/http';
import { PBKDF2_ITERATIONS } from '../_lib/password';
import { ABSOLUTE_TIMEOUT_MS, IDLE_TIMEOUT_MS } from '../_lib/session';
import type { D1Database, PagesFunction } from '../_lib/types';

async function retentionMonths(db: D1Database): Promise<number> {
  const row = await db.prepare("SELECT value FROM settings WHERE key = 'activity_retention_months'").first<{ value: string }>();
  return Number(row?.value) || 13;
}

export const onRequestGet: PagesFunction = async ({ env, data }) => {
  requireAuth(data, 'settings.manage');
  return json({
    activityRetentionMonths: await retentionMonths(env.DB),
    security: {
      passwordHashing: `PBKDF2-SHA256, ${PBKDF2_ITERATIONS.toLocaleString('fr-FR')} itérations, sel et poivre`,
      idleTimeoutMinutes: IDLE_TIMEOUT_MS / 60000,
      absoluteTimeoutHours: ABSOLUTE_TIMEOUT_MS / 3600000,
      setupTokenConfigured: Boolean(env.ADMIN_SETUP_TOKEN),
    },
  });
};

export const onRequestPut: PagesFunction = async ({ request, env, data }) => {
  const auth = requireAuth(data, 'settings.manage');
  const body = await readJson(request);
  const months = body.activityRetentionMonths;
  if (typeof months !== 'number' || !Number.isInteger(months) || months < 1 || months > 36) {
    throw new HttpError(400, 'invalid_input', 'La durée de conservation doit être comprise entre 1 et 36 mois.');
  }
  const previous = await retentionMonths(env.DB);
  await env.DB.prepare(
    "INSERT INTO settings (key, value) VALUES ('activity_retention_months', ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
  )
    .bind(String(months))
    .run();
  if (previous !== months) {
    await logActivity(env.DB, auth.user, 'settings.updated', 'activity_retention_months', { avant: previous, apres: months });
  }
  return json({ activityRetentionMonths: months });
};
