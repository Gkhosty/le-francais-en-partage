/**
 * Édition chirurgicale de src/data/documents.json : seule la ligne du document modifié change,
 * dans le format exact du fichier (un document par ligne), pour un historique Git lisible.
 */
import { HttpError } from './http';

export interface CatalogDocument {
  id: string;
  title: string;
  pages: number;
  file: string | null;
  cover: Record<string, unknown>;
}

const LINE = /^(\s*)(\{.*\})(,?)\s*$/;

function serializeValue(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(serializeValue).join(', ')}]`;
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const entries = Object.entries(value as Record<string, unknown>);
    return entries.length ? `{ ${entries.map(([k, v]) => `${JSON.stringify(k)}: ${serializeValue(v)}`).join(', ')} }` : '{}';
  }
  return JSON.stringify(value);
}

/** Sérialise un document dans le format d'une ligne du fichier. */
export function serializeDocument(doc: CatalogDocument): string {
  return serializeValue(doc);
}

export function parseCatalog(text: string): CatalogDocument[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new HttpError(502, 'catalog_invalid', 'Le catalogue du dépôt est illisible.');
  }
  if (!Array.isArray(parsed)) throw new HttpError(502, 'catalog_invalid', 'Le catalogue du dépôt est illisible.');
  return parsed as CatalogDocument[];
}

/** Applique une modification à un document et renvoie le nouveau texte du fichier. */
export function updateCatalogText(text: string, id: string, change: (doc: CatalogDocument) => CatalogDocument): string {
  const lines = text.split('\n');
  let found = false;
  const out = lines.map((line) => {
    const match = LINE.exec(line);
    if (!match) return line;
    let doc: CatalogDocument;
    try {
      doc = JSON.parse(match[2]) as CatalogDocument;
    } catch {
      return line;
    }
    if (doc.id !== id) return line;
    found = true;
    return `${match[1]}${serializeDocument(change(doc))}${match[3]}`;
  });
  if (!found) throw new HttpError(404, 'not_found', 'Document introuvable dans le catalogue.');
  const result = out.join('\n');
  // Garde-fou : le fichier produit doit rester un JSON valide.
  parseCatalog(result);
  return result;
}
