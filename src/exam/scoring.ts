import type { Criterion, Exam, Exercise, Question } from './types';

/** Réponses : id de la question → index de la réponse choisie dans l'ordre du sujet. */
export type Answers = Record<string, number>;
/** Auto-évaluation : id du critère → points que la personne se donne. */
export type GridScores = Record<string, number>;

export function questionsOf(exercises: Exercise[]): Question[] {
  return exercises.flatMap((e) => e.documents.flatMap((d) => d.questions));
}

export function maxPoints(exercises: Exercise[]): number {
  return questionsOf(exercises).reduce((sum, q) => sum + q.points, 0);
}

export function scoreQuestions(exercises: Exercise[], answers: Answers): number {
  return questionsOf(exercises).reduce((sum, q) => sum + (answers[q.id] === q.answer ? q.points : 0), 0);
}

export function gridMax(grid: Criterion[]): number {
  return grid.reduce((sum, c) => sum + c.max, 0);
}

export function scoreGrid(grid: Criterion[], scores: GridScores): number {
  return grid.reduce((sum, c) => sum + Math.min(c.max, Math.max(0, scores[c.id] ?? 0)), 0);
}

export function countWords(text: string): number {
  // Les apostrophes et traits d'union relient les mots (« l'école » compte pour 2, « peut-être » pour 1), comme au DELF.
  return text
    .replace(/['’]/g, ' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export interface ExamResult {
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
  total: number;
  /** Repère du DELF : 50/100 au total et au moins 5/25 dans chaque épreuve. */
  likely: boolean;
  /** Épreuves sous la note minimale de 5/25. */
  weak: ('listening' | 'reading' | 'writing' | 'speaking')[];
}

export const PASS_TOTAL = 50;
export const MIN_PER_PAPER = 5;

export function examResult(exam: Exam, answers: Answers, writing: GridScores, speaking: GridScores): ExamResult {
  const parts = {
    listening: scoreQuestions(exam.listening.exercises, answers),
    reading: scoreQuestions(exam.reading.exercises, answers),
    writing: scoreGrid(exam.writing.grid, writing),
    speaking: scoreGrid(exam.speaking.grid, speaking),
  };
  const total = parts.listening + parts.reading + parts.writing + parts.speaking;
  const weak = (Object.keys(parts) as (keyof typeof parts)[]).filter((k) => parts[k] < MIN_PER_PAPER);
  return { ...parts, total, likely: total >= PASS_TOTAL && weak.length === 0, weak };
}

/** Ordre d'affichage des réponses, mélangé une fois par passage. */
export function shuffledOrder(length: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
