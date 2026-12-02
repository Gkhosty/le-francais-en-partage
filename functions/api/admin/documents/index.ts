/** Catalogue des PDF du livret : état publié dans le dépôt, état en ligne, publications récentes. */
import { requireAuth } from '../../_lib/auth';
import { parseCatalog, type CatalogDocument } from '../../_lib/catalogText';
import { deployedCatalog, publicationView, recentPublications } from '../../_lib/documents';
import { commitUrl, githubConfig, liveCatalog } from '../../_lib/github';
import { json } from '../../_lib/http';
import { MAX_PDF_BYTES } from '../../_lib/pdf';
import type { PagesFunction } from '../../_lib/types';

function sameEntry(a: CatalogDocument | undefined, b: CatalogDocument): boolean {
  return a !== undefined && a.file === b.file && a.pages === b.pages;
}

export const onRequestGet: PagesFunction = async ({ env, data }) => {
  requireAuth(data, 'documents.manage');
  const config = githubConfig(env);

  // Sans publication configurée, on montre le catalogue de la version en ligne (lecture seule).
  let catalog = deployedCatalog;
  let head: string | null = null;
  if (config) {
    const live = await liveCatalog(config);
    catalog = parseCatalog(live.text);
    head = live.sha;
  }
  const deployed = new Map(deployedCatalog.map((doc) => [doc.id, doc]));
  const publications = await recentPublications(env.DB, config);

  return json({
    publishing: config ? { repo: config.repo, branch: config.branch, head } : null,
    maxBytes: MAX_PDF_BYTES,
    documents: catalog.map((doc) => ({
      id: doc.id,
      title: doc.title,
      pages: doc.pages,
      file: doc.file,
      // false : modifié dans le dépôt, pas encore en ligne (la CI vérifie puis déploie).
      online: sameEntry(deployed.get(doc.id), doc),
    })),
    publications: publications.map((p) => publicationView(p, config ? commitUrl(config, p.commit_sha) : '')),
  });
};
