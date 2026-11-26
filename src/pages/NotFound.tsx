import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle';

export function NotFound() {
  usePageTitle('Page introuvable');
  return (
    <article className="not-found wrap">
      <p className="eyebrow eyebrow--orange">Erreur 404</p>
      <h1 className="title-xl">Cette page n'existe pas</h1>
      <p>
        <Link to="/sommaire">Retour au sommaire</Link>
      </p>
    </article>
  );
}
