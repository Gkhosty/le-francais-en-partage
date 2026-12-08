import { useEffect, useState, type FormEvent } from 'react';
import { api, API_BASE, errorMessage, type ActivityItem } from '../lib/api';
import { formatDateTime, formatDetails, todayInParis } from '../lib/format';
import { Alert, Card, PageHeader, Spinner } from '../components/ui';

interface ActivityPage {
  items: ActivityItem[];
  total: number;
  page: number;
  pageSize: number;
  actions: { value: string; label: string }[];
}

interface Filters {
  from: string;
  to: string;
  action: string;
  user: string;
}

const EMPTY: Filters = { from: '', to: '', action: '', user: '' };

function query(filters: Filters, page?: number): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
  if (page && page > 1) params.set('page', String(page));
  const text = params.toString();
  return text ? `?${text}` : '';
}

export function ActivityPage() {
  const [draft, setDraft] = useState<Filters>(EMPTY);
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ActivityPage | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api<ActivityPage>(`/activity${query(filters, page)}`)
      .then((result) => !cancelled && setData(result))
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [filters, page]);

  const apply = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setFilters({ ...draft });
  };

  const preset = (days: number) => {
    const next = { ...draft, from: todayInParis(-(days - 1)), to: todayInParis() };
    setDraft(next);
    setPage(1);
    setFilters(next);
  };

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <>
      <PageHeader
        title="Historique des activités"
        description="Toutes les actions de l'administration, en heure de Paris."
        actions={
          <a className="btn btn--secondary" href={`${API_BASE}/activity/export${query(filters)}`}>
            Exporter en CSV
          </a>
        }
      />
      <Card>
        <form className="filters" onSubmit={apply}>
          <label className="field field--inline">
            <span className="field__label">Du</span>
            <input className="input" type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
          </label>
          <label className="field field--inline">
            <span className="field__label">Au</span>
            <input className="input" type="date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
          </label>
          <label className="field field--inline">
            <span className="field__label">Action</span>
            <select className="input" value={draft.action} onChange={(e) => setDraft({ ...draft, action: e.target.value })}>
              <option value="">Toutes</option>
              {data?.actions.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field field--inline">
            <span className="field__label">Compte</span>
            <input className="input" value={draft.user} onChange={(e) => setDraft({ ...draft, user: e.target.value })} placeholder="Identifiant" />
          </label>
          <div className="filters__actions">
            <button className="btn btn--primary">Filtrer</button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setDraft(EMPTY);
                setPage(1);
                setFilters(EMPTY);
              }}
            >
              Réinitialiser
            </button>
          </div>
        </form>
        <div className="row row--wrap">
          <span className="muted">Période :</span>
          <button type="button" className="chip" onClick={() => preset(1)}>
            Aujourd'hui
          </button>
          <button type="button" className="chip" onClick={() => preset(7)}>
            7 jours
          </button>
          <button type="button" className="chip" onClick={() => preset(30)}>
            30 jours
          </button>
          <button type="button" className="chip" onClick={() => preset(365)}>
            12 mois
          </button>
        </div>
      </Card>

      {error && <Alert tone="error">{error}</Alert>}
      <Card>
        {loading && !data ? (
          <Spinner />
        ) : data && data.items.length === 0 ? (
          <p className="muted">Aucune activité pour ces critères.</p>
        ) : (
          data && (
            <>
              <p className="muted">
                {data.total} entrée{data.total > 1 ? 's' : ''}
              </p>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Action</th>
                      <th scope="col">Cible</th>
                      <th scope="col">Par</th>
                      <th scope="col">Détails</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((item) => (
                      <tr key={item.id}>
                        <td className="nowrap">{formatDateTime(item.at)}</td>
                        <td>{item.label}</td>
                        <td>{item.target ?? '—'}</td>
                        <td>{item.user ?? '—'}</td>
                        <td className="muted">{formatDetails(item.details)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {pages > 1 && (
                <nav className="pagination" aria-label="Pages">
                  <button className="btn btn--small btn--ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    Précédent
                  </button>
                  <span>
                    Page {page} / {pages}
                  </span>
                  <button className="btn btn--small btn--ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>
                    Suivant
                  </button>
                </nav>
              )}
            </>
          )
        )}
      </Card>
    </>
  );
}
