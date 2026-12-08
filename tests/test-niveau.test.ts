import { describe, expect, it } from 'vitest';
import { AUDIO_SCRIPTS, ORAL_ITEMS, ORIENTATIONS, READING_ITEMS, READING_TEXT } from '../src/test/content';
import { rankFromTotal, recommendedRank, scoreWriting } from '../src/test/scoring';
import { bookletPages } from '../src/data/booklet';

describe('Barème du pré-diagnostic (pages 4 et 6)', () => {
  it.each([
    [0, 0], [2, 0], [3, 1], [4, 1], [5, 2], [6, 2], [7, 3], [9, 3], [10, 4], [11, 4], [12, 5],
  ])('%i points → rang %i', (total, rank) => {
    expect(rankFromTotal(total)).toBe(rank);
  });
});

describe('Correction de la phrase écrite, avec les exemples du PDF (page 5)', () => {
  it('ALPHA : traces, lettres sans rapport', () => {
    expect(scoreWriting('H… / // //').total).toBe(0);
    expect(scoreWriting('').total).toBe(0);
  });

  it('A1.1 : écriture phonétique', () => {
    expect(scoreWriting('je mapel asn je vi na nater')).toEqual({ graphie: 0, phrase: 1, orthographe: 0, total: 1 });
  });

  it('A1 : mots identifiables mais pas corrects', () => {
    expect(scoreWriting('Je mapel hacene et je vie a nantere')).toEqual({ graphie: 1, phrase: 2, orthographe: 1, total: 4 });
  });

  it('A2 : phrase correcte', () => {
    expect(scoreWriting("Je m'appelle Hacène et je vis à Nanterre depuis un an.").total).toBe(6);
  });

  it('B1 : texte court organisé, apostrophe typographique', () => {
    expect(scoreWriting('Je m’appelle Hacène, je vis à Nanterre depuis un an. Je suis ici pour chercher une formation.').total).toBe(6);
  });

  it('phrase modèle complète avec des fautes', () => {
    const s = scoreWriting('je mapelle Awa je vi a paris je sui isi pour travaille');
    expect(s.graphie).toBe(1);
    expect(s.phrase).toBe(2);
  });
});

describe('Orientation', () => {
  it('écrit ALPHA : alphabétisation et illettrisme', () => {
    expect(recommendedRank(4, 0)).toBe(0);
  });
  it('oral « ne communique pas » mais écrit A1 : FLE A1.1', () => {
    expect(recommendedRank(0, 2)).toBe(1);
  });
  it('le plus bas des deux niveaux', () => {
    expect(recommendedRank(4, 2)).toBe(2);
    expect(recommendedRank(5, 5)).toBe(5);
  });
  it('chaque cahier conseillé correspond à une page du site', () => {
    const pages = new Set(bookletPages.map((p) => p.n));
    Object.values(ORIENTATIONS)
      .flat()
      .forEach((o) => expect(pages.has(o.n)).toBe(true));
  });
});

describe('Contenu', () => {
  it('deux questions par critère', () => {
    const count = new Map<string, number>();
    [...ORAL_ITEMS, ...READING_ITEMS].forEach((i) => count.set(i.criterion, (count.get(i.criterion) ?? 0) + 1));
    expect([...count.values()].every((n) => n === 2)).toBe(true);
    expect(count.size).toBe(6);
  });
  it('la bonne réponse fait partie des choix', () => {
    [...ORAL_ITEMS, ...READING_ITEMS].forEach((i) => {
      if (i.kind === 'choice') expect(i.options.map((o) => o.id)).toContain(i.answer);
    });
  });
  it('texte de lecture de 20 à 30 mots (page 6)', () => {
    const words = READING_TEXT.split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(20);
    expect(words).toBeLessThanOrEqual(30);
  });
  it('chaque audio utilisé a un texte', () => {
    [...ORAL_ITEMS, ...READING_ITEMS].forEach((i) => {
      expect(AUDIO_SCRIPTS[i.instructionAudio]).toBeTruthy();
      if (i.audio) expect(AUDIO_SCRIPTS[i.audio]).toBeTruthy();
    });
  });
});
