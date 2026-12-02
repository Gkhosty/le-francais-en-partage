/** Historique des actions de l'administration. */
import { now } from './http';
import type { D1Database } from './types';

export type ActivityAction =
  | 'setup.completed'
  | 'auth.login'
  | 'auth.login_failed'
  | 'auth.locked'
  | 'auth.logout'
  | 'auth.mfa_failed'
  | 'auth.recovery_code_used'
  | 'auth.password_changed'
  | 'auth.totp_enabled'
  | 'auth.totp_disabled'
  | 'auth.recovery_codes_regenerated'
  | 'user.created'
  | 'user.updated'
  | 'user.password_reset'
  | 'user.totp_reset'
  | 'user.deleted'
  | 'settings.updated'
  | 'activity.exported'
  | 'stats.exported'
  | 'document.pdf_added'
  | 'document.pdf_replaced'
  | 'document.pdf_removed'
  | 'document.pages_updated';

export const ACTIVITY_LABELS: Record<ActivityAction, string> = {
  'setup.completed': 'Installation : premier administrateur créé',
  'auth.login': 'Connexion',
  'auth.login_failed': 'Échec de connexion',
  'auth.locked': 'Blocage après échecs répétés',
  'auth.logout': 'Déconnexion',
  'auth.mfa_failed': 'Code de double authentification refusé',
  'auth.recovery_code_used': 'Code de secours utilisé',
  'auth.password_changed': 'Mot de passe modifié',
  'auth.totp_enabled': 'Double authentification activée',
  'auth.totp_disabled': 'Double authentification désactivée',
  'auth.recovery_codes_regenerated': 'Codes de secours régénérés',
  'user.created': 'Compte créé',
  'user.updated': 'Compte modifié',
  'user.password_reset': 'Mot de passe réinitialisé',
  'user.totp_reset': 'Double authentification réinitialisée',
  'user.deleted': 'Compte supprimé',
  'settings.updated': 'Paramètres modifiés',
  'activity.exported': 'Historique exporté',
  'stats.exported': 'Statistiques exportées',
  'document.pdf_added': 'PDF ajouté',
  'document.pdf_replaced': 'PDF remplacé',
  'document.pdf_removed': 'PDF retiré',
  'document.pages_updated': 'Nombre de pages modifié',
};

interface Actor {
  id: number;
  login: string;
}

export async function logActivity(
  db: D1Database,
  actor: Actor | null,
  action: ActivityAction,
  target: string | null = null,
  details: Record<string, unknown> | null = null,
): Promise<void> {
  await db
    .prepare('INSERT INTO activity (at, user_id, user_login, action, target, details) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(now(), actor?.id ?? null, actor?.login ?? null, action, target, details ? JSON.stringify(details) : null)
    .run();
}

/** Supprime l'historique, les statistiques et les données techniques plus anciens que la durée de conservation. */
export async function purgeExpired(db: D1Database): Promise<void> {
  const setting = await db.prepare("SELECT value FROM settings WHERE key = 'activity_retention_months'").first<{ value: string }>();
  const months = Math.min(Math.max(Number(setting?.value) || 13, 1), 36);
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - months);
  const time = now();
  await db.batch([
    db.prepare('DELETE FROM activity WHERE at < ?').bind(cutoff.getTime()),
    db.prepare('DELETE FROM pdf_events WHERE at < ?').bind(cutoff.getTime()),
    db.prepare('DELETE FROM click_events WHERE at < ?').bind(cutoff.getTime()),
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(time),
    db.prepare('DELETE FROM login_attempts WHERE locked_until < ? AND updated_at < ?').bind(time, time - 24 * 60 * 60 * 1000),
  ]);
  // À part : tant que la migration 0003 n'est pas appliquée, la table n'existe pas et cela ne doit pas bloquer le reste.
  await db
    .prepare('DELETE FROM publications WHERE at < ?')
    .bind(cutoff.getTime())
    .run()
    .catch(() => undefined);
}
