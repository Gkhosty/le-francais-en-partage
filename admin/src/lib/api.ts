/** Appels à l'API d'administration (même origine, cookie de session HttpOnly). */

export type Role = 'admin' | 'editeur' | 'lecteur';
export type Stage = 'password' | 'mfa' | 'enroll' | 'full';
export type Permission = 'users.manage' | 'settings.manage' | 'activity.read' | 'documents.manage' | 'stats.read' | 'reports.export';

export interface AdminUser {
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

export interface Me {
  authenticated: boolean;
  stage?: Stage;
  user?: AdminUser;
  permissions?: Permission[];
  recoveryCodesLeft?: number | null;
}

export interface ActivityItem {
  id: number;
  at: number;
  user: string | null;
  action: string;
  label: string;
  target: string | null;
  details: Record<string, unknown> | null;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const API_BASE = '/api/admin';
export const UNAUTHENTICATED_EVENT = 'admin:unauthenticated';

export async function api<T>(path: string, options: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const { method = 'GET', body, form } = options;
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'same-origin',
      // Avec un formulaire de fichier, le navigateur pose lui-même l'en-tête multipart et sa délimitation.
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
  } catch {
    throw new ApiError(0, 'network', 'Connexion au serveur impossible. Vérifiez votre réseau.');
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = {};
  }

  if (!response.ok) {
    const code = typeof data.error === 'string' ? data.error : 'error';
    const message = typeof data.message === 'string' ? data.message : `Erreur ${response.status}.`;
    // Session expirée ou étape de connexion à reprendre : l'application recharge l'état de session.
    if (response.status === 401 || code === 'stage_incomplete') window.dispatchEvent(new Event(UNAUTHENTICATED_EVENT));
    throw new ApiError(response.status, code, message);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Erreur inattendue.';
}
