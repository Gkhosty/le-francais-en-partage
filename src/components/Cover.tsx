import { Link } from 'react-router-dom';
import { coverUrl, getDocument, pagesLabel } from '../data/catalog';

interface Props {
  docId: string;
  className?: string;
  /** Les images du livret qui portent déjà leur pastille « n pages » n'en reçoivent pas une seconde. */
  badge?: boolean;
  eager?: boolean;
}

export function Cover({ docId, className = '', badge = true, eager = false }: Props) {
  const doc = getDocument(docId);
  if (!doc) throw new Error(`Document inconnu : ${docId}`);
  const showBadge = badge && !doc.cover.badgeInImage;
  return (
    <Link to={`/documents/${doc.id}`} className={`cover ${className}`} aria-label={`${doc.title}, ${pagesLabel(doc.pages)}`}>
      <img
        src={coverUrl(doc.id)}
        alt=""
        width={620}
        height={877}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      {showBadge && (
        <span className="cover__badge" aria-hidden="true">
          <b>{doc.pages}</b> {doc.pages > 1 ? 'pages' : 'page'}
        </span>
      )}
    </Link>
  );
}
