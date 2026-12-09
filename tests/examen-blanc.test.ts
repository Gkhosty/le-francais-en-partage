import { describe, expect, it } from 'vitest';
import { EXAM_B1 } from '../src/exam/b1';
import { EXAM_B2 } from '../src/exam/b2';
import { countWords, examResult, gridMax, maxPoints, questionsOf, shuffledOrder } from '../src/exam/scoring';
import type { Exam } from '../src/exam/types';

const EXAMS: Exam[] = [EXAM_B1, EXAM_B2];

describe.each(EXAMS)('Examen blanc $level : barème au format DELF', (exam) => {
  it('chaque épreuve est notée sur 25', () => {
    expect(maxPoints(exam.listening.exercises)).toBe(25);
    expect(maxPoints(exam.reading.exercises)).toBe(25);
    expect(gridMax(exam.writing.grid)).toBe(25);
    expect(gridMax(exam.speaking.grid)).toBe(25);
  });

  it('les questions ont un identifiant unique et une bonne réponse existante', () => {
    const qs = questionsOf([...exam.listening.exercises, ...exam.reading.exercises]);
    expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
    for (const q of qs) {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });

  it('chaque enregistrement a un identifiant unique et ses personnes sont déclarées', () => {
    const docs = exam.listening.exercises.flatMap((e) => e.documents).filter((d) => d.kind === 'audio');
    expect(new Set(docs.map((d) => d.audio.id)).size).toBe(docs.length);
    for (const d of docs) {
      const ids = new Set(d.audio.speakers.map((s) => s.id));
      for (const seg of d.audio.segments) expect(ids.has(seg.speaker)).toBe(true);
    }
  });

  it('la copie modèle respecte le nombre de mots demandé', () => {
    const text = exam.writing.model.map((b) => `${b.title ?? ''} ${b.text}`).join(' ');
    expect(countWords(text)).toBeGreaterThanOrEqual(exam.writing.minWords);
  });

  it('toutes les bonnes réponses donnent 50 points automatiques', () => {
    const qs = questionsOf([...exam.listening.exercises, ...exam.reading.exercises]);
    const answers = Object.fromEntries(qs.map((q) => [q.id, q.answer]));
    const r = examResult(exam, answers, {}, {});
    expect(r.listening + r.reading).toBe(50);
    // 50 points mais 0 en production : au DELF, c'est un échec (moins de 5/25 dans une épreuve).
    expect(r.likely).toBe(false);
    expect(r.weak).toEqual(['writing', 'speaking']);
  });
});

describe('Repère de réussite', () => {
  const full = (exam: Exam, value: number) => Object.fromEntries(exam.writing.grid.map((c) => [c.id, Math.min(c.max, value)]));
  it('50/100 avec au moins 5/25 partout : niveau probablement atteint', () => {
    const qs = questionsOf([...EXAM_B1.listening.exercises, ...EXAM_B1.reading.exercises]);
    const answers = Object.fromEntries(qs.map((q) => [q.id, q.answer]));
    const speaking = Object.fromEntries(EXAM_B1.speaking.grid.map((c) => [c.id, 1]));
    const r = examResult(EXAM_B1, answers, full(EXAM_B1, 1), speaking);
    expect(r.writing).toBeGreaterThanOrEqual(5);
    expect(r.speaking).toBeGreaterThanOrEqual(5);
    expect(r.likely).toBe(true);
  });

  it('une note au-dessus du maximum est ramenée au maximum', () => {
    const r = examResult(EXAM_B2, {}, { consigne: 99 }, {});
    expect(r.writing).toBe(2);
  });
});

describe('Outils', () => {
  it('compte les mots comme au DELF', () => {
    expect(countWords("Je pense que l'école est importante.")).toBe(7);
    expect(countWords('  ')).toBe(0);
    expect(countWords('Peut-être, 3 fois !')).toBe(3);
  });

  it('le mélange garde toutes les réponses', () => {
    let seed = 0.42;
    const random = () => (seed = (seed * 9301 + 49297) % 1);
    expect([...shuffledOrder(4, random)].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe("Exemples de réponses de l'oral", () => {
  it.each([EXAM_B1, EXAM_B2])('$title : chaque partie a un exemple, quel que soit le sujet choisi', (exam) => {
    let previous: Exam['speaking']['parts'][number]['choices'];
    for (const part of exam.speaking.parts) {
      if (part.choices) {
        for (const ch of part.choices) expect(ch.model?.length, `${part.id} · ${ch.title}`).toBeGreaterThan(0);
      } else if (part.examiner) {
        expect(part.model?.length, part.id).toBeGreaterThan(0);
      } else {
        for (const ch of previous ?? []) {
          expect(ch.followUpModel?.length, `${part.id} · ${ch.title}`).toBe(ch.examiner?.length);
        }
      }
      previous = part.choices ?? previous;
    }
  });
});
