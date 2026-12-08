import { describe, expect, it } from 'vitest';
import { randomToken, timingSafeEqualString } from '../../functions/api/_lib/crypto';
import { toCsv } from '../../functions/api/_lib/csv';
import { hashPassword, passwordPolicyError, verifyPassword } from '../../functions/api/_lib/password';
import { readSessionToken, stageOf } from '../../functions/api/_lib/session';
import { base32Decode, base32Encode, hotp, verifyTotp } from '../../functions/api/_lib/totp';
import { permissionsOf } from '../../functions/api/_lib/auth';
import type { UserRow } from '../../functions/api/_lib/types';

const PEPPER = 'p'.repeat(40);
// Secret de la RFC 6238 (« 12345678901234567890 » en ASCII).
const RFC_SECRET = base32Encode(new TextEncoder().encode('12345678901234567890'));

function user(overrides: Partial<UserRow> = {}): UserRow {
  return {
    id: 1,
    login: 'marie',
    display_name: 'Marie',
    role: 'lecteur',
    active: 1,
    password_hash: '',
    must_change_password: 0,
    totp_secret: null,
    totp_pending_secret: null,
    totp_last_counter: 0,
    created_at: 0,
    updated_at: 0,
    last_login_at: null,
    ...overrides,
  };
}

describe('mots de passe', () => {
  it('hache puis vérifie, avec un sel différent à chaque fois', async () => {
    const a = await hashPassword('Correct-Horse-42!', PEPPER);
    const b = await hashPassword('Correct-Horse-42!', PEPPER);
    expect(a).not.toBe(b);
    expect(a.startsWith('pbkdf2-sha256$100000$')).toBe(true);
    expect(await verifyPassword('Correct-Horse-42!', a, PEPPER)).toBe(true);
    expect(await verifyPassword('correct-horse-42!', a, PEPPER)).toBe(false);
  });

  it('dépend du poivre : la base seule ne suffit pas', async () => {
    const hash = await hashPassword('Correct-Horse-42!', PEPPER);
    expect(await verifyPassword('Correct-Horse-42!', hash, 'q'.repeat(40))).toBe(false);
  });

  it('refuse de fonctionner sans poivre suffisant', async () => {
    await expect(hashPassword('Correct-Horse-42!', undefined)).rejects.toThrow('PASSWORD_PEPPER');
    await expect(hashPassword('Correct-Horse-42!', 'court')).rejects.toThrow('PASSWORD_PEPPER');
  });

  it('rejette une empreinte malformée ou au nombre d’itérations abusif', async () => {
    expect(await verifyPassword('x', 'md5$abc', PEPPER)).toBe(false);
    expect(await verifyPassword('x', 'pbkdf2-sha256$999999999$AAAA$AAAA', PEPPER)).toBe(false);
  });

  it('applique la règle CNIL', () => {
    expect(passwordPolicyError('Abcdef1!xyz')).not.toBeNull(); // 11 caractères
    expect(passwordPolicyError('Abcdef1!xyzw')).toBeNull(); // 12 complexes
    expect(passwordPolicyError('abcdefghijkl')).not.toBeNull(); // 12 simples
    expect(passwordPolicyError('abcdefghijklmn')).toBeNull(); // 14 simples
    expect(passwordPolicyError('marie-marie-marie', 'marie')).not.toBeNull();
    expect(passwordPolicyError('a'.repeat(129))).not.toBeNull();
  });
});

describe('TOTP (RFC 6238)', () => {
  it('encode et décode le base32', () => {
    expect(RFC_SECRET).toBe('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    expect(new TextDecoder().decode(base32Decode(RFC_SECRET))).toBe('12345678901234567890');
  });

  it('produit les codes de référence', async () => {
    expect(await hotp(RFC_SECRET, Math.floor(59 / 30))).toBe('287082');
    expect(await hotp(RFC_SECRET, Math.floor(1111111109 / 30))).toBe('081804');
    expect(await hotp(RFC_SECRET, Math.floor(20000000000 / 30))).toBe('353130');
  });

  it('accepte ±1 pas et refuse le rejeu', async () => {
    const time = 1111111109 * 1000;
    const counter = Math.floor(1111111109 / 30);
    expect(await verifyTotp(RFC_SECRET, '081804', time, 0)).toBe(counter);
    expect(await verifyTotp(RFC_SECRET, '081804', time + 30_000, 0)).toBe(counter);
    expect(await verifyTotp(RFC_SECRET, '081804', time + 90_000, 0)).toBeNull();
    expect(await verifyTotp(RFC_SECRET, '081804', time, counter)).toBeNull();
    expect(await verifyTotp(RFC_SECRET, '12345', time, 0)).toBeNull();
  });
});

describe('sessions et rôles', () => {
  it('impose la 2FA aux administrateurs et le changement de mot de passe provisoire', () => {
    expect(stageOf(user(), false)).toBe('full');
    expect(stageOf(user({ role: 'admin' }), false)).toBe('enroll');
    expect(stageOf(user({ role: 'admin', totp_secret: 'X' }), false)).toBe('mfa');
    expect(stageOf(user({ role: 'admin', totp_secret: 'X' }), true)).toBe('full');
    expect(stageOf(user({ must_change_password: 1, totp_secret: 'X' }), false)).toBe('mfa');
    expect(stageOf(user({ must_change_password: 1, totp_secret: 'X' }), true)).toBe('password');
  });

  it('lit uniquement un jeton de session bien formé', () => {
    const token = 'A'.repeat(43);
    const request = (cookie: string) => new Request('https://exemple.fr/', { headers: { Cookie: cookie } });
    expect(readSessionToken(request(`autre=1; __Secure-lfp_admin=${token}`))).toBe(token);
    expect(readSessionToken(request('__Secure-lfp_admin=court'))).toBeNull();
    expect(readSessionToken(request(`__Secure-lfp_admin=${token}'--`))).toBeNull();
  });

  it('limite les permissions par rôle', () => {
    expect(permissionsOf('lecteur')).not.toContain('users.manage');
    expect(permissionsOf('editeur')).toContain('documents.manage');
    expect(permissionsOf('editeur')).not.toContain('activity.read');
    expect(permissionsOf('admin')).toContain('settings.manage');
  });
});

describe('utilitaires', () => {
  it('compare en temps constant', () => {
    expect(timingSafeEqualString('abc', 'abc')).toBe(true);
    expect(timingSafeEqualString('abc', 'abd')).toBe(false);
    expect(timingSafeEqualString('abc', 'abcd')).toBe(false);
  });

  it('génère des jetons de la bonne longueur', () => {
    expect(randomToken(16)).toHaveLength(16);
    expect(randomToken(16)).not.toBe(randomToken(16));
  });

  it('produit un CSV compatible Excel et neutralise les formules', () => {
    const csv = toCsv(['a', 'b'], [['=SOMME(A1)', 'x;y'], ['"cité"', null]]);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain("'=SOMME(A1);\"x;y\"");
    expect(csv).toContain('"""cité""";');
    expect(csv.endsWith('\r\n')).toBe(true);
  });
});

describe('script de secours', () => {
  it('produit une empreinte acceptée par le serveur', async () => {
    // @ts-expect-error script JavaScript sans déclaration de types
    const { hashPassword: scriptHash } = await import('../scripts/reset-password.mjs');
    const hash: string = await scriptHash('Mot-de-passe-2026!', PEPPER);
    expect(await verifyPassword('Mot-de-passe-2026!', hash, PEPPER)).toBe(true);
  });
});
