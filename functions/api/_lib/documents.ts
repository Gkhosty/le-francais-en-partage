/** Gestion des PDF du livret : lecture du catalogue publié et enregistrement des publications. */
import raw from '../../../src/data/documents.json';
import { parseCatalog, type CatalogDocument } from './catalogText';
import { deployStatus, type DeployStatus, type GitHubConfig } from './github';
import { HttpError, now } from './http';
import type { D1Database, UserRow } from './types';

export type PublicationAction = 'added' | 'replaced' | 'removed' | 'pages';

export interface PublicationRow {
  id: number;
  at: number;
  user_login: string;
  doc_id: string;
  action: PublicationAction;
  summary: string;
  commit_sha: string;
  status: DeployStatus;
  checked_at: number | null;
}

/** Catalogue embarqué dans la version en ligne (celui que le site public affiche actuellement). */
export const deployedCatalog: CatalogDocument[] = raw as CatalogDocument[];

export function docIdParam(value: string | string[]): string {
  const id = Array.isArray(value) ? value[0] : value;
  if (!/^[a-z0-9-]{1,60}$/.test(id ?? '')) throw new HttpError(404, 'not_found', 'Document introuvable.');
  return id;
}

export function findDocument(catalogText: string, id: string): { doc: CatalogDocument; all: CatalogDocument[] } {
  const all = parseCatalog(catalogText);
  const doc = all.find((d) => d.id === id);
  if (!doc) throw new HttpError(404, 'not_found', 'Document introuvable dans le catalogue.');
  return { doc, all };
}

export async function recordPublication(
  db: D1Database,
  user: UserRow,
  docId: string,
  action: PublicationAction,
  summary: string,
  sha: string,
): Promise<void> {
  await db
    .prepare('INSERT INTO publications (at, user_id, user_login, doc_id, action, summary, commit_sha) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(now(), user.id, user.login, docId, action, summary, sha)
    .run();
}

const CHECK_WINDOW_MS = 6 * 60 * 60 * 1000;
const CHECK_INTERVAL_MS = 15 * 1000;

/**
 * Dernières publications, avec l'état de leur mise en ligne (CI GitHub).
 * Seules les publications récentes encore « en cours » sont revérifiées, au plus 5 par appel et toutes les 15 s.
 */
export async function recentPublications(db: D1Database, config: GitHubConfig | null, limit = 20): Promise<PublicationRow[]> {
  const { results } = await db
    .prepare(
      'SELECT id, at, user_login, doc_id, action, summary, commit_sha, status, checked_at FROM publications ORDER BY at DESC LIMIT ?',
    )
    .bind(limit)
    .all<PublicationRow>();
  if (!config) return results;

  const time = now();
  const toCheck = results
    .filter((p) => (p.status === 'pending' || p.status === 'unknown') && time - p.at < CHECK_WINDOW_MS)
    .filter((p) => !p.checked_at || time - p.checked_at >= CHECK_INTERVAL_MS)
    .slice(0, 5);
  for (const publication of toCheck) {
    const status = await deployStatus(config, publication.commit_sha);
    publication.status = status;
    publication.checked_at = time;
    await db.prepare('UPDATE publications SET status = ?, checked_at = ? WHERE id = ?').bind(status, time, publication.id).run();
  }
  return results;
}

export function publicationView(row: PublicationRow, commitLink: string) {
  return {
    id: row.id,
    at: row.at,
    user: row.user_login,
    docId: row.doc_id,
    action: row.action,
    summary: row.summary,
    commit: row.commit_sha,
    commitUrl: commitLink,
    status: row.status,
  };
}
