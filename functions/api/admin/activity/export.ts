/** Export CSV de l'historique, avec les mêmes filtres que la consultation (rôle admin). */
import { filtersFromUrl, listActivity, presentActivity } from '../../_lib/activity';
import { requireAuth } from '../../_lib/auth';
import { logActivity } from '../../_lib/audit';
import { csvResponse, parisDateTime, toCsv } from '../../_lib/csv';
import { HttpError } from '../../_lib/http';
import type { PagesFunction } from '../../_lib/types';

const MAX_ROWS = 50_000;

export const onRequestGet: PagesFunction = async ({ request, env, data }) => {
  const auth = requireAuth(data, 'activity.read');
  // Un export est déclenché par un lien : on exige au moins que la navigation vienne du site lui-même.
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && fetchSite !== 'same-origin') throw new HttpError(403, 'bad_origin', 'Origine de la requête refusée.');

  const filters = filtersFromUrl(new URL(request.url));
  const rows = (await listActivity(env.DB, filters, MAX_ROWS, 0)).map(presentActivity);
  const csv = toCsv(
    ['Date (heure de Paris)', 'Compte', 'Action', 'Code action', 'Cible', 'Détails'],
    rows.map((r) => [parisDateTime(r.at), r.user ?? '', r.label, r.action, r.target ?? '', r.details ? JSON.stringify(r.details) : '']),
  );
  await logActivity(env.DB, auth.user, 'activity.exported', null, { lignes: rows.length });
  const stamp = new Date().toISOString().slice(0, 10);
  return csvResponse(csv, `historique-admin-${stamp}.csv`);
};
