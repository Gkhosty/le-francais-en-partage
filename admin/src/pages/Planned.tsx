/** Modules des lots suivants : état réel affiché, aucune donnée simulée. */
import { Link } from 'react-router-dom';
import { useSession } from '../lib/session';
import { Badge, Card, PageHeader, Planned } from '../components/ui';
import { API_BASE } from '../lib/api';

export function StatisticsPage() {
  return (
    <>
      <PageHeader title="Statistiques et fréquentation" description="Aucune statistique n'est affichée tant que la collecte n'est pas active." />
      <Card>
        <Planned lot="lot 2">
          <p>
            La collecte démarrera à la mise en service du lot 2. Les chiffres porteront uniquement sur la période mesurée et seront filtrables
            par période.
          </p>
        </Planned>
      </Card>
      <Card title="Ce qui sera mesuré, et comment">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Indicateur</th>
                <th scope="col">Nature</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>PDF servi par le site (toutes actions confondues)</td>
                <td>
                  <Badge tone="success">Mesuré</Badge>
                </td>
                <td>Serveur, à chaque envoi d'un fichier de /docs/</td>
              </tr>
              <tr>
                <td>Clic sur Consulter, Télécharger ou Imprimer</td>
                <td>
                  <Badge tone="info">Demandé</Badge>
                </td>
                <td>Navigateur du visiteur (nécessite votre accord pour modifier 2 fichiers du site public)</td>
              </tr>
              <tr>
                <td>Impression effective</td>
                <td>
                  <Badge tone="neutral">Non mesurable</Badge>
                </td>
                <td>Le navigateur ne signale jamais si l'impression a eu lieu</td>
              </tr>
              <tr>
                <td>Demande d'envoi par e-mail</td>
                <td>
                  <Badge tone="neutral">Fonction absente</Badge>
                </td>
                <td>Le site public ne propose pas l'envoi par e-mail</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="muted">Aucun cookie de mesure, aucune adresse IP conservée. Conservation limitée (13 mois par défaut).</p>
      </Card>
    </>
  );
}

export function ReportsPage() {
  const { can } = useSession();
  return (
    <>
      <PageHeader title="Rapports et exports" description="Exports CSV compatibles Excel (UTF-8, séparateur « ; »)." />
      <div className="grid grid--two">
        <Card title="Historique des activités">
          {can('activity.read') ? (
            <>
              <p>Toutes les actions de l'administration (connexions, comptes, paramètres). Filtrez par période depuis l'historique.</p>
              <div className="row">
                <a className="btn btn--secondary" href={`${API_BASE}/activity/export`}>
                  Exporter tout l'historique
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
        <Card title="Statistiques de fréquentation">
          <Planned lot="lot 2">
            <p>Exports par période et par document, dès que la collecte sera active.</p>
          </Planned>
        </Card>
      </div>
    </>
  );
}
