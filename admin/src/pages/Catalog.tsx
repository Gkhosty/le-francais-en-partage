/** Dossiers et PDF du site public, en lecture seule (la gestion arrive au lot 3). */
import { useMemo, useState } from 'react';
import { documents, folders, missingDocuments, pdfHref } from '../lib/catalog';
import { Badge, Card, PageHeader, Planned } from '../components/ui';

function ReadOnlyNotice() {
  return (
    <Card>
      <Planned lot="lot 3">
        <p>
          Ajout, remplacement et organisation des PDF. Cette page affiche aujourd'hui l'état réel du catalogue publié, sans possibilité de
          modification.
        </p>
      </Planned>
    </Card>
  );
}

export function FoldersPage() {
  const list = folders();
  const missing = missingDocuments();
  return (
    <>
      <PageHeader title="Dossiers" description={`${list.length} dossiers dans public/docs/, ${documents.length} documents au catalogue.`} />
      <ReadOnlyNotice />
      <div className="grid grid--cards">
        {list.map((folder) => (
          <Card key={folder.name} title={<code>{folder.name}</code>}>
            <p className="muted">
              {folder.documents.length} PDF · {folder.documents.reduce((sum, d) => sum + d.pages, 0)} pages
            </p>
            <ul className="plain-list">
              {folder.documents.map((doc) => (
                <li key={doc.id}>{doc.title}</li>
              ))}
            </ul>
          </Card>
        ))}
        {missing.length > 0 && (
          <Card title="Sans fichier">
            <p className="muted">{missing.length} documents annoncés dans le livret dont le PDF n'est pas encore fourni.</p>
            <ul className="plain-list">
              {missing.map((doc) => (
                <li key={doc.id}>{doc.title}</li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </>
  );
}

export function DocumentsPage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'available' | 'missing'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (status === 'available' && !doc.file) return false;
      if (status === 'missing' && doc.file) return false;
      return !q || doc.title.toLowerCase().includes(q) || doc.id.includes(q) || (doc.file ?? '').toLowerCase().includes(q);
    });
  }, [query, status]);

  return (
    <>
      <PageHeader title="PDF" description={`${documents.length} documents au catalogue du site public.`} />
      <ReadOnlyNotice />
      <Card>
        <div className="filters">
          <label className="field field--inline">
            <span className="field__label">Rechercher</span>
            <input className="input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Titre, identifiant, fichier" />
          </label>
          <label className="field field--inline">
            <span className="field__label">Statut</span>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              <option value="all">Tous</option>
              <option value="available">PDF en ligne</option>
              <option value="missing">PDF non fourni</option>
            </select>
          </label>
        </div>
        <p className="muted">{filtered.length} résultat{filtered.length > 1 ? 's' : ''}</p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Document</th>
                <th scope="col">Fichier</th>
                <th scope="col">Pages</th>
                <th scope="col">Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => (
                <tr key={doc.id}>
                  <td>
                    <strong>{doc.title}</strong>
                    <span className="cell-sub">{doc.id}</span>
                  </td>
                  <td>
                    {doc.file ? (
                      <a className="link" href={pdfHref(doc.file)} target="_blank" rel="noopener noreferrer">
                        <code>{doc.file}</code>
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{doc.pages}</td>
                  <td>{doc.file ? <Badge tone="success">En ligne</Badge> : <Badge tone="warning">Non fourni</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
