import { useEffect, useState, type FormEvent } from 'react';
import { errorMessage } from '../lib/api';
import { formatDateTime } from '../lib/format';
import { exportHref, fetchStats, fillDays, nf, presetPeriod, PRESETS, type Period, type StatsOverview } from '../lib/stats';
import { Alert, Badge, Card, PageHeader, Spinner, Stat } from '../components/ui';
import { DailyChart } from '../components/DailyChart';

const COUNTRY = new Intl.DisplayNames(['fr'], { type: 'region' });

export function PeriodPicker({ period, onChange }: { period: Period; onChange(period: Period): void }) {
  const [draft, setDraft] = useState(period);
  useEffect(() => setDraft(period), [period]);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (draft.from && draft.to) onChange(draft);
  };
  return (
    <form className="filters" onSubmit={submit}>
      <div className="row row--wrap">
        {PRESETS.map((preset) => {
          const value = presetPeriod(preset.days);
          const selected = value.from === period.from && value.to === period.to;
          return (
            <button key={preset.days} type="button" className={`chip ${selected ? 'chip--active' : ''}`} aria-pressed={selected} onClick={() => onChange(value)}>
              {preset.label}
            </button>
          );
        })}
      </div>
      <label className="field field--inline">
        <span className="field__label">Du</span>
        <input className="input" type="date" value={draft.from} max={draft.to} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
      </label>
      <label className="field field--inline">
        <span className="field__label">Au</span>
        <input className="input" type="date" value={draft.to} min={draft.from} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
      </label>
      <div className="filters__actions">
        <button className="btn btn--primary">Appliquer</button>
      </div>
    </form>
  );
}

function Share({ value, total }: { value: number; total: number }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <span className="share">
      <span className="share__bar" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </span>
      <span className="share__value">
        {nf.format(value)} <span className="muted">({pct} %)</span>
      </span>
    </span>
  );
}

export function StatisticsPage() {
  const [period, setPeriod] = useState<Period>(() => presetPeriod(30));
  const [data, setData] = useState<StatsOverview | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<'pdf' | 'pages'>('pdf');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    fetchStats(period)
      .then((result) => !cancelled && setData(result))
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [period]);

  const days = data ? fillDays(period, data.daily) : [];
  const docs = data ? (showAll ? data.documents : data.documents.slice(0, 15)) : [];
  const deviceTotal = data ? data.devices.reduce((sum, d) => sum + d.count, 0) : 0;

  return (
    <>
      <PageHeader
        title="Statistiques et fréquentation"
        description="Données réellement enregistrées sur le site public, robots exclus. Aucun chiffre n'est estimé."
        actions={
          <a className="btn btn--secondary" href={exportHref(period, 'documents')}>
            Exporter (CSV)
          </a>
        }
      />
      <Card>
        <PeriodPicker period={period} onChange={setPeriod} />
        {data && (
          <p className="muted">
            {data.collectingSince ? `Collecte active depuis le ${formatDateTime(data.collectingSince)}.` : "Aucune donnée collectée pour l'instant."}
            {data.totals.bots > 0 && ` ${nf.format(data.totals.bots)} requêtes de robots exclues sur la période.`}
          </p>
        )}
      </Card>

      {error && <Alert tone="error">{error}</Alert>}
      {loading && !data && <Spinner />}

      {data && (
        <>
          <div className={`grid grid--stats ${loading ? 'is-loading' : ''}`}>
            <Stat label="PDF servis" value={nf.format(data.totals.count)} hint={<Badge tone="success">Mesuré</Badge>} />
            <Stat label="Documents différents" value={nf.format(data.totals.documents)} hint={<Badge tone="success">Mesuré</Badge>} />
            <Stat label="Visiteurs uniques (PDF)" value={nf.format(data.totals.visitors)} hint="Comptés par jour, sans cookie" />
            <Stat label="Pages vues" value={nf.format(data.requested.pageViews)} hint={<Badge tone="info">Signal navigateur</Badge>} />
            <Stat label="Clics sur les boutons" value={nf.format(data.requested.clicks)} hint={<Badge tone="info">Demandé</Badge>} />
          </div>

          <Card
            title="Évolution jour par jour"
            footer={
              <div className="row">
                <button type="button" className={`chip ${metric === 'pdf' ? 'chip--active' : ''}`} aria-pressed={metric === 'pdf'} onClick={() => setMetric('pdf')}>
                  PDF servis
                </button>
                <button type="button" className={`chip ${metric === 'pages' ? 'chip--active' : ''}`} aria-pressed={metric === 'pages'} onClick={() => setMetric('pages')}>
                  Pages vues
                </button>
                <a className="link" href={exportHref(period, 'daily')}>
                  Exporter jour par jour
                </a>
              </div>
            }
          >
            <DailyChart
              points={days.map((d) => ({ day: d.day, value: metric === 'pdf' ? d.count : d.pageViews }))}
              unit={metric === 'pdf' ? 'PDF servis' : 'pages vues'}
            />
          </Card>

          <div className="grid grid--two">
            <Card title="Actions mesurées par le serveur">
              <p className="muted">
                Chaque PDF réellement envoyé par le site. Le type est déduit du navigateur : sur téléphone, « Imprimer » ouvre le PDF dans
                un onglet.
              </p>
              <ul className="kv">
                {data.actions.map((a) => (
                  <li key={a.action}>
                    <span>{a.label}</span>
                    <Share value={a.count} total={data.totals.count} />
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="Actions demandées par les visiteurs">
              <p className="muted">Clics sur les boutons du site. Un clic sur « Imprimer » ne prouve pas que l'impression a eu lieu.</p>
              <ul className="kv">
                {data.requested.actions.map((a) => (
                  <li key={a.action}>
                    <span>{a.label}</span>
                    <Share value={a.count} total={data.requested.clicks} />
                  </li>
                ))}
                <li>
                  <span>Demandes d'envoi par e-mail</span>
                  <Badge>Fonction absente du site</Badge>
                </li>
              </ul>
            </Card>
          </div>

          <Card
            title="Documents les plus consultés"
            footer={
              data.documents.length > 15 && (
                <button type="button" className="link" onClick={() => setShowAll(!showAll)}>
                  {showAll ? 'Afficher les 15 premiers' : `Afficher les ${data.documents.length} documents`}
                </button>
              )
            }
          >
            {data.documents.length === 0 ? (
              <p className="muted">Aucun document consulté sur cette période.</p>
            ) : (
              <div className="table-wrap">
                <table className="table table--numbers">
                  <thead>
                    <tr>
                      <th scope="col">#</th>
                      <th scope="col">Document</th>
                      <th scope="col">PDF servis</th>
                      <th scope="col">Impr. (ordi)</th>
                      <th scope="col">Télécharg.</th>
                      <th scope="col">Onglet</th>
                      <th scope="col">Fiche</th>
                      <th scope="col">Clics Imprimer</th>
                      <th scope="col">Clics Télécharger</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((d, i) => (
                      <tr key={d.file}>
                        <td>{i + 1}</td>
                        <td>
                          <strong>{d.title}</strong>
                          <span className="cell-sub">{d.folder}</span>
                        </td>
                        <td>
                          <strong>{nf.format(d.count)}</strong>
                        </td>
                        <td>{nf.format(d.actions.print)}</td>
                        <td>{nf.format(d.actions.download)}</td>
                        <td>{nf.format(d.actions.tab)}</td>
                        <td>{nf.format(d.actions.embedded)}</td>
                        <td>{nf.format(d.requested.print)}</td>
                        <td>{nf.format(d.requested.download)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="grid grid--two">
            <Card title="Dossiers les plus consultés">
              {data.folders.length === 0 ? (
                <p className="muted">Aucune donnée.</p>
              ) : (
                <ul className="kv">
                  {data.folders.map((f) => (
                    <li key={f.folder}>
                      <span>
                        <code>{f.folder}</code>
                      </span>
                      <Share value={f.count} total={data.totals.count} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card
              title="Pages du livret les plus vues"
              footer={
                <a className="link" href={exportHref(period, 'pages')}>
                  Exporter les pages
                </a>
              }
            >
              {data.requested.pages.length === 0 ? (
                <p className="muted">Aucune donnée.</p>
              ) : (
                <ul className="kv">
                  {data.requested.pages.slice(0, 12).map((p) => (
                    <li key={p.path}>
                      <span>{p.label}</span>
                      <Share value={p.count} total={data.requested.pageViews} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card title="Appareils (PDF servis)">
              <ul className="kv">
                {data.devices.map((d) => (
                  <li key={d.device}>
                    <span>{d.label}</span>
                    <Share value={d.count} total={deviceTotal} />
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="D'où sont ouverts les PDF">
              {data.sources.length === 0 ? (
                <p className="muted">Aucune donnée.</p>
              ) : (
                <ul className="kv">
                  {data.sources.map((s) => (
                    <li key={s.source ?? 'direct'}>
                      <span>{s.label}</span>
                      <Share value={s.count} total={data.totals.count} />
                    </li>
                  ))}
                </ul>
              )}
              {data.countries.length > 0 && (
                <p className="muted">
                  Pays :{' '}
                  {data.countries
                    .map((c) => `${c.country ? COUNTRY.of(c.country) ?? c.country : 'inconnu'} (${nf.format(c.count)})`)
                    .join(' · ')}
                </p>
              )}
            </Card>
          </div>

          <Card title="Méthode">
            <ul className="plain-list">
              <li>
                <Badge tone="success">Mesuré</Badge> Le serveur enregistre chaque PDF qu'il envoie. Les navigateurs vérifient auprès du serveur à
                chaque ouverture : une réouverture est donc comptée, sans retéléchargement du fichier.
              </li>
              <li>
                <Badge tone="info">Demandé</Badge> Les clics sur Consulter, Ouvrir le PDF, Imprimer et Télécharger, et les pages vues, sont signalés
                par le navigateur. Un bloqueur de publicité peut empêcher ce signal.
              </li>
              <li>Robots et outils automatiques exclus. Ouvertures depuis l'administration non comptées.</li>
              <li>Aucun cookie, aucune adresse IP conservée : un visiteur n'est reconnaissable que le temps d'une journée.</li>
            </ul>
          </Card>
        </>
      )}
    </>
  );
}
