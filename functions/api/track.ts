/**
 * Réception des signaux du site public (clics sur Consulter / Ouvrir / Imprimer / Télécharger, pages vues).
 * Point d'accès public : tout est validé (origine, catalogue, pages connues) et le volume par visiteur est plafonné,
 * pour qu'un tiers ne puisse ni injecter n'importe quoi ni gonfler les chiffres facilement.
 * Répond toujours 204 : le visiteur n'est jamais gêné, quoi qu'il arrive.
 */
import { isAvailableDocId, isTrackedPath } from './_lib/catalog';
import { now } from './_lib/http';
import { classifyDevice, isBot, parisDay, visitorHash } from './_lib/stats';
import type { PagesFunction } from './_lib/types';

const ACTIONS = new Set(['consult', 'open', 'print', 'download']);
const MAX_BODY = 1024;
/** Au-delà, les signaux d'un même visiteur sont ignorés pour la journée. */
const MAX_EVENTS_PER_VISITOR_DAY = 300;

const noContent = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

export const onRequestPost: PagesFunction = async ({ request, env, waitUntil }) => {
  try {
    const url = new URL(request.url);
    if (!env.DB || request.headers.get('Origin') !== url.origin) return noContent();
    const text = await request.text();
    if (text.length > MAX_BODY) return noContent();
    const body = JSON.parse(text) as Record<string, unknown>;

    let kind: 'click' | 'page';
    let action: string | null = null;
    let target: string;
    if (body.kind === 'click' && typeof body.doc === 'string' && typeof body.action === 'string') {
      if (!isAvailableDocId(body.doc) || !ACTIONS.has(body.action)) return noContent();
      kind = 'click';
      action = body.action;
      target = body.doc;
    } else if (body.kind === 'page' && typeof body.path === 'string') {
      if (!isTrackedPath(body.path)) return noContent();
      kind = 'page';
      target = body.path;
    } else {
      return noContent();
    }

    const time = now();
    const day = parisDay(time);
    const userAgent = request.headers.get('User-Agent') ?? '';
    const visitor = await visitorHash(request, env.PASSWORD_PEPPER, day);

    waitUntil(
      (async () => {
        if (visitor) {
          const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM click_events WHERE visitor = ? AND day = ?')
            .bind(visitor, day)
            .first<{ n: number }>();
          if ((row?.n ?? 0) >= MAX_EVENTS_PER_VISITOR_DAY) return;
        }
        await env.DB.prepare(
          'INSERT INTO click_events (at, day, kind, action, target, device, visitor, is_bot) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        )
          .bind(time, day, kind, action, target, classifyDevice(userAgent), visitor, isBot(userAgent) ? 1 : 0)
          .run();
      })().catch((error) => console.error('Statistiques : signal non enregistré', error)),
    );
  } catch {
    // Corps invalide : ignoré.
  }
  return noContent();
};

export const onRequest: PagesFunction = () => new Response(null, { status: 405, headers: { Allow: 'POST' } });
