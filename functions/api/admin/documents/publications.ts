/** Suivi de la mise en ligne des publications récentes (interrogé périodiquement par l'interface). */
import { requireAuth } from '../../_lib/auth';
import { publicationView, recentPublications } from '../../_lib/documents';
import { commitUrl, githubConfig } from '../../_lib/github';
import { json } from '../../_lib/http';
import type { PagesFunction } from '../../_lib/types';

export const onRequestGet: PagesFunction = async ({ env, data }) => {
  requireAuth(data, 'documents.manage');
  const config = githubConfig(env);
  const publications = await recentPublications(env.DB, config);
  return json({ publications: publications.map((p) => publicationView(p, config ? commitUrl(config, p.commit_sha) : '')) });
};
