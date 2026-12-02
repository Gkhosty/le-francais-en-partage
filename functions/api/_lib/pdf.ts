/** Validation des PDF envoyés et des noms de fichiers / dossiers. */
import { HttpError } from './http';

/** Limite par fichier de Cloudflare Pages (vérifiée aussi par les tests du site public). */
export const MAX_PDF_BYTES = 25 * 1024 * 1024;
export const FOLDER_PATTERN = /^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const FILE_PATTERN = /^[A-Za-z0-9._-]+\.pdf$/;

const encoder = new TextEncoder();
/** Marqueurs de contenu actif : un PDF publié pour le public ne doit ni exécuter de script ni lancer de programme. */
const ACTIVE_MARKERS = ['/JavaScript', '/JS ', '/JS(', '/JS<', '/Launch', '/EmbeddedFile', '/RichMedia'].map((m) => encoder.encode(m));

function indexOf(haystack: Uint8Array, needle: Uint8Array, from = 0): number {
  const first = needle[0];
  const last = haystack.length - needle.length;
  for (let i = from; i <= last; i++) {
    if (haystack[i] !== first) continue;
    let j = 1;
    while (j < needle.length && haystack[i + j] === needle[j]) j++;
    if (j === needle.length) return i;
  }
  return -1;
}

export function validatePdf(bytes: Uint8Array): void {
  if (bytes.length === 0) throw new HttpError(400, 'invalid_pdf', 'Le fichier est vide.');
  if (bytes.length > MAX_PDF_BYTES) throw new HttpError(413, 'pdf_too_large', 'Le PDF dépasse 25 Mo (limite de l’hébergement).');
  if (indexOf(bytes.subarray(0, 1024), encoder.encode('%PDF-')) !== 0) {
    throw new HttpError(400, 'invalid_pdf', "Ce fichier n'est pas un PDF.");
  }
  if (indexOf(bytes.subarray(Math.max(0, bytes.length - 2048)), encoder.encode('%%EOF')) < 0) {
    throw new HttpError(400, 'invalid_pdf', 'Le PDF semble incomplet ou endommagé.');
  }
  // Un seul parcours du fichier : chaque « / » est comparé aux marqueurs.
  const SLASH = 0x2f;
  for (let i = bytes.indexOf(SLASH); i >= 0; i = bytes.indexOf(SLASH, i + 1)) {
    for (const marker of ACTIVE_MARKERS) {
      let j = 1;
      while (j < marker.length && bytes[i + j] === marker[j]) j++;
      if (j === marker.length) {
        throw new HttpError(
          400,
          'pdf_active_content',
          'Ce PDF contient du contenu actif (script, lancement de programme ou fichier joint) : il est refusé.',
        );
      }
    }
  }
}

/** Nom de fichier sûr : sans accent, espace ni caractère spécial. */
export function safeFileName(original: string): string {
  const base = original
    .replace(/\.pdf$/i, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .replace(/[-_.]*_[-_.]*/g, '_')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 100);
  if (!base) throw new HttpError(400, 'invalid_input', 'Nom de fichier invalide.');
  return `${base}.pdf`;
}

export function validFolder(folder: string): string {
  if (!FOLDER_PATTERN.test(folder) || folder.length > 60) {
    throw new HttpError(
      400,
      'invalid_input',
      'Nom de dossier invalide : deux chiffres, un tiret puis des minuscules (ex. « 21-alphabetisation »).',
    );
  }
  return folder;
}
