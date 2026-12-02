/**
 * Publication dans le dépôt GitHub par l'API Git Data : un commit atomique (PDF + catalogue),
 * ajouté au-dessus de la branche sans jamais réécrire l'historique. La CI existante vérifie puis met en ligne.
 */
import { HttpError } from './http';
import type { Env } from './types';

export interface GitHubConfig {
  api: string;
  repo: string;
  branch: string;
  token: string;
}

export const CATALOG_PATH = 'src/data/documents.json';
export const DOCS_ROOT = 'public/docs/';

export function githubConfig(env: Env): GitHubConfig | null {
  if (!env.GITHUB_CONTENT_TOKEN || !env.GITHUB_REPO) return null;
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(env.GITHUB_REPO)) return null;
  return {
    api: (env.GITHUB_API_URL || 'https://api.github.com').replace(/\/$/, ''),
    repo: env.GITHUB_REPO,
    branch: env.GITHUB_BRANCH || 'main',
    token: env.GITHUB_CONTENT_TOKEN,
  };
}

export function requireGithub(env: Env): GitHubConfig {
  const config = githubConfig(env);
  if (!config) throw new HttpError(503, 'github_not_configured', 'Publication non configurée (GITHUB_CONTENT_TOKEN et GITHUB_REPO).');
  return config;
}

class NotFastForward extends Error {}

async function call<T>(
  config: GitHubConfig,
  method: string,
  path: string,
  body?: unknown,
  rawBody?: ReadableStream<Uint8Array>,
): Promise<T> {
  const hasBody = body !== undefined || rawBody !== undefined;
  const response = await fetch(`${config.api}/repos/${config.repo}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'lfp-admin',
      ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
    },
    body: rawBody ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  if (response.status === 422 && path.startsWith('/git/refs/')) throw new NotFastForward();
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('GitHub', method, path, response.status, detail.slice(0, 300));
    if (response.status === 401 || response.status === 403) {
      throw new HttpError(502, 'github_denied', 'GitHub refuse la publication : vérifiez le jeton et ses droits (Contents en écriture).');
    }
    throw new HttpError(502, 'github_error', `GitHub a répondu ${response.status}. Réessayez dans un instant.`);
  }
  return (await response.json()) as T;
}

const B64 = new TextEncoder().encode('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/');

/** Encodage base64 direct en octets (rapide, sans chaîne intermédiaire géante). */
export function toBase64Bytes(bytes: Uint8Array): Uint8Array {
  const out = new Uint8Array(Math.ceil(bytes.length / 3) * 4);
  let o = 0;
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out[o++] = B64[n >> 18];
    out[o++] = B64[(n >> 12) & 63];
    out[o++] = B64[(n >> 6) & 63];
    out[o++] = B64[n & 63];
  }
  const rest = bytes.length - i;
  if (rest > 0) {
    const n = (bytes[i] << 16) | (rest === 2 ? bytes[i + 1] << 8 : 0);
    out[o++] = B64[n >> 18];
    out[o++] = B64[(n >> 12) & 63];
    out[o++] = rest === 2 ? B64[(n >> 6) & 63] : 61;
    out[o++] = 61;
  }
  return out;
}

export function toBase64(bytes: Uint8Array): string {
  return new TextDecoder().decode(toBase64Bytes(bytes));
}

/**
 * Envoie un fichier binaire comme blob Git, en flux : le JSON {"encoding":"base64","content":"…"} est produit morceau
 * par morceau, sans jamais tenir en mémoire la version base64 complète (un PDF de 25 Mo en ferait 33).
 */
export async function createBlob(config: GitHubConfig, bytes: Uint8Array): Promise<string> {
  const encoder = new TextEncoder();
  const STEP = 3 * 0x10000; // multiple de 3 : les morceaux base64 se concatènent sans remplissage intermédiaire
  let offset = 0;
  let stage: 'head' | 'body' | 'done' = 'head';
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (stage === 'head') {
        controller.enqueue(encoder.encode('{"encoding":"base64","content":"'));
        stage = 'body';
        return;
      }
      if (stage === 'body' && offset < bytes.length) {
        controller.enqueue(toBase64Bytes(bytes.subarray(offset, offset + STEP)));
        offset += STEP;
        return;
      }
      controller.enqueue(encoder.encode('"}'));
      stage = 'done';
      controller.close();
    },
  });
  const blob = await call<{ sha: string }>(config, 'POST', '/git/blobs', undefined, stream);
  return blob.sha;
}

function utf8ToBase64(text: string): string {
  return toBase64(new TextEncoder().encode(text));
}

function decodeBase64Utf8(content: string): string {
  const binary = atob(content.replace(/\n/g, ''));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

export interface Head {
  commitSha: string;
  treeSha: string;
}

export async function head(config: GitHubConfig): Promise<Head> {
  const ref = await call<{ object: { sha: string } }>(config, 'GET', `/git/ref/heads/${encodeURIComponent(config.branch)}`);
  const commit = await call<{ tree: { sha: string } }>(config, 'GET', `/git/commits/${ref.object.sha}`);
  return { commitSha: ref.object.sha, treeSha: commit.tree.sha };
}

/** Lit un fichier texte du dépôt à un commit donné. */
export async function readText(config: GitHubConfig, path: string, ref: string): Promise<string> {
  const file = await call<{ content: string; encoding: string }>(
    config,
    'GET',
    `/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${ref}`,
  );
  return decodeBase64Utf8(file.content);
}

/**
 * Modification d'un fichier : sha d'un blob déjà envoyé (createBlob), texte à écrire, ou null pour supprimer le fichier.
 */
export type Change = { path: string; sha: string | null } | { path: string; text: string };

/**
 * Crée un commit avec les changements produits par build() à partir de l'état actuel de la branche.
 * Si quelqu'un a publié entre-temps (branche déplacée), on relit et on recommence (2 essais).
 */
export async function publish(
  config: GitHubConfig,
  message: string,
  build: (current: { catalogText: string; head: Head }) => Promise<Change[]> | Change[],
): Promise<string> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const current = await head(config);
    const catalogText = await readText(config, CATALOG_PATH, current.commitSha);
    const changes = await build({ catalogText, head: current });

    const tree = [];
    for (const change of changes) {
      if ('text' in change) {
        const blob = await call<{ sha: string }>(config, 'POST', '/git/blobs', { content: utf8ToBase64(change.text), encoding: 'base64' });
        tree.push({ path: change.path, mode: '100644', type: 'blob', sha: blob.sha });
      } else {
        tree.push({ path: change.path, mode: '100644', type: 'blob', sha: change.sha });
      }
    }
    const newTree = await call<{ sha: string }>(config, 'POST', '/git/trees', { base_tree: current.treeSha, tree });
    const commit = await call<{ sha: string }>(config, 'POST', '/git/commits', {
      message,
      tree: newTree.sha,
      parents: [current.commitSha],
    });
    try {
      await call(config, 'PATCH', `/git/refs/heads/${encodeURIComponent(config.branch)}`, { sha: commit.sha, force: false });
      return commit.sha;
    } catch (error) {
      if (!(error instanceof NotFastForward)) throw error;
    }
  }
  throw new HttpError(409, 'github_busy', 'Une autre publication vient d’avoir lieu. Réessayez.');
}

export function catalogChange(text: string): Change {
  return { path: CATALOG_PATH, text };
}

/** superseded : la CI de ce commit a été annulée au profit d'une publication plus récente (qui contient aussi ce changement). */
export type DeployStatus = 'pending' | 'success' | 'failure' | 'superseded' | 'unknown';

/** État de la CI (vérification + mise en ligne) pour un commit. */
export async function deployStatus(config: GitHubConfig, sha: string): Promise<DeployStatus> {
  try {
    const runs = await call<{ workflow_runs: { status: string; conclusion: string | null }[] }>(
      config,
      'GET',
      `/actions/runs?head_sha=${sha}&per_page=10`,
    );
    if (runs.workflow_runs.length === 0) return 'pending';
    if (runs.workflow_runs.some((r) => r.status !== 'completed')) return 'pending';
    if (runs.workflow_runs.some((r) => r.conclusion === 'cancelled')) return 'superseded';
    return runs.workflow_runs.every((r) => r.conclusion === 'success') ? 'success' : 'failure';
  } catch {
    return 'unknown';
  }
}

export function commitUrl(config: GitHubConfig, sha: string): string {
  return config.api === 'https://api.github.com' ? `https://github.com/${config.repo}/commit/${sha}` : '';
}

export function liveCatalog(config: GitHubConfig): Promise<{ text: string; sha: string }> {
  return head(config).then(async (current) => ({ text: await readText(config, CATALOG_PATH, current.commitSha), sha: current.commitSha }));
}
