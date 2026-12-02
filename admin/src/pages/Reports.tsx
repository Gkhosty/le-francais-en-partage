/** Rapports et exports CSV (compatibles Excel : UTF-8, séparateur « ; »). */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE } from '../lib/api';
import { exportHref, presetPeriod, type Period } from '../lib/stats';
import { useSession } from '../lib/session';
import { Card, PageHeader } from '../components/ui';
import { PeriodPicker } from './Statistics';

const EXPORTS: { type: 'documents' | 'daily' | 'pages' | 'events'; title: string; description: string }[] = [
  {
    type: 'documents',
    title: 'Classement des documents',
    description: 'Par document : PDF servis, visiteurs, impressions, téléchargements, ouvertures (mesuré) et clics (demandé).',
  },
  { type: 'daily', title: 'Jour par jour', description: 'PDF servis, visiteurs uniques et pages vues pour chaque jour de la période.' },
  { type: 'pages', title: 'Pages du livret', description: 'Vues et visiteurs uniques par page du site public.' },
  {
    type: 'events',
    title: 'Détail des PDF servis',
    description: "Une ligne par PDF servi : date, fichier, action déduite, appareil, page d'origine, pays. Aucune donnée d'identification.",
  },
];

export function ReportsPage() {
  const { can } = useSession();
  const [period, setPeriod] = useState<Period>(() => presetPeriod(30));
  return (
    <>
      <PageHeader title="Rapports et exports" description="Exports CSV compatibles Excel (UTF-8, séparateur « ; »). Robots exclus." />
      <Card title="Période des statistiques">
        <PeriodPicker period={period} onChange={setPeriod} />
      </Card>
      <div className="grid grid--two">
        {EXPORTS.map((item) => (
          <Card key={item.type} title={item.title}>
            <p className="muted">{item.description}</p>
            <div>
              <a className="btn btn--secondary" href={exportHref(period, item.type)}>
                Télécharger le CSV
              </a>
            </div>
          </Card>
        ))}
        <Card title="Historique des activités">
          {can('activity.read') ? (
            <>
              <p className="muted">Toutes les actions de l'administration (connexions, comptes, paramètres, exports).</p>
              <div className="row">
                <a className="btn btn--secondary" href={`${API_BASE}/activity/export`}>
                  Tout l'historique
                </a>
                <Link className="btn btn--ghost" to="/historique">
                  Filtrer avant export
                </Link>
              </div>
            </>
          ) : (
            <p className="muted">Réservé aux administrateurs.</p>
          )}
        </Card>
      </div>
    </>
  );
}
