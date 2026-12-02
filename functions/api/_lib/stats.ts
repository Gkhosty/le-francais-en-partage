/**
 * Mesure côté serveur des PDF servis par le site public.
 * Le type d'action est déduit de l'en-tête Sec-Fetch-Dest envoyé par le navigateur :
 * - iframe   → impression depuis un ordinateur (le bouton Imprimer charge le PDF dans un cadre caché) ;
 * - empty    → téléchargement (lien « Télécharger ») ;
 * - document → ouverture dans un onglet (« Ouvrir le PDF », « Imprimer » sur téléphone et Safari, lien direct) ;
 * - object / embed → lecture intégrée à la fiche du document ;
 * - autre ou absent → indéterminé (navigateur ancien, outil, etc.).
 */
import { documentByFile } from './catalog';
import { hmacSha256, toHex } from './crypto';
import type { D1Database } from './types';

export type PdfAction = 'print' | 'download' | 'tab' | 'embedded' | 'other';
export type Device = 'mobile' | 'tablet' | 'desktop';

export const ACTION_LABELS: Record<PdfAction, string> = {
  print: 'Impression (ordinateur)',
  download: 'Téléchargement',
  tab: 'Ouverture dans un onglet',
  embedded: 'Lecture dans la fiche',
  other: 'Indéterminé',
};

export const DEVICE_LABELS: Record<Device, string> = { mobile: 'Téléphone', tablet: 'Tablette', desktop: 'Ordinateur' };

const BOT_PATTERN =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|whatsapp|telegram|skype|discord|slack|curl|wget|python|java\/|go-http|httpclient|okhttp|axios|node-fetch|headless|lighthouse|pingdom|uptime|monitor|scan|preview/i;

export function classifyAction(request: Request): PdfAction {
  const dest = (request.headers.get('Sec-Fetch-Dest') ?? '').toLowerCase();
  if (dest === 'iframe') return 'print';
  if (dest === 'empty' && request.headers.get('Sec-Fetch-Mode') === 'navigate') return 'download';
  if (dest === 'document') return 'tab';
  if (dest === 'object' || dest === 'embed') return 'embedded';
  return 'other';
}

export function classifyDevice(userAgent: string): Device {
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobi)/i.test(userAgent)) return 'tablet';
  if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(userAgent)) return 'mobile';
  return 'desktop';
}

export function isBot(userAgent: string): boolean {
  return userAgent.trim() === '' || BOT_PATTERN.test(userAgent);
}

/** Date du jour en heure de Paris (AAAA-MM-JJ). */
export function parisDay(time: number): string {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(new Date(time));
}

/**
 * Faut-il compter cette réponse ? Une consultation = une requête initiale réussie.
 * Les requêtes partielles suivantes d'un lecteur PDF (Range non nul) ne sont pas recomptées.
 */
export function isCountable(request: Request, status: number): boolean {
  if (request.method !== 'GET') return false;
  if (status === 200 || status === 304) return true;
  if (status === 206) return /^bytes=0-/.test(request.headers.get('Range') ?? '');
  return false;
}

/** Fichier relatif à /docs/ si l'adresse correspond à un PDF du catalogue, sinon null. */
export function catalogFile(url: URL): string | null {
  if (!url.pathname.startsWith('/docs/')) return null;
  let file: string;
  try {
    file = decodeURIComponent(url.pathname.slice('/docs/'.length));
  } catch {
    return null;
  }
  return documentByFile(file) ? file : null;
}

/**
 * Visiteur unique du jour : empreinte HMAC(poivre, jour + adresse + navigateur). Le jour fait partie de la clé :
 * la même personne a une empreinte différente chaque jour, et l'adresse IP n'est jamais conservée.
 */
export async function visitorHash(request: Request, pepper: string | undefined, day: string): Promise<string | null> {
  if (!pepper) return null;
  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  const userAgent = request.headers.get('User-Agent') ?? '';
  return toHex(await hmacSha256(pepper, `visiteur:${day}:${ip}:${userAgent}`)).slice(0, 16);
}

function sameOriginPath(request: Request, url: URL): string | null {
  const referer = request.headers.get('Referer');
  if (!referer) return null;
  try {
    const ref = new URL(referer);
    return ref.origin === url.origin ? ref.pathname.slice(0, 200) : null;
  } catch {
    return null;
  }
}

export async function recordPdfEvent(
  db: D1Database,
  request: Request,
  file: string,
  status: number,
  pepper: string | undefined,
  time: number,
): Promise<void> {
  const url = new URL(request.url);
  const userAgent = request.headers.get('User-Agent') ?? '';
  const day = parisDay(time);
  const cf = (request as Request & { cf?: { country?: string } }).cf;
  const country = typeof cf?.country === 'string' && /^[A-Z]{2}$/.test(cf.country) ? cf.country : null;

  const visitor = await visitorHash(request, pepper, day);

  await db
    .prepare(
      `INSERT INTO pdf_events (at, day, file, action, revalidated, device, source, country, visitor, is_bot)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      time,
      day,
      file,
      classifyAction(request),
      status === 304 ? 1 : 0,
      classifyDevice(userAgent),
      sameOriginPath(request, url),
      country,
      visitor,
      isBot(userAgent) ? 1 : 0,
    )
    .run();
}
