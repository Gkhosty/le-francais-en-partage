/**
 * Signal de mesure d'audience, invisible et sans cookie : envoyé en arrière-plan (sendBeacon),
 * il ne retarde ni la navigation, ni l'ouverture, ni l'impression des PDF. Une erreur d'envoi est ignorée.
 */
export type TrackedAction = 'consult' | 'open' | 'print' | 'download';

const ENABLED = import.meta.env.PROD && import.meta.env.VITE_STATIC_PREVIEW !== '1';

function send(payload: Record<string, string>): void {
  if (!ENABLED || typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return;
  try {
    navigator.sendBeacon('/api/track', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  } catch {
    // La mesure ne doit jamais gêner le visiteur.
  }
}

export function trackDocumentAction(docId: string, action: TrackedAction): void {
  send({ kind: 'click', doc: docId, action });
}

export function trackPageView(path: string): void {
  send({ kind: 'page', path });
}
