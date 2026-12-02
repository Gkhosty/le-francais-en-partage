/** Dossiers et PDF du livret : état publié, remplacement, ajout, retrait, nombre de pages, suivi de mise en ligne. */
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { folders, pdfHref, type CatalogDocument } from '../lib/catalog';
import { formatDateTime } from '../lib/format';
import { Alert, Badge, Card, ConfirmButton, Field, PageHeader, Spinner } from '../components/ui';

type DeployStatus = 'pending' | 'success' | 'failure' | 'superseded' | 'unknown';

interface ManagedDocument extends CatalogDocument {
  /** false : modifié dans le dépôt, la mise en ligne n'a pas encore eu lieu. */
  online: boolean;
}

interface Publication {
  id: number;
  at: number;
  user: string;
  docId: string;
  action: 'added' | 'replaced' | 'removed' | 'pages';
  summary: string;
  commit: string;
  commitUrl: string;
  status: DeployStatus;
}

interface DocumentsResponse {
  publishing: { repo: string; branch: string; head: string | null } | null;
  maxBytes: number;
  documents: ManagedDocument[];
  publications: Publication[];
}

const ACTION_LABELS: Record<Publication['action'], string> = {
  added: 'PDF ajouté',
  replaced: 'PDF remplacé',
  removed: 'PDF retiré',
  pages: 'Pages corrigées',
};

const STATUS: Record<DeployStatus, { tone: 'info' | 'success' | 'danger' | 'neutral' | 'warning'; label: string }> = {
  pending: { tone: 'info', label: 'Mise en ligne en cours' },
  success: { tone: 'success', label: 'En ligne' },
  failure: { tone: 'danger', label: 'Échec de la mise en ligne' },
  superseded: {
    tone: 'neutral',
    label: 'Incluse dans une publication suivante',
  },
  unknown: { tone: 'warning', label: 'État inconnu' },
};

const POLL_MS = 15_000;

function useDocuments() {
  const [data, setData] = useState<DocumentsResponse | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      setData(await api<DocumentsResponse>('/documents'));
      setError('');
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Tant qu'une mise en ligne est en cours, l'état est rafraîchi régulièrement.
  const pending = data?.publications.some((p) => p.status === 'pending') || data?.documents.some((d) => !d.online);
  useEffect(() => {
    if (!pending) return;
    const timer = window.setInterval(() => void reload(), POLL_MS);
    return () => window.clearInterval(timer);
  }, [pending, reload]);

  return { data, error, reload };
}

function formatBytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
}

function PublishingNotice({ data }: { data: DocumentsResponse }) {
  if (!data.publishing) {
    return (
      <Alert tone="warning">
        Publication non configurée : cette page affiche le catalogue en ligne, sans modification possible. Renseignez GITHUB_CONTENT_TOKEN
        et GITHUB_REPO (voir docs/ADMIN.md).
      </Alert>
    );
  }
  return (
    <Alert tone="info">
      Chaque modification crée un enregistrement dans le dépôt ({data.publishing.repo}, branche {data.publishing.branch}). Le site public
      est ensuite vérifié puis mis à jour automatiquement, en quelques minutes.
    </Alert>
  );
}

function DocumentStatus({ doc }: { doc: ManagedDocument }) {
  if (!doc.online) return <Badge tone="info">Mise en ligne en cours</Badge>;
  return doc.file ? <Badge tone="success">En ligne</Badge> : <Badge tone="warning">Non fourni</Badge>;
}

function PdfInput({ maxBytes, onChange }: { maxBytes: number; onChange(file: File | null, error: string): void }) {
  return (
    <input
      className="input"
      type="file"
      accept="application/pdf,.pdf"
      onChange={(event) => {
        const file = event.target.files?.[0] ?? null;
        if (!file) return onChange(null, '');
        if (!/\.pdf$/i.test(file.name)) return onChange(null, 'Choisissez un fichier PDF.');
        if (file.size > maxBytes)
          return onChange(null, `Le fichier pèse ${formatBytes(file.size)} : la limite est ${formatBytes(maxBytes)}.`);
        onChange(file, '');
      }}
    />
  );
}

const NEW_FOLDER = '__new__';

function DocumentEditor({
  doc,
  folderNames,
  maxBytes,
  onDone,
}: {
  doc: ManagedDocument;
  folderNames: string[];
  maxBytes: number;
  onDone(message: string): void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [folder, setFolder] = useState(folderNames[0] ?? NEW_FOLDER);
  const [newFolder, setNewFolder] = useState('');
  const [pages, setPages] = useState(String(doc.pages));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setError('');
    try {
      onDone(await action());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const uploadPdf = (event: FormEvent) => {
    event.preventDefault();
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    if (!doc.file) form.append('folder', folder === NEW_FOLDER ? newFolder.trim() : folder);
    void run(async () => {
      const result = await api<{ file: string }>(`/documents/${doc.id}/pdf`, {
        method: 'POST',
        form,
      });
      formRef.current?.reset();
      setFile(null);
      return doc.file ? `PDF de « ${doc.title} » remplacé.` : `PDF de « ${doc.title} » publié dans ${result.file}.`;
    });
  };

  const savePages = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await api(`/documents/${doc.id}`, {
        method: 'PATCH',
        body: { pages: Number(pages) },
      });
      return `Nombre de pages de « ${doc.title} » enregistré.`;
    });
  };

  const pagesValid = /^\d{1,4}$/.test(pages) && Number(pages) >= 1 && Number(pages) <= 2000 && Number(pages) !== doc.pages;
  const folderValid = doc.file || folder !== NEW_FOLDER || /^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(newFolder.trim());

  return (
    <div className="doc-editor">
      {error && <Alert tone="error">{error}</Alert>}
      {busy && <Spinner label="Publication en cours…" />}

      <form ref={formRef} className="doc-editor__block" onSubmit={uploadPdf} noValidate>
        <h3 className="doc-editor__title">{doc.file ? 'Remplacer le PDF' : 'Fournir le PDF'}</h3>
        <p className="muted">
          {doc.file
            ? `Le nouveau fichier prend la place de ${doc.file} : l'adresse publique et les statistiques restent les mêmes.`
            : 'Le document est aujourd’hui affiché « non disponible » sur le site public. Il deviendra consultable après la mise en ligne.'}
        </p>
        {!doc.file && (
          <div className="form form--grid">
            <Field label="Dossier">
              <select className="input" value={folder} onChange={(e) => setFolder(e.target.value)}>
                {folderNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
                <option value={NEW_FOLDER}>Nouveau dossier…</option>
              </select>
            </Field>
            {folder === NEW_FOLDER && (
              <Field label="Nom du nouveau dossier" hint="Deux chiffres, un tiret puis des minuscules, ex. « 21-alphabetisation ».">
                <input className="input" value={newFolder} onChange={(e) => setNewFolder(e.target.value)} autoComplete="off" />
              </Field>
            )}
          </div>
        )}
        <Field label="Fichier PDF" hint={`25 Mo au maximum. Les PDF contenant des scripts ou des fichiers joints sont refusés.`}>
          <PdfInput
            maxBytes={maxBytes}
            onChange={(selected, message) => {
              setFile(selected);
              setError(message);
            }}
          />
        </Field>
        <div>
          <button className="btn btn--primary" disabled={busy || !file || !folderValid}>
            {doc.file ? 'Remplacer et publier' : 'Publier le PDF'}
          </button>
        </div>
      </form>

      <form className="doc-editor__block" onSubmit={savePages} noValidate>
        <h3 className="doc-editor__title">Nombre de pages</h3>
        <div className="row">
          <input
            className="input input--narrow"
            inputMode="numeric"
            aria-label="Nombre de pages"
            value={pages}
            onChange={(e) => setPages(e.target.value.replace(/\D/g, '').slice(0, 4))}
          />
          <button className="btn btn--secondary" disabled={busy || !pagesValid}>
            Enregistrer
          </button>
        </div>
      </form>

      {doc.file && (
        <div className="doc-editor__block">
          <h3 className="doc-editor__title">Retirer le PDF</h3>
          <p className="muted">
            Le document restera présenté dans le livret, avec la mention « non disponible ». Le fichier reste récupérable dans l'historique
            du dépôt.
          </p>
          <div>
            <ConfirmButton
              confirmLabel="Retirer définitivement du site"
              disabled={busy}
              onConfirm={() =>
                run(async () => {
                  await api(`/documents/${doc.id}/pdf`, { method: 'DELETE' });
                  return `PDF de « ${doc.title} » retiré.`;
                })
              }
            >
              Retirer le PDF
            </ConfirmButton>
          </div>
        </div>
      )}
    </div>
  );
}

function PublicationsCard({ publications, titles }: { publications: Publication[]; titles: Map<string, string> }) {
  return (
    <Card title="Publications récentes">
      {publications.length === 0 ? (
        <p className="muted">Aucune publication depuis l'administration.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Document</th>
                <th scope="col">Modification</th>
                <th scope="col">Par</th>
                <th scope="col">État</th>
              </tr>
            </thead>
            <tbody>
              {publications.map((p) => (
                <tr key={p.id}>
                  <td>{formatDateTime(p.at)}</td>
                  <td>
                    {titles.get(p.docId) ?? p.docId}
                    <span className="cell-sub">
                      {p.commitUrl ? (
                        <a className="link" href={p.commitUrl} target="_blank" rel="noopener noreferrer">
                          {p.commit.slice(0, 7)}
                        </a>
                      ) : (
                        p.commit.slice(0, 7)
                      )}
                    </span>
                  </td>
                  <td>
                    {ACTION_LABELS[p.action]}
                    <span className="cell-sub">{p.summary}</span>
                  </td>
                  <td>{p.user}</td>
                  <td>
                    <Badge tone={STATUS[p.status].tone}>{STATUS[p.status].label}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

export function DocumentsPage() {
  const { data, error, reload } = useDocuments();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'available' | 'missing' | 'pending'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.documents ?? []).filter((doc) => {
      if (status === 'available' && !doc.file) return false;
      if (status === 'missing' && doc.file) return false;
      if (status === 'pending' && doc.online) return false;
      return !q || doc.title.toLowerCase().includes(q) || doc.id.includes(q) || (doc.file ?? '').toLowerCase().includes(q);
    });
  }, [data, query, status]);

  if (!data) {
    return (
      <>
        <PageHeader title="PDF" />
        {error ? <Alert tone="error">{error}</Alert> : <Spinner />}
      </>
    );
  }

  const folderNames = folders(data.documents).map((f) => f.name);
  const titles = new Map(data.documents.map((d) => [d.id, d.title]));
  const canEdit = data.publishing !== null;

  return (
    <>
      <PageHeader title="PDF" description={`${data.documents.length} documents présentés dans le livret.`} />
      <PublishingNotice data={data} />
      {error && <Alert tone="error">{error}</Alert>}
      {notice && <Alert tone="success">{notice} La mise en ligne prend quelques minutes ; son état s'affiche ci-dessous.</Alert>}

      <Card>
        <div className="filters">
          <label className="field field--inline">
            <span className="field__label">Rechercher</span>
            <input
              className="input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Titre, identifiant, fichier"
            />
          </label>
          <label className="field field--inline">
            <span className="field__label">Statut</span>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              <option value="all">Tous</option>
              <option value="available">PDF fourni</option>
              <option value="missing">PDF non fourni</option>
              <option value="pending">Mise en ligne en cours</option>
            </select>
          </label>
        </div>
        <p className="muted">
          {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
        </p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Document</th>
                <th scope="col">Fichier</th>
                <th scope="col">Pages</th>
                <th scope="col">Statut</th>
                {canEdit && <th scope="col">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => (
                <Fragment key={doc.id}>
                  <tr>
                    <td>
                      <strong>{doc.title}</strong>
                      <span className="cell-sub">{doc.id}</span>
                    </td>
                    <td>
                      {doc.file && doc.online ? (
                        <a className="link" href={pdfHref(doc.file)} target="_blank" rel="noopener noreferrer">
                          <code>{doc.file}</code>
                        </a>
                      ) : doc.file ? (
                        <code>{doc.file}</code>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>{doc.pages}</td>
                    <td>
                      <DocumentStatus doc={doc} />
                    </td>
                    {canEdit && (
                      <td>
                        <button
                          type="button"
                          className="btn btn--small btn--secondary"
                          aria-expanded={openId === doc.id}
                          onClick={() => setOpenId(openId === doc.id ? null : doc.id)}
                        >
                          {openId === doc.id ? 'Fermer' : 'Gérer'}
                        </button>
                      </td>
                    )}
                  </tr>
                  {canEdit && openId === doc.id && (
                    <tr className="row--panel">
                      <td colSpan={5}>
                        <DocumentEditor
                          key={`${doc.id}-${doc.file ?? ''}-${doc.pages}`}
                          doc={doc}
                          folderNames={folderNames}
                          maxBytes={data.maxBytes}
                          onDone={(message) => {
                            setNotice(message);
                            setOpenId(null);
                            void reload();
                          }}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <PublicationsCard publications={data.publications} titles={titles} />
    </>
  );
}

export function FoldersPage() {
  const { data, error } = useDocuments();

  if (!data) {
    return (
      <>
        <PageHeader title="Dossiers" />
        {error ? <Alert tone="error">{error}</Alert> : <Spinner />}
      </>
    );
  }

  const list = folders(data.documents);
  const missing = data.documents.filter((doc) => doc.file === null);
  return (
    <>
      <PageHeader
        title="Dossiers"
        description={`${list.length} dossiers dans public/docs/, ${data.documents.length} documents présentés dans le livret.`}
      />
      <Alert tone="info">
        Un dossier se crée en publiant dans un nouveau dossier le PDF d'un document non fourni, depuis la page{' '}
        <Link className="link" to="/documents">
          PDF
        </Link>
        . Un dossier dont le dernier PDF est retiré disparaît.
      </Alert>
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
            <p className="muted">{missing.length} documents présentés dans le livret dont le PDF n'est pas encore fourni.</p>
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
