/**
 * PDF du site public (/docs/…) : le fichier est servi comme avant (fichier statique, mêmes en-têtes de sécurité),
 * puis l'événement est enregistré pour les statistiques, après l'envoi de la réponse.
 *
 * Seul changement : « Cache-Control: no-cache » remplace le cache d'un jour. Le navigateur garde le PDF en cache
 * mais demande au serveur s'il a changé (réponse 304 sans contenu, donc sans retéléchargement) : chaque ouverture
 * est ainsi mesurée, et un PDF remplacé est vu immédiatement.
 * Une erreur de mesure n'empêche jamais l'accès au PDF.
 */
import { catalogFile, isCountable, recordPdfEvent } from '../api/_lib/stats';
import type { PagesFunction } from '../api/_lib/types';

const REVALIDATE = 'no-cache';

export const onRequest: PagesFunction = async ({ request, env, next, waitUntil }) => {
  const original = await next();
  let response = original;
  try {
    const url = new URL(request.url);
    const file = catalogFile(url);
    if (file && (original.status === 200 || original.status === 206 || original.status === 304)) {
      response = new Response(original.body, original);
      response.headers.set('Cache-Control', REVALIDATE);
    }
    // Les liens de l'administration portent ?src=admin : ils ne sont pas comptés.
    if (env.DB && file && url.searchParams.get('src') !== 'admin' && isCountable(request, original.status)) {
      waitUntil(
        recordPdfEvent(env.DB, request, file, original.status, env.PASSWORD_PEPPER, Date.now()).catch((error) =>
          console.error('Statistiques : enregistrement impossible', error),
        ),
      );
    }
  } catch (error) {
    console.error('Statistiques : erreur', error);
  }
  return response;
};
