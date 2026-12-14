import { describe, expect, it } from 'vitest';
import { isAvailableDocId, isTrackedPath, sourceLabel } from '../../functions/api/_lib/catalog';
import { catalogFile, classifyAction, classifyDevice, isBot, isCountable, parisDay } from '../../functions/api/_lib/stats';
import { periodFromUrl } from '../../functions/api/_lib/statsQuery';

const PDF = 'https://site.fr/docs/03-illettrisme/Illettrisme_Cahier_1_Trimestre_1_bleu.pdf';
const req = (headers: Record<string, string>, method = 'GET') => new Request(PDF, { method, headers });

describe('mesure des PDF', () => {
  it('déduit le type d’action du navigateur', () => {
    expect(classifyAction(req({ 'Sec-Fetch-Dest': 'iframe' }))).toBe('print');
    expect(classifyAction(req({ 'Sec-Fetch-Dest': 'empty', 'Sec-Fetch-Mode': 'navigate' }))).toBe('download');
    expect(classifyAction(req({ 'Sec-Fetch-Dest': 'empty', 'Sec-Fetch-Mode': 'cors' }))).toBe('other');
    expect(classifyAction(req({ 'Sec-Fetch-Dest': 'document' }))).toBe('tab');
    expect(classifyAction(req({ 'Sec-Fetch-Dest': 'object' }))).toBe('embedded');
    expect(classifyAction(req({}))).toBe('other');
  });

  it('compte une consultation par requête initiale, y compris les revalidations', () => {
    expect(isCountable(req({}), 200)).toBe(true);
    expect(isCountable(req({}), 304)).toBe(true);
    expect(isCountable(req({ Range: 'bytes=0-65535' }), 206)).toBe(true);
    expect(isCountable(req({ Range: 'bytes=65536-131071' }), 206)).toBe(false);
    expect(isCountable(req({}, 'HEAD'), 200)).toBe(false);
    expect(isCountable(req({}), 404)).toBe(false);
  });

  it('ne retient que les PDF du catalogue', () => {
    expect(catalogFile(new URL(PDF))).toBe('03-illettrisme/Illettrisme_Cahier_1_Trimestre_1_bleu.pdf');
    expect(catalogFile(new URL('https://site.fr/docs/inconnu.pdf'))).toBeNull();
    expect(catalogFile(new URL('https://site.fr/docs/%E0%A4%A.pdf'))).toBeNull();
  });

  it('classe appareils et robots', () => {
    expect(classifyDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile/15E148')).toBe('mobile');
    expect(classifyDevice('Mozilla/5.0 (Linux; Android 14; SM-X200) Safari/537.36')).toBe('tablet');
    expect(classifyDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari/537.36')).toBe('mobile');
    expect(classifyDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131')).toBe('desktop');
    expect(isBot('Mozilla/5.0 (compatible; Googlebot/2.1)')).toBe(true);
    expect(isBot('curl/8.5.0')).toBe(true);
    expect(isBot('')).toBe(true);
    expect(isBot('Mozilla/5.0 (Windows NT 10.0) Chrome/131 Safari/537.36')).toBe(false);
  });

  it('date les événements en heure de Paris', () => {
    expect(parisDay(Date.parse('2026-06-30T22:30:00Z'))).toBe('2026-07-01');
    expect(parisDay(Date.parse('2026-12-31T22:59:00Z'))).toBe('2026-12-31');
  });
});

describe('signaux du site public', () => {
  it('n’accepte que des documents et des pages connus', () => {
    expect(isAvailableDocId('illettrisme-1')).toBe(true);
    expect(isAvailableDocId('alpha-1')).toBe(false); // PDF non fourni : pas de bouton
    expect(isTrackedPath('/illettrisme')).toBe(true);
    expect(isTrackedPath('/documents/alpha-1')).toBe(true);
    expect(isTrackedPath('/autour-de-la-table/emploi')).toBe(true);
    expect(isTrackedPath('/documents/benevole-guide')).toBe(true);
    expect(isTrackedPath('/documents/inconnu')).toBe(false);
    expect(isTrackedPath('/<script>')).toBe(false);
  });

  it('nomme les pages d’origine', () => {
    expect(sourceLabel('/illettrisme')).toBe('p. 6 · Illettrisme');
    expect(sourceLabel(null)).toBe('Accès direct ou autre site');
    expect(sourceLabel('/documents/illettrisme-1')).toContain('Fiche · Mon année pour lire et écrire');
  });
});

describe('périodes', () => {
  const now = Date.parse('2026-12-02T10:00:00Z');
  it('30 derniers jours par défaut', () => {
    expect(periodFromUrl(new URL('https://a/x'), now)).toEqual({ from: '2026-11-03', to: '2026-12-02' });
  });
  it('refuse les périodes invalides', () => {
    expect(() => periodFromUrl(new URL('https://a/x?from=2026-12-02&to=2026-01-01'), now)).toThrow();
    expect(() => periodFromUrl(new URL('https://a/x?from=hier'), now)).toThrow();
    expect(() => periodFromUrl(new URL('https://a/x?from=2020-01-01&to=2026-01-01'), now)).toThrow();
  });
});
