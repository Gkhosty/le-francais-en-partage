import type { ReactNode } from 'react';
import { bookletPages } from '../data/booklet';
import { usePageTitle } from '../lib/usePageTitle';

interface PageProps {
  n: number;
  /** Classe de fond : white (défaut), paper, navy… */
  tone?: string;
  children: ReactNode;
  /** Pied de page standard du livret (absent sur la couverture, l'affiche et la 4e de couverture). */
  footer?: boolean;
}

export function Page({ n, tone = 'white', children, footer = true }: PageProps) {
  const label = bookletPages.find((p) => p.n === n)?.label;
  usePageTitle(n === 1 ? undefined : label);
  return (
    <article className={`page page--${tone}`} data-page={n}>
      {children}
      {footer && <PageFooter n={n} />}
    </article>
  );
}

export function PageFooter({ n }: { n: number }) {
  return (
    <footer className="page-footer wrap">
      <span>Emmaüs Solidarité Compétences</span>
      <span className="page-footer__title">Le français en partage</span>
      <span className="page-footer__num">{n}</span>
    </footer>
  );
}
