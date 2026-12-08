/**
 * Middleware de toutes les routes /api/admin/* :
 * en-têtes de sécurité, contrôle d'origine (CSRF), ouverture de la session, gestion des erreurs.
 */
import { errorResponse, HttpError } from '../_lib/http';
import { readSessionToken, resolveSession, stageOf } from '../_lib/session';
import type { PagesFunction } from '../_lib/types';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function withSecurityHeaders(response: Response): Response {
  const secured = new Response(response.body, response);
  secured.headers.set('Cache-Control', 'no-store');
  secured.headers.set('X-Robots-Tag', 'noindex, nofollow');
  secured.headers.set('X-Content-Type-Options', 'nosniff');
  secured.headers.set('Referrer-Policy', 'no-referrer');
  secured.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  return secured;
}

export const onRequest: PagesFunction = async (context) => {
  const { request, env, data } = context;
  try {
    if (!env.DB) throw new HttpError(500, 'server_misconfigured', 'Configuration serveur incomplète (base de données DB).');

    // Toute écriture doit venir d'une page du même site : bloque les requêtes forgées depuis un autre site.
    if (!SAFE_METHODS.has(request.method)) {
      const origin = request.headers.get('Origin');
      if (!origin || origin !== new URL(request.url).origin) {
        throw new HttpError(403, 'bad_origin', 'Origine de la requête refusée.');
      }
    }

    const token = readSessionToken(request);
    if (token) {
      const session = await resolveSession(env.DB, token);
      if (session) {
        data.auth = { user: session.user, sessionId: session.id, stage: stageOf(session.user, session.mfaVerified) };
      }
    }

    return withSecurityHeaders(await context.next());
  } catch (error) {
    if (error instanceof HttpError) return withSecurityHeaders(errorResponse(error));
    console.error('Erreur API admin', error);
    return withSecurityHeaders(errorResponse(new HttpError(500, 'server_error', 'Erreur interne. Réessayez plus tard.')));
  }
};
