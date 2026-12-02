import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, type ActivityItem } from '../lib/api';
import { documents, folders, missingDocuments } from '../lib/catalog';
import { formatDateTime, formatDetails } from '../lib/format';
import { useSession } from '../lib/session';
import { fetchStats, nf, presetPeriod, type StatsOverview } from '../lib/stats';
import { Alert, Badge, Card, PageHeader, Spinner, Stat } from '../components/ui';

interface DashboardData {
  users: { total: number; active: number; admins: number };
  connectedAccounts: number;
  failedLogins24h: number | null;
  recentActivity: ActivityItem[];
}

export function DashboardPage() {
  const { state, can } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<StatsOverview | null>(null);

  useEffect(() => {
    api<DashboardData>('/dashboard').then(setData, (err) => setError(errorMessage(err)));
  }, []);

  useEffect(() => {
    if (can('stats.read')) fetchStats(presetPeriod(30)).then(setStats, () => setStats(null));
  }, [can]);

  const name = state.status === 'authenticated' ? state.me.user.displayName : '';
  const available = documents.length - missingDocuments().length;

  return (
    <>
      <PageHeader title={`Bonjour ${name}`} description="Vue d'ensemble de la plateforme. Seules des données réellement enregistrées sont affichées." />
      {error && <Alert tone="error">{error}</Alert>}
      {!data && !error && <Spinner />}

      {data && (
        <div className="grid grid--stats">
          <Stat label="Comptes actifs" value={data.users.active} hint={`${data.users.total} au total`} />
          <Stat label="Administrateurs actifs" value={data.users.admins} />
          <Stat label="Comptes avec une session ouverte" value={data.connectedAccounts} />
          {data.failedLogins24h !== null && <Stat label="Échecs de connexion (24 h)" value={data.failedLogins24h} />}
        </div>
      )}

      <div className="grid grid--two">
        <Card title="Fréquentation · 30 derniers jours">
          {!stats ? (
            <p className="muted">{can('stats.read') ? 'Chargement…' : 'Réservé aux rôles ayant accès aux statistiques.'}</p>
          ) : stats.collectingSince === null ? (
            <p>
              <Badge tone="warning">Aucune donnée</Badge> La collecte est active, mais aucune consultation n'a encore été enregistrée.
            </p>
          ) : (
            <>
              <ul className="kv">
                <li>
                  <span>PDF servis</span>
                  <strong>{nf.format(stats.totals.count)}</strong>
                </li>
                <li>
                  <span>Pages vues</span>
                  <strong>{nf.format(stats.requested.pageViews)}</strong>
                </li>
                <li>
                  <span>Document le plus consulté</span>
                  <strong>{stats.documents[0]?.title ?? '—'}</strong>
                </li>
              </ul>
            </>
          )}
          {can('stats.read') && (
            <Link className="link" to="/statistiques">
              Voir les statistiques
            </Link>
          )}
        </Card>

        <Card title="Catalogue du site public">
          <ul className="kv">
            <li>
              <span>Documents présentés</span>
              <strong>{documents.length}</strong>
            </li>
            <li>
              <span>PDF en ligne</span>
              <strong>{available}</strong>
            </li>
            <li>
              <span>PDF annoncés non fournis</span>
              <strong>{missingDocuments().length}</strong>
            </li>
            <li>
              <span>Dossiers</span>
              <strong>{folders().length}</strong>
            </li>
          </ul>
          {can('documents.manage') && (
            <Link className="link" to="/documents">
              Voir les PDF
            </Link>
          )}
        </Card>
      </div>

      {data && can('activity.read') && (
        <Card
          title="Activité récente"
          footer={
            <Link className="link" to="/historique">
              Tout l'historique
            </Link>
          }
        >
          {data.recentActivity.length === 0 ? (
            <p className="muted">Aucune activité enregistrée.</p>
          ) : (
            <ul className="timeline">
              {data.recentActivity.map((item) => (
                <li key={item.id}>
                  <time>{formatDateTime(item.at)}</time>
                  <span>
                    <strong>{item.label}</strong>
                    {item.target && <> · {item.target}</>}
                    {item.user && item.user !== item.target && <span className="muted"> · par {item.user}</span>}
                    {item.details && <span className="muted"> · {formatDetails(item.details)}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </>
  );
}
