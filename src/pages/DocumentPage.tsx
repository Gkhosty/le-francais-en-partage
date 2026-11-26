import { Link, useParams } from 'react-router-dom';
import { Cover } from '../components/Cover';
import { DocActions } from '../components/DocActions';
import { getDocument, isAvailable, pdfUrl } from '../data/catalog';
import { pageOfDocument } from '../data/documentPages';
import { pathOf } from '../data/booklet';
import { usePageTitle } from '../lib/usePageTitle';
import { NotFound } from './NotFound';

/** Fiche d'un document : couverture, actions et lecture du PDF dans la page. */
export function DocumentPage() {
  const { id = '' } = useParams();
  const doc = getDocument(id);
  usePageTitle(doc?.title);
  if (!doc) return <NotFound />;

  const page = pageOfDocument(doc.id);
  const available = isAvailable(doc);

  return (
    <article className="doc-page">
      <div className="doc-page__head wrap">
        <Cover docId={doc.id} className="doc-page__cover" eager />
        <div className="doc-page__info">
          {page && (
            <Link className="doc-page__back" to={pathOf(page.n)}>
              ← {page.label}
            </Link>
          )}
          <h1 className="doc-page__title">{doc.title}</h1>
          <p className="doc-page__meta">{doc.pages} pages · PDF · libre de droit</p>
          <DocActions docId={doc.id} variant="full" />
          {available && (
            <p className="doc-page__hint">
              Sur téléphone ou tablette, « Imprimer » ouvre le PDF : utilisez ensuite le bouton Partager ou Imprimer du navigateur.
            </p>
          )}
        </div>
      </div>

      {available ? (
        <div className="doc-page__viewer wrap">
          <object data={pdfUrl(doc)} type="application/pdf" aria-label={`Lecture de ${doc.title}`}>
            <p className="doc-page__fallback">
              Votre navigateur n'affiche pas les PDF dans la page.{' '}
              <a href={pdfUrl(doc)} target="_blank" rel="noopener">
                Ouvrir le PDF
              </a>
            </p>
          </object>
        </div>
      ) : (
        <p className="doc-page__missing wrap">
          Ce document est présenté dans le livret, mais son fichier PDF n'est pas encore en ligne. Pour l'obtenir, écrivez à{' '}
          <a href="mailto:contact-competences@emmaus.asso.fr">contact-competences@emmaus.asso.fr</a>.
        </p>
      )}
    </article>
  );
}
