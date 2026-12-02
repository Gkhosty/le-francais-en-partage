/** Historique des activités, filtrable par période, type d'action et compte (rôle admin). */
import { countActivity, filtersFromUrl, listActivity, presentActivity } from '../../_lib/activity';
import { requireAuth } from '../../_lib/auth';
import { ACTIVITY_LABELS } from '../../_lib/audit';
import { json } from '../../_lib/http';
import type { PagesFunction } from '../../_lib/types';

const PAGE_SIZE = 50;

export const onRequestGet: PagesFunction = async ({ request, env, data }) => {
  requireAuth(data, 'activity.read');
  const url = new URL(request.url);
  const filters = filtersFromUrl(url);
  const page = Math.max(1, Math.min(Number(url.searchParams.get('page')) || 1, 10_000));

  const [total, rows] = await Promise.all([
    countActivity(env.DB, filters),
    listActivity(env.DB, filters, PAGE_SIZE, (page - 1) * PAGE_SIZE),
  ]);
  return json({
    items: rows.map(presentActivity),
    total,
    page,
    pageSize: PAGE_SIZE,
    actions: Object.entries(ACTIVITY_LABELS).map(([value, label]) => ({ value, label })),
  });
};
