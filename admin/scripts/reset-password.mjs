#!/usr/bin/env node
/**
 * Secours : réinitialise le mot de passe d'un compte (ex. : le seul administrateur est bloqué).
 * Affiche la commande SQL à exécuter avec wrangler. Le compte devra changer ce mot de passe à la connexion,
 * et sa double authentification est réinitialisée (il la reconfigurera).
 *
 * Usage : PASSWORD_PEPPER=<même valeur que dans Cloudflare> node admin/scripts/reset-password.mjs <identifiant>
 */
import { webcrypto as crypto } from 'node:crypto';

const ITERATIONS = 100_000;
const enc = new TextEncoder();
const b64url = (bytes) => Buffer.from(bytes).toString('base64url');

export async function hashPassword(password, pepper) {
  const hmacKey = await crypto.subtle.importKey('raw', enc.encode(pepper), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const peppered = new Uint8Array(await crypto.subtle.sign('HMAC', hmacKey, enc.encode(password)));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', peppered, 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256);
  return ['pbkdf2-sha256', String(ITERATIONS), b64url(salt), b64url(new Uint8Array(bits))].join('$');
}

function temporaryPassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const out = [];
  while (out.length < 16) {
    for (const byte of crypto.getRandomValues(new Uint8Array(32))) {
      if (byte < 256 - (256 % alphabet.length) && out.length < 16) out.push(alphabet[byte % alphabet.length]);
    }
  }
  return out.join('');
}

async function main() {
  const login = (process.argv[2] ?? '').trim().toLowerCase();
  const pepper = process.env.PASSWORD_PEPPER ?? '';
  if (!/^[a-z0-9][a-z0-9._@-]{2,63}$/.test(login) || pepper.length < 32) {
    console.error('Usage : PASSWORD_PEPPER=<valeur> node admin/scripts/reset-password.mjs <identifiant>');
    process.exit(1);
  }
  const password = temporaryPassword();
  const hash = await hashPassword(password, pepper);
  const sql =
    `UPDATE users SET password_hash = '${hash}', must_change_password = 1, active = 1, totp_secret = NULL, totp_pending_secret = NULL, ` +
    `totp_last_counter = 0 WHERE login = '${login}'; DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE login = '${login}'); ` +
    `DELETE FROM recovery_codes WHERE user_id = (SELECT id FROM users WHERE login = '${login}'); DELETE FROM login_attempts WHERE key = 'login:${login}';`;
  console.log(`Mot de passe provisoire : ${password}\n`);
  console.log('Commande à exécuter :\n');
  console.log(`npx wrangler@4 d1 execute <nom-de-la-base> --remote --command "${sql}"`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
