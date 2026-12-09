/** Structure d'un examen blanc au format DELF (contenu original, non officiel). */

export type Level = 'B1' | 'B2';

export interface Speaker {
  id: string;
  name: string;
  /** Sert à choisir une voix (ou une hauteur de voix) différente pour chaque personne. */
  voice: 'f' | 'm';
}

export interface Segment {
  speaker: string;
  text: string;
}

export interface AudioDoc {
  /** Fichier attendu : public/audio/examen/<id>.mp3 */
  id: string;
  speakers: Speaker[];
  segments: Segment[];
  /** Nombre d'écoutes autorisées. */
  plays: 1 | 2;
}

export interface Question {
  id: string;
  prompt: string;
  /** Réponses dans l'ordre du sujet ; le site les mélange à l'affichage. */
  options: string[];
  /** Index de la bonne réponse dans `options`. */
  answer: number;
  points: number;
}

export interface TextBlock {
  title?: string;
  text: string;
}

interface DocBase {
  title: string;
  /** Mention affichée sous le document (texte fictif, etc.). */
  note?: string;
  questions: Question[];
}

export interface ListeningDoc extends DocBase {
  kind: 'audio';
  audio: AudioDoc;
}

export interface ReadingDoc extends DocBase {
  kind: 'text';
  byline?: string;
  blocks: TextBlock[];
}

export type ExamDoc = ListeningDoc | ReadingDoc;

export interface Exercise {
  id: string;
  title: string;
  instruction: string;
  /** Garder l'ordre des réponses (lettres d'annonces, noms de personnes) au lieu de le mélanger. */
  fixedOrder?: boolean;
  documents: ExamDoc[];
}

export interface Criterion {
  id: string;
  label: string;
  max: number;
  question: string;
}

export interface WritingTask {
  minutes: number;
  minWords: number;
  intro: string[];
  quote?: string;
  task: string;
  grid: Criterion[];
  model: TextBlock[];
}

export interface SpeakingChoice {
  title: string;
  text: string;
  /** Relances de l'examinateur, lues par la voix de synthèse. */
  examiner?: string[];
  /** Exemple de réponse d'un candidat pour ce document ou ce sujet. */
  model?: string[];
  /** Exemple de réponses aux relances, quand elles arrivent dans la partie suivante (débat B2). */
  followUpModel?: string[];
}

export interface SpeakingPart {
  id: string;
  title: string;
  duration: string;
  instruction: string;
  /** Questions posées par l'examinateur (lues à voix haute). */
  examiner?: string[];
  choices?: SpeakingChoice[];
  /** Exemple de réponse d'un candidat, pour une partie sans choix. */
  model?: string[];
}

export interface SpeakingTask {
  minutes: number;
  prepMinutes: number;
  intro: string;
  parts: SpeakingPart[];
  grid: Criterion[];
}

export interface Exam {
  level: Level;
  title: string;
  listening: { minutes: number; exercises: Exercise[] };
  reading: { minutes: number; exercises: Exercise[] };
  writing: WritingTask;
  speaking: SpeakingTask;
}
