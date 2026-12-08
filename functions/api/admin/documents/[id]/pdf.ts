/**
 * PDF d'un document du livret :
 * POST remplace le PDF existant (même adresse) ou fournit celui d'un document « non disponible » ;
 * DELETE le retire (le document redevient « non disponible » sur le site public).
 */
import { requireAuth } from '../../../_lib/auth';
import { logActivity } from '../../../_lib/audit';
import { updateCatalogText } from '../../../_lib/catalogText';
import { docIdParam, findDocument, recordPublication } from '../../../_lib/documents';
import { catalogChange, createBlob, DOCS_ROOT, publish, requireGithub, type Change } from '../../../_lib/github';
import { HttpError, json } from '../../../_lib/http';
import { MAX_PDF_BYTES, safeFileName, validatePdf, validFolder } from '../../../_lib/pdf';
import type { PagesFunction } from '../../../_lib/types';

function formatSize(bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

export const onRequestPost: PagesFunction<'id'> = async ({ request, env, data, params }) => {
  const auth = requireAuth(data, 'documents.manage');
  const id = docIdParam(params.id);
  const config = requireGithub(env);

  // Refus avant lecture du corps quand la taille annoncée dépasse déjà la limite.
  const announced = Number(request.headers.get('Content-Length') ?? 0);
  if (announced > MAX_PDF_BYTES + 64 * 1024) throw new HttpError(413, 'pdf_too_large', 'Le PDF dépasse 25 Mo (limite de l’hébergement).');
  if (!(request.headers.get('Content-Type') ?? '').startsWith('multipart/form-data')) {
    throw new HttpError(415, 'unsupported_media_type', 'Envoi attendu sous forme de formulaire de fichier.');
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError(400, 'invalid_input', 'Formulaire illisible.');
  }
  const file = form.get('file');
  if (!file || typeof file === 'string') throw new HttpError(400, 'invalid_input', 'Aucun fichier reçu.');
  if (file.size > MAX_PDF_BYTES) throw new HttpError(413, 'pdf_too_large', 'Le PDF dépasse 25 Mo (limite de l’hébergement).');
  const bytes = new Uint8Array(await file.arrayBuffer());
  validatePdf(bytes);
  const folderInput = form.get('folder');
  const folder = typeof folderInput === 'string' && folderInput ? validFolder(folderInput) : null;
  // Envoyé une seule fois, avant le commit : un nouvel essai (branche déplacée entre-temps) réutilise le même blob.
  const blobSha = await createBlob(config, bytes);

  let mode = 'replaced' as 'added' | 'replaced';
  let path = '';
  let title = '';
  const sha = await publish(config, `Administration : PDF de « ${id} »`, ({ catalogText }) => {
    const { doc, all } = findDocument(catalogText, id);
    title = doc.title;
    if (doc.file) {
      // Remplacement : même chemin, donc mêmes liens publics et mêmes statistiques.
      mode = 'replaced';
      path = doc.file;
      return [{ path: DOCS_ROOT + path, sha: blobSha }];
    }
    mode = 'added';
    if (!folder) throw new HttpError(400, 'invalid_input', 'Choisissez le dossier du PDF.');
    path = `${folder}/${safeFileName(file.name)}`;
    if (all.some((d) => d.file === path)) {
      throw new HttpError(409, 'path_taken', `Le fichier « ${path} » est déjà utilisé par un autre document. Renommez votre PDF.`);
    }
    return [{ path: DOCS_ROOT + path, sha: blobSha }, catalogChange(updateCatalogText(catalogText, id, (d) => ({ ...d, file: path })))];
  });

  const summary = `${path} (${formatSize(bytes.length)})`;
  await recordPublication(env.DB, auth.user, id, mode, summary, sha);
  await logActivity(env.DB, auth.user, mode === 'added' ? 'document.pdf_added' : 'document.pdf_replaced', id, {
    titre: title,
    fichier: path,
    taille: formatSize(bytes.length),
    commit: sha.slice(0, 7),
  });
  return json({ ok: true, mode, file: path, commit: sha }, { status: mode === 'added' ? 201 : 200 });
};

export const onRequestDelete: PagesFunction<'id'> = async ({ env, data, params }) => {
  const auth = requireAuth(data, 'documents.manage');
  const id = docIdParam(params.id);
  const config = requireGithub(env);

  let path = '';
  let title = '';
  const sha = await publish(config, `Administration : PDF retiré de « ${id} »`, ({ catalogText }) => {
    const { doc, all } = findDocument(catalogText, id);
    if (!doc.file) throw new HttpError(409, 'no_file', 'Ce document n’a pas de PDF.');
    title = doc.title;
    path = doc.file;
    const changes: Change[] = [catalogChange(updateCatalogText(catalogText, id, (d) => ({ ...d, file: null })))];
    // Le fichier n'est supprimé que s'il ne sert à aucun autre document. Il reste récupérable dans l'historique Git.
    if (!all.some((d) => d.id !== id && d.file === path)) changes.push({ path: DOCS_ROOT + path, sha: null });
    return changes;
  });

  await recordPublication(env.DB, auth.user, id, 'removed', path, sha);
  await logActivity(env.DB, auth.user, 'document.pdf_removed', id, { titre: title, fichier: path, commit: sha.slice(0, 7) });
  return json({ ok: true, commit: sha });
};
