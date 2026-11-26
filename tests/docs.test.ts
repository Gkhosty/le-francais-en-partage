import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { documents, pdfUrl } from '../src/data/catalog';

const docsDir = path.resolve(import.meta.dirname, '../public/docs');
// Limite de Cloudflare Pages par fichier
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const withFile = documents.filter((doc) => doc.file !== null);

describe('PDF du catalogue (public/docs/)', () => {
  it('contient au moins un document', () => {
    expect(withFile.length).toBeGreaterThan(0);
  });

  it.each(withFile.map((doc) => [doc.id, doc.file!]))('%s : %s existe, est un PDF et respecte les limites', (_id, file) => {
    expect(file).toMatch(/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+\.pdf$/);
    const full = path.join(docsDir, file);
    const { size } = statSync(full);
    expect(size).toBeLessThanOrEqual(MAX_FILE_BYTES);
    expect(readFileSync(full).subarray(0, 5).toString('latin1')).toBe('%PDF-');
  });

  it('donne une adresse statique sous /docs/', () => {
    const doc = withFile[0];
    expect(pdfUrl(doc)).toBe(`/docs/${doc.file}`);
  });
});
