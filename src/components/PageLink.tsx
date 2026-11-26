import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { pathOf } from '../data/booklet';

/** Renvoi « page n » du livret, rendu cliquable vers la page correspondante du site. */
export function PageLink({ n, children }: { n: number; children?: ReactNode }) {
  return (
    <Link className="page-ref" to={pathOf(n)}>
      {children ?? `page ${n}`}
    </Link>
  );
}
