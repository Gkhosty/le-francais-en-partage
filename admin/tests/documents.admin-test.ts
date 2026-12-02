import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCatalog, serializeDocument, updateCatalogText } from '../../functions/api/_lib/catalogText';
import { createBlob, toBase64 } from '../../functions/api/_lib/github';
import { HttpError } from '../../functions/api/_lib/http';
import { safeFileName, validatePdf, validFolder } from '../../functions/api/_lib/pdf';

const catalogText = readFileSync(path.resolve(import.meta.dirname, '../../src/data/documents.json'), 'utf8');
const bytes = (text: string) => new TextEncoder().encode(text);
const pdf = (body = '1 0 obj << /Type /Catalog >> endobj') => bytes(`%PDF-1.7\n${body}\ntrailer\n%%EOF\n`);
const code = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    return error instanceof HttpError ? error.code : 'other';
  }
  return null;
};

describe('catalogue src/data/documents.json', () => {
  it('re-sérialise chacun des 69 documents à l’identique (format du fichier conservé)', () => {
    const lines = catalogText.split('\n').filter((line) => line.trim().startsWith('{'));
    expect(lines).toHaveLength(69);
    for (const line of lines) {
      const doc = JSON.parse(line.trim().replace(/,$/, ''));
      expect(`  ${serializeDocument(doc)}`).toBe(line.replace(/,$/, ''));
    }
  });

  it('ne modifie que la ligne du document visé', () => {
    const updated = updateCatalogText(catalogText, 'alpha-1', (doc) => ({ ...doc, file: '21-alpha/Cahier_1.pdf' }));
    const before = catalogText.split('\n');
    const after = updated.split('\n');
    expect(after).toHaveLength(before.length);
    const changed = after.map((line, i) => (line === before[i] ? null : i)).filter((i) => i !== null);
    expect(changed).toHaveLength(1);
    expect(parseCatalog(updated).find((d) => d.id === 'alpha-1')?.file).toBe('21-alpha/Cahier_1.pdf');
    expect(updated.endsWith('\n')).toBe(catalogText.endsWith('\n'));
  });

  it('refuse un document inconnu', () => {
    expect(code(() => updateCatalogText(catalogText, 'inconnu', (d) => d))).toBe('not_found');
  });
});

describe('validation des PDF', () => {
  it('accepte un PDF simple', () => {
    expect(code(() => validatePdf(pdf()))).toBeNull();
  });

  it('refuse un fichier vide, un non-PDF, un PDF tronqué', () => {
    expect(code(() => validatePdf(new Uint8Array()))).toBe('invalid_pdf');
    expect(code(() => validatePdf(bytes('<html>%PDF-1.7 %%EOF')))).toBe('invalid_pdf');
    expect(code(() => validatePdf(bytes('%PDF-1.7\n1 0 obj')))).toBe('invalid_pdf');
  });

  it('refuse le contenu actif', () => {
    for (const marker of ['/JavaScript (x)', '/JS (app.alert(1))', '/JS<4142>', '/Launch << /F (cmd) >>', '/EmbeddedFile', '/RichMedia']) {
      expect(code(() => validatePdf(pdf(`<< /OpenAction << /S ${marker} >> >>`)))).toBe('pdf_active_content');
    }
  });

  it('refuse plus de 25 Mo', () => {
    const big = new Uint8Array(25 * 1024 * 1024 + 1);
    big.set(bytes('%PDF-'), 0);
    expect(code(() => validatePdf(big))).toBe('pdf_too_large');
  });
});

describe('noms de fichiers et de dossiers', () => {
  it('produit un nom sûr, compatible avec les tests du site public', () => {
    expect(safeFileName('Cahier n°1 — Élève (version finale).PDF')).toBe('Cahier_n_1_Eleve_version_finale.pdf');
    expect(safeFileName('../../etc/passwd.pdf')).toBe('etc_passwd.pdf');
    expect(safeFileName('Cahier 1 - élève.pdf')).toBe('Cahier_1_eleve.pdf');
    expect(safeFileName('Livret_FLE_A1.1_n1.pdf')).toBe('Livret_FLE_A1.1_n1.pdf');
    expect(safeFileName('notice.pdf')).toMatch(/^[A-Za-z0-9._-]+\.pdf$/);
    expect(code(() => safeFileName('###.pdf'))).toBe('invalid_input');
  });

  it('valide le nom de dossier', () => {
    expect(validFolder('21-alphabetisation')).toBe('21-alphabetisation');
    for (const bad of ['alpha', '21_alpha', '21-Alpha', '../21-alpha', '21-alpha/x', '21-']) {
      expect(code(() => validFolder(bad))).toBe('invalid_input');
    }
  });
});

describe('envoi des blobs', () => {
  it('produit en flux exactement le même base64 qu’un encodage en une fois', async () => {
    const data = new Uint8Array(500_000).map((_, i) => (i * 7919) % 256);
    let sent = '';
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async (_url: string, init: RequestInit) => {
      sent = await new Response(init.body).text();
      return new Response(JSON.stringify({ sha: 'abc' }), { status: 201 });
    }) as typeof fetch;
    try {
      const sha = await createBlob({ api: 'http://x', repo: 'o/r', branch: 'main', token: 't' }, data);
      expect(sha).toBe('abc');
    } finally {
      globalThis.fetch = realFetch;
    }
    expect(JSON.parse(sent)).toEqual({ encoding: 'base64', content: toBase64(data) });
    expect(Buffer.from(JSON.parse(sent).content, 'base64').equals(Buffer.from(data))).toBe(true);
  });
});
