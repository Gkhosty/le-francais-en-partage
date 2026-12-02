import { Link } from 'react-router-dom';
import { getDocument, isAvailable, pdfUrl } from '../data/catalog';
import { printPdf } from '../lib/print';
import { trackDocumentAction } from '../lib/track';

interface Props {
  docId: string;
  /** compact : sous une couverture ; full : page du document. */
  variant?: 'compact' | 'full';
}

export function DocActions({ docId, variant = 'compact' }: Props) {
  const doc = getDocument(docId);
  if (!doc) return null;

  if (!isAvailable(doc)) {
    return (
      <p className={`doc-actions doc-actions--${variant} doc-actions--missing`}>Fichier PDF non disponible pour le moment</p>
    );
  }

  const url = pdfUrl(doc);
  return (
    <div className={`doc-actions doc-actions--${variant}`}>
      {variant === 'compact' ? (
        <Link className="doc-actions__btn" to={`/documents/${doc.id}`} onClick={() => trackDocumentAction(doc.id, 'consult')}>
          Consulter
        </Link>
      ) : (
        <a className="doc-actions__btn" href={url} target="_blank" rel="noopener" onClick={() => trackDocumentAction(doc.id, 'open')}>
          Ouvrir le PDF
        </a>
      )}
      <button
        type="button"
        className="doc-actions__btn"
        onClick={() => {
          trackDocumentAction(doc.id, 'print');
          printPdf(url);
        }}
      >
        Imprimer
      </button>
      <a className="doc-actions__btn" href={url} download onClick={() => trackDocumentAction(doc.id, 'download')}>
        Télécharger
      </a>
    </div>
  );
}
