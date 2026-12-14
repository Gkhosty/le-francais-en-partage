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

describe('Pages bénévoles et formateurs (hors livret)', async () => {
  const { extraPages } = await import('../src/data/extraPages');
  const { bookletPages } = await import('../src/data/booklet');
  const { atelierPages, autourDeLaTablePage, formateurPage, atelierCards, trainerCards } = await import('../src/data/volunteers');
  const { pageOfDocument } = await import('../src/data/documentPages');
  const pages = [formateurPage, autourDeLaTablePage, ...atelierPages];

  it('a une adresse unique par page, distincte de celles du livret', () => {
    const paths = [...bookletPages, ...extraPages].map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(pages.map((p) => p.path).sort()).toEqual(extraPages.map((p) => p.path).sort());
  });

  it('présente les 20 PDF, chacun disponible et rattaché à sa page', () => {
    const ids = pages.flatMap((p) => p.items.map((i: { doc: string }) => ({ id: i.doc, path: p.path })));
    expect(ids).toHaveLength(20);
    for (const { id, path: home } of ids) {
      const doc = documents.find((d) => d.id === id);
      expect(doc?.file, id).toBeTruthy();
      expect(pageOfDocument(id)?.path).toBe(home);
    }
  });

  it('illustre chaque lien par un document du catalogue', () => {
    for (const card of [...atelierCards, ...trainerCards]) {
      expect(documents.some((d) => d.id === card.cover)).toBe(true);
      expect(extraPages.some((p) => p.path === card.to)).toBe(true);
    }
  });
});
