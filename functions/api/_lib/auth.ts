/** Rôles, permissions et contrôle d'accès des routes d'administration. */
import { HttpError } from './http';
import type { AuthContext, Data, Role, UserRow } from './types';

export const ROLES: readonly Role[] = ['admin', 'editeur', 'lecteur'];

export type Permission = 'users.manage' | 'settings.manage' | 'activity.read' | 'documents.manage' | 'stats.read' | 'reports.export';

const PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: ['users.manage', 'settings.manage', 'activity.read', 'documents.manage', 'stats.read', 'reports.export'],
  editeur: ['documents.manage', 'stats.read', 'reports.export'],
  lecteur: ['stats.read', 'reports.export'],
};

export function permissionsOf(role: Role): readonly Permission[] {
  return PERMISSIONS[role] ?? [];
}

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

/** Session complète (mot de passe + 2FA réglés) exigée ; renvoie le contexte d'authentification. */
export function requireAuth(data: Data, permission?: Permission): AuthContext {
  const auth = data.auth;
  if (!auth) throw new HttpError(401, 'unauthenticated', 'Session expirée. Reconnectez-vous.');
  if (auth.stage !== 'full') throw new HttpError(403, 'stage_incomplete', 'Terminez la connexion.', { stage: auth.stage });
  if (permission && !permissionsOf(auth.user.role).includes(permission)) {
    throw new HttpError(403, 'forbidden', "Votre rôle ne permet pas cette action.");
  }
  return auth;
}

/** Session ouverte, quelle que soit l'étape (pour terminer la connexion). */
export function requireSession(data: Data): AuthContext {
  if (!data.auth) throw new HttpError(401, 'unauthenticated', 'Session expirée. Reconnectez-vous.');
  return data.auth;
}

export interface PublicUser {
  id: number;
  login: string;
  displayName: string;
  role: Role;
  active: boolean;
  totpEnabled: boolean;
  mustChangePassword: boolean;
  createdAt: number;
  lastLoginAt: number | null;
}

export function publicUser(user: UserRow): PublicUser {
  return {
    id: user.id,
    login: user.login,
    displayName: user.display_name,
    role: user.role,
    active: user.active === 1,
    totpEnabled: Boolean(user.totp_secret),
    mustChangePassword: user.must_change_password === 1,
    createdAt: user.created_at,
    lastLoginAt: user.last_login_at,
  };
}

const LOGIN_PATTERN = /^[a-z0-9][a-z0-9._@-]{2,63}$/;

export function normalizeLogin(value: string): string {
  const login = value.trim().toLowerCase();
  if (!LOGIN_PATTERN.test(login)) {
    throw new HttpError(400, 'invalid_input', 'Identifiant invalide : 3 à 64 caractères parmi a-z, 0-9, « . », « _ », « @ », « - ».');
  }
  return login;
}

export function normalizeDisplayName(value: string): string {
  const name = value.trim().replace(/\s+/g, ' ');
  if (name.length < 1 || name.length > 80 || /[\u0000-\u001f<>]/.test(name)) {
    throw new HttpError(400, 'invalid_input', 'Nom affiché invalide (1 à 80 caractères, sans < ni >).');
  }
  return name;
}
