import type { Role } from './api';

const dateTime = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' });

export function formatDateTime(time: number | null | undefined): string {
  return time ? dateTime.format(new Date(time)) : '—';
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrateur',
  editeur: 'Éditeur',
  lecteur: 'Lecteur',
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  admin: 'Tous les modules, comptes, historique et paramètres. Double authentification obligatoire.',
  editeur: 'Dossiers et PDF, statistiques et rapports.',
  lecteur: 'Statistiques et rapports, en lecture seule.',
};

export function formatDetails(details: Record<string, unknown> | null): string {
  if (!details) return '';
  return Object.entries(details)
    .map(([key, value]) => `${key} : ${typeof value === 'boolean' ? (value ? 'oui' : 'non') : String(value)}`)
    .join(' · ');
}

/** Date du jour en heure de Paris, au format AAAA-MM-JJ (champs de date). */
export function todayInParis(offsetDays = 0): string {
  const date = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(date);
}
