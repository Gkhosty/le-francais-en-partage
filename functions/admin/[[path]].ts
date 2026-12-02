/**
 * Sert l'application d'administration (dist/admin/) pour toute adresse /admin/…
 * Les fichiers construits (/admin/assets/…) sont servis tels quels ; toute autre adresse reçoit admin/index.html,
 * avec des en-têtes stricts : pas d'indexation, pas de cache, pas d'intégration dans un autre site.
 */
import type { PagesFunction } from '../api/_lib/types';

const CSP = [
  "default-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "style-src 'self'",
  "script-src 'self'",
  "script-src-attr 'none'",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

function secure(response: Response, isHtml: boolean): Response {
  const out = new Response(response.body, response);
  out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  out.headers.set('X-Content-Type-Options', 'nosniff');
  out.headers.set('Referrer-Policy', 'no-referrer');
  out.headers.set('X-Frame-Options', 'DENY');
  out.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  out.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  out.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isHtml) {
    out.headers.set('Content-Security-Policy', CSP);
    out.headers.set('Cache-Control', 'no-store');
  }
  return out;
}

export const onRequest: PagesFunction = async ({ request, env }) => {
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Méthode non autorisée.', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  if (url.pathname.startsWith('/admin/assets/')) {
    const asset = await env.ASSETS.fetch(request);
    // Un fichier absent ne doit pas renvoyer la page d'accueil du site public.
    const type = asset.headers.get('Content-Type') ?? '';
    if (!asset.ok || type.startsWith('text/html')) return secure(new Response('Introuvable.', { status: 404 }), false);
    const out = secure(asset, false);
    out.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return out;
  }

  const index = await env.ASSETS.fetch(new URL('/admin/', url.origin));
  if (!index.ok) return secure(new Response("L'administration n'est pas construite.", { status: 503 }), false);
  return secure(new Response(index.body, { status: 200, headers: index.headers }), true);
};
