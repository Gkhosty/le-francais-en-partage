/** Correction du nombre de pages d'un document (affiché sur sa fiche publique). */
import { requireAuth } from '../../_lib/auth';
import { logActivity } from '../../_lib/audit';
import { updateCatalogText } from '../../_lib/catalogText';
import { docIdParam, findDocument, recordPublication } from '../../_lib/documents';
import { catalogChange, publish, requireGithub } from '../../_lib/github';
import { HttpError, json, readJson } from '../../_lib/http';
import type { PagesFunction } from '../../_lib/types';

export const onRequestPatch: PagesFunction<'id'> = async ({ request, env, data, params }) => {
  const auth = requireAuth(data, 'documents.manage');
  const id = docIdParam(params.id);
  const body = await readJson(request);
  const pages = body.pages;
  if (typeof pages !== 'number' || !Number.isInteger(pages) || pages < 1 || pages > 2000) {
    throw new HttpError(400, 'invalid_input', 'Nombre de pages invalide (entier de 1 à 2000).');
  }
  const config = requireGithub(env);

  let title = '';
  let previous = 0;
  const sha = await publish(config, `Administration : nombre de pages de « ${id} »`, ({ catalogText }) => {
    const { doc } = findDocument(catalogText, id);
    if (doc.pages === pages) throw new HttpError(409, 'unchanged', 'Le nombre de pages est déjà celui-ci.');
    title = doc.title;
    previous = doc.pages;
    return [catalogChange(updateCatalogText(catalogText, id, (d) => ({ ...d, pages })))];
  });

  const summary = `${previous} → ${pages} pages`;
  await recordPublication(env.DB, auth.user, id, 'pages', summary, sha);
  await logActivity(env.DB, auth.user, 'document.pages_updated', id, { titre: title, pages: summary, commit: sha.slice(0, 7) });
  return json({ ok: true, commit: sha });
};
