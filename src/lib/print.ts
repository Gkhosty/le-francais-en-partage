/**
 * Imprime un PDF servi par le site.
 * Ordinateur (Chrome, Edge, Firefox) : le PDF est chargé dans un cadre caché puis la boîte d'impression s'ouvre.
 * Téléphones, tablettes et Safari ne savent pas imprimer un PDF depuis un cadre : le PDF s'ouvre dans un nouvel
 * onglet, d'où l'on imprime avec le bouton Partager / Imprimer du navigateur.
 */
export type PrintOutcome = 'dialog' | 'new-tab';

function mustOpenInTab(): boolean {
  const ua = navigator.userAgent;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(ua));
  const safari = /^((?!chrome|chromium|crios|fxios|android|edg).)*safari/i.test(ua);
  return mobile || safari;
}

function openInTab(url: string): void {
  window.open(url, '_blank', 'noopener');
}

export function printPdf(url: string): PrintOutcome {
  if (mustOpenInTab()) {
    openInTab(url);
    return 'new-tab';
  }

  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  frame.src = url;

  const cleanup = () => window.setTimeout(() => frame.remove(), 60_000);
  frame.addEventListener(
    'load',
    () => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        openInTab(url);
      }
      cleanup();
    },
    { once: true },
  );
  document.body.appendChild(frame);
  return 'dialog';
}
