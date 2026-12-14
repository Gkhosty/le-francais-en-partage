import raw from './documents.json';

export interface CatalogDocument {
  id: string;
  /** Full title used on the document page, in e-mails and for screen readers. */
  title: string;
  /** Physical page count of the PDF, as printed on the booklet's page badge. */
  pages: number;
  /** Path relative to public/docs/, or null when the PDF has not been supplied yet. */
  file: string | null;
  cover: { badgeInImage?: boolean };
}

export const documents: readonly CatalogDocument[] = raw;

const byId = new Map(documents.map((doc) => [doc.id, doc]));

export function getDocument(id: string): CatalogDocument | undefined {
  return byId.get(id);
}

export function isAvailable(doc: CatalogDocument): boolean {
  return doc.file !== null;
}

/** Préfixe des fichiers publics : « / » en production, « ./ » pour un aperçu statique (vite build --base ./). */
export const BASE_URL: string = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';

export function assetUrl(path: string): string {
  return `${BASE_URL}${path}`;
}

export function coverUrl(id: string): string {
  return assetUrl(`img/covers/${id}.webp`);
}

/** Adresse du PDF, servi en fichier statique depuis public/docs/ (même domaine que le site, requis pour l'impression). */
export function pdfUrl(doc: CatalogDocument): string {
  if (!doc.file) throw new Error(`Le document « ${doc.id} » n'a pas de fichier PDF.`);
  return assetUrl(`docs/${doc.file.split('/').map(encodeURIComponent).join('/')}`);
}

/** « 1 page », « 12 pages ». */
export function pagesLabel(pages: number): string {
  return `${pages} ${pages > 1 ? 'pages' : 'page'}`;
}
