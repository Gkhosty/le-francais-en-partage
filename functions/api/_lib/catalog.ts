/** Catalogue et pages du site public, lus en lecture seule (jamais modifiés par l'administration). */
import raw from '../../../src/data/documents.json';
import { bookletPages } from '../../../src/data/booklet';
import { extraPages } from '../../../src/data/extraPages';

interface RawDocument {
  id: string;
  title: string;
  pages: number;
  file: string | null;
}

export interface CatalogEntry {
  id: string;
  title: string;
  file: string;
  folder: string;
}

const byFile = new Map<string, CatalogEntry>();
for (const doc of raw as RawDocument[]) {
  if (doc.file) byFile.set(doc.file, { id: doc.id, title: doc.title, file: doc.file, folder: doc.file.split('/')[0] });
}

export function catalogFiles(): CatalogEntry[] {
  return [...byFile.values()];
}

export function documentByFile(file: string): CatalogEntry | undefined {
  return byFile.get(file);
}

const titleById = new Map((raw as RawDocument[]).map((doc) => [doc.id, doc.title]));
const availableIds = new Set((raw as RawDocument[]).filter((doc) => doc.file).map((doc) => doc.id));
const bookletPaths = new Set([...bookletPages, ...extraPages].map((page) => page.path));

export function isAvailableDocId(id: string): boolean {
  return availableIds.has(id);
}

/** Pages du site public dont on compte les vues : les 28 pages du livret, les pages ajoutées et les fiches des documents. */
export function isTrackedPath(path: string): boolean {
  if (bookletPaths.has(path)) return true;
  const match = /^\/documents\/([a-z0-9-]{1,60})$/.exec(path);
  return match !== null && titleById.has(match[1]);
}
const pageLabels = new Map([
  ...bookletPages.map((page) => [page.path, `p. ${page.n} · ${page.label}`] as const),
  ...extraPages.map((page) => [page.path, `Hors livret · ${page.label}`] as const),
]);

/** Libellé lisible d'une page source du site public (« /documents/a1-1 », « /illettrisme »…). */
export function sourceLabel(path: string | null): string {
  if (!path) return 'Accès direct ou autre site';
  const page = pageLabels.get(path);
  if (page) return page;
  const match = /^\/documents\/([^/]+)$/.exec(path);
  if (match) return `Fiche · ${titleById.get(decodeURIComponent(match[1])) ?? match[1]}`;
  return path;
}
