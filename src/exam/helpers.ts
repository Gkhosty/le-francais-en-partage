import type { Criterion, Question, Segment, Speaker } from './types';

const LETTERS = 'ABCD';

/** Question à choix multiple ; `answer` est la lettre de la bonne réponse dans le sujet. */
export function q(id: string, prompt: string, options: string[], answer: 'A' | 'B' | 'C' | 'D', points: number): Question {
  const index = LETTERS.indexOf(answer);
  if (index < 0 || index >= options.length) throw new Error(`Réponse ${answer} impossible pour ${id}`);
  return { id, prompt, options, answer: index, points };
}

/** Dialogue écrit comme dans le sujet : [id de la personne, réplique]. */
export function lines(...pairs: [string, string][]): Segment[] {
  return pairs.map(([speaker, text]) => ({ speaker, text }));
}

export const sp = (id: string, name: string, voice: 'f' | 'm'): Speaker => ({ id, name, voice });

export const c = (id: string, label: string, max: number, question: string): Criterion => ({ id, label, max, question });
