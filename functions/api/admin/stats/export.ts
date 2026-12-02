/**
 * Exports CSV des statistiques (compatibles Excel) :
 * documents (classement), daily (jour par jour), events (détail, sans aucune donnée d'identification).
 */
import { requireAuth } from '../../_lib/auth';
import { logActivity } from '../../_lib/audit';
import { sourceLabel } from '../../_lib/catalog';
import { csvResponse, parisDateTime, toCsv } from '../../_lib/csv';
import { HttpError, now } from '../../_lib/http';
import { ACTION_LABELS, DEVICE_LABELS } from '../../_lib/stats';
import { clickOverview, dailyStats, documentStats, periodFromUrl, rawEvents, REQUESTED_LABELS } from '../../_lib/statsQuery';
import type { PagesFunction } from '../../_lib/types';

const MAX_EVENTS = 100_000;

export const onRequestGet: PagesFunction = async ({ request, env, data }) => {
  const auth = requireAuth(data, 'reports.export');
  const fetchSite = request.headers.get('Sec-Fetch-Site');
  if (fetchSite && fetchSite !== 'same-origin') throw new HttpError(403, 'bad_origin', 'Origine de la requête refusée.');

  const url = new URL(request.url);
  const period = periodFromUrl(url, now());
  const type = url.searchParams.get('type') ?? 'documents';
  let csv: string;
  let rows: number;

  if (type === 'documents') {
    const docs = await documentStats(env.DB, period);
    rows = docs.length;
    csv = toCsv(
      [
        'Rang',
        'Document',
        'Identifiant',
        'Dossier',
        'Fichier',
        'PDF servis (mesuré)',
        'Visiteurs uniques (par jour)',
        ...Object.values(ACTION_LABELS).map((label) => `${label} (mesuré)`),
        ...Object.values(REQUESTED_LABELS).map((label) => `${label} (demandé)`),
      ],
      docs.map((d, i) => [
        i + 1,
        d.title,
        d.id ?? '',
        d.folder,
        d.file,
        d.count,
        d.visitors,
        d.actions.print,
        d.actions.download,
        d.actions.tab,
        d.actions.embedded,
        d.actions.other,
        d.requested.consult,
        d.requested.open,
        d.requested.print,
        d.requested.download,
      ]),
    );
  } else if (type === 'daily') {
    const days = await dailyStats(env.DB, period);
    rows = days.length;
    csv = toCsv(
      ['Jour', 'PDF servis (mesuré)', 'Visiteurs uniques (PDF)', 'Pages vues'],
      days.map((d) => [d.day, d.count, d.visitors, d.pageViews]),
    );
  } else if (type === 'pages') {
    const pages = (await clickOverview(env.DB, period)).pages;
    rows = pages.length;
    csv = toCsv(['Page', 'Adresse', 'Vues', 'Visiteurs uniques (par jour)'], pages.map((p) => [p.label, p.path, p.count, p.visitors]));
  } else if (type === 'events') {
    const events = await rawEvents(env.DB, period, MAX_EVENTS);
    rows = events.length;
    csv = toCsv(
      ['Date (heure de Paris)', 'Fichier', 'Action déduite', 'Revalidation du cache', 'Appareil', 'Page d’origine', 'Pays'],
      events.map((e) => [
        parisDateTime(e.at),
        e.file,
        ACTION_LABELS[e.action],
        e.revalidated ? 'oui' : 'non',
        DEVICE_LABELS[e.device],
        sourceLabel(e.source),
        e.country ?? '',
      ]),
    );
  } else {
    throw new HttpError(400, 'invalid_input', "Type d'export inconnu.");
  }

  await logActivity(env.DB, auth.user, 'stats.exported', type, { du: period.from, au: period.to, lignes: rows });
  return csvResponse(csv, `statistiques-${type}-${period.from}_${period.to}.csv`);
};
