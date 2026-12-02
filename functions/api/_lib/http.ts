/** Réponses JSON et erreurs de l'API d'administration. */

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export function json(body: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(body), { ...init, headers });
}

export function errorResponse(error: HttpError): Response {
  return json({ error: error.code, message: error.message, ...error.extra }, { status: error.status });
}

const MAX_BODY_BYTES = 64 * 1024;

/** Lit un corps JSON (objet) en refusant les corps trop gros ou d'un autre type. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  if (!(request.headers.get('Content-Type') ?? '').toLowerCase().startsWith('application/json')) {
    throw new HttpError(415, 'unsupported_media_type', 'Le corps de la requête doit être au format JSON.');
  }
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new HttpError(413, 'payload_too_large', 'Requête trop volumineuse.');
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new HttpError(400, 'invalid_json', 'JSON invalide.');
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'invalid_json', 'Un objet JSON est attendu.');
  }
  return body as Record<string, unknown>;
}

export function str(body: Record<string, unknown>, key: string, { max = 200, optional = false } = {}): string {
  const value = body[key];
  if (value === undefined || value === null || value === '') {
    if (optional) return '';
    throw new HttpError(400, 'invalid_input', `Champ « ${key} » manquant.`);
  }
  if (typeof value !== 'string' || value.length > max) {
    throw new HttpError(400, 'invalid_input', `Champ « ${key} » invalide.`);
  }
  return value;
}

export function methodNotAllowed(allowed: string[]): Response {
  return json({ error: 'method_not_allowed', message: 'Méthode non autorisée.' }, { status: 405, headers: { Allow: allowed.join(', ') } });
}

export function now(): number {
  return Date.now();
}
