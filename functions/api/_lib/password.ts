/**
 * Hachage des mots de passe : PBKDF2-SHA256 (WebCrypto), sel unique par compte et « poivre » secret.
 * Format stocké : pbkdf2-sha256$<itérations>$<sel base64url>$<empreinte base64url>
 */
import { fromBase64Url, hmacSha256, randomBytes, timingSafeEqual, toBase64Url } from './crypto';
import { HttpError } from './http';

/** Maximum accepté par l'implémentation WebCrypto de Cloudflare Workers. */
export const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BITS = 256;

function requirePepper(pepper: string | undefined): string {
  if (!pepper || pepper.length < 32) {
    throw new HttpError(500, 'server_misconfigured', 'Configuration serveur incomplète (PASSWORD_PEPPER).');
  }
  return pepper;
}

async function derive(password: string, salt: Uint8Array, iterations: number, pepper: string): Promise<Uint8Array> {
  // Le poivre est appliqué par HMAC : une fuite de la base seule ne permet pas d'attaquer les mots de passe.
  const peppered = await hmacSha256(pepper, password);
  const key = await crypto.subtle.importKey('raw', peppered, 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, HASH_BITS);
  return new Uint8Array(bits);
}

export async function hashPassword(password: string, pepper: string | undefined): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const hash = await derive(password, salt, PBKDF2_ITERATIONS, requirePepper(pepper));
  return ['pbkdf2-sha256', String(PBKDF2_ITERATIONS), toBase64Url(salt), toBase64Url(hash)].join('$');
}

export async function verifyPassword(password: string, stored: string, pepper: string | undefined): Promise<boolean> {
  const secret = requirePepper(pepper);
  const [scheme, iterations, salt, hash] = stored.split('$');
  const rounds = Number(iterations);
  if (scheme !== 'pbkdf2-sha256' || !Number.isInteger(rounds) || rounds < 1 || rounds > PBKDF2_ITERATIONS || !salt || !hash) {
    return false;
  }
  const derived = await derive(password, fromBase64Url(salt), rounds, secret);
  return timingSafeEqual(derived, fromBase64Url(hash));
}

/** Empreinte factice : vérifiée quand l'identifiant n'existe pas, pour que la durée de réponse ne le trahisse pas. */
export const DUMMY_HASH = ['pbkdf2-sha256', String(PBKDF2_ITERATIONS), 'AAAAAAAAAAAAAAAAAAAAAA', 'A'.repeat(43)].join('$');

/**
 * Recommandation CNIL (délibération 2022-100) : 12 caractères avec majuscule, minuscule, chiffre et caractère
 * spécial, ou 14 caractères minimum sans autre contrainte. Plafond de 128 caractères.
 */
export function passwordPolicyError(password: string, login = ''): string | null {
  if (password.length > 128) return 'Le mot de passe ne doit pas dépasser 128 caractères.';
  if (login && password.toLowerCase().includes(login.toLowerCase())) return "Le mot de passe ne doit pas contenir l'identifiant.";
  if (password.length >= 14) return null;
  const complex = /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
  if (password.length >= 12 && complex) return null;
  return 'Le mot de passe doit faire au moins 14 caractères, ou au moins 12 avec une majuscule, une minuscule, un chiffre et un caractère spécial.';
}
