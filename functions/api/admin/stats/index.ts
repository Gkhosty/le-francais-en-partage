/** Statistiques de consultation des PDF sur une période (tous rôles disposant de stats.read). */
import { requireAuth } from '../../_lib/auth';
import { json, now } from '../../_lib/http';
import { overview, periodFromUrl } from '../../_lib/statsQuery';
import type { PagesFunction } from '../../_lib/types';

export const onRequestGet: PagesFunction = async ({ request, env, data }) => {
  requireAuth(data, 'stats.read');
  return json(await overview(env.DB, periodFromUrl(new URL(request.url), now())));
};
