/**
 * Catalogue de la version en ligne du site public (src/data/documents.json au moment du build).
 * Les modifications publiées depuis l'administration y apparaissent après la mise en ligne suivante.
 */
import raw from '../../../src/data/documents.json';

export interface CatalogDocument {
  id: string;
  title: string;
  pages: number;
  file: string | null;
}

export const documents: readonly CatalogDocument[] = (raw as CatalogDocument[]).map(({ id, title, pages, file }) => ({ id, title, pages, file }));

export interface Folder {
  name: string;
  documents: CatalogDocument[];
}

/** Dossiers de public/docs/ déduits des chemins des fichiers, dans l'ordre de leur nom. */
export function folders(list: readonly CatalogDocument[] = documents): Folder[] {
  const byName = new Map<string, CatalogDocument[]>();
  for (const doc of list) {
    if (!doc.file) continue;
    const name = doc.file.split('/')[0];
    byName.set(name, [...(byName.get(name) ?? []), doc]);
  }
  return [...byName.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, docs]) => ({ name, documents: docs }));
}

export function missingDocuments(): CatalogDocument[] {
  return documents.filter((doc) => doc.file === null);
}

export function pdfHref(file: string): string {
  // ?src=admin : les ouvertures depuis l'administration ne sont pas comptées dans les statistiques.
  return `/docs/${file.split('/').map(encodeURIComponent).join('/')}?src=admin`;
}
