/**
 * Barème du « Pré-diagnostic oral, écrit, lecture » (Emmaüs Solidarité Compétences, 8 pages).
 * Chaque critère du PDF est noté 0, 1 ou 2. Trois critères par partie : chaque partie est sur 6.
 * ORAL = production /6 + compréhension /6 = /12 ; ÉCRIT/LECTURE = écrit /6 + lecture /6 = /12.
 * Les seuils des niveaux sont ceux des tableaux « Niveau obtenu » (pages 4 et 6).
 */

export type Points = 0 | 1 | 2;

/** Rang commun aux deux échelles : 0 = Ne communique pas / ALPHA … 5 = B1. */
export type LevelRank = 0 | 1 | 2 | 3 | 4 | 5;

export function rankFromTotal(total: number): LevelRank {
  if (total <= 2) return 0;
  if (total <= 4) return 1;
  if (total <= 6) return 2;
  if (total <= 9) return 3;
  if (total <= 11) return 4;
  return 5;
}

/** Deux questions par critère : 2 bonnes réponses = 2 points, 1 = 1 point, aucune = 0. */
export function criterionPoints(correct: number): Points {
  return Math.max(0, Math.min(2, correct)) as Points;
}

/* ---------- Écrit : phrase modèle « Je m'appelle …, je vis à … Je suis ici pour … » ---------- */

type Match = 'exact' | 'proche' | 'absent';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/[^\p{L}\p{N}' -]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Mots du texte ; « m' appelle » ou « m'appelle » donnent le même mot. */
function tokenize(text: string): string[] {
  return normalize(text)
    .replace(/'\s+/g, "'")
    .split(/[\s-]+/)
    .filter(Boolean);
}

/** Forme « sonore » approximative : sans accents, apostrophes, lettres doublées ni lettre muette finale. */
function phonetic(word: string): string {
  return word
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/'/g, '')
    .replace(/(.)\1+/g, '$1')
    .replace(/(.{2,})[estx]$/, '$1');
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

function compare(written: string, target: string): Match {
  if (written === target) return 'exact';
  const w = phonetic(written);
  const t = phonetic(target);
  if (w === t) return 'proche';
  if (t.length >= 3 && distance(w, t) <= 1) return 'proche';
  return 'absent';
}

/** Cherche les mots attendus dans l'ordre ; renvoie, pour chacun, le résultat et la position du mot trouvé. */
function matchInOrder(tokens: string[], targets: readonly string[]): { match: Match; index: number }[] {
  let from = 0;
  return targets.map((target) => {
    let best: { match: Match; index: number } = { match: 'absent', index: -1 };
    for (let i = from; i < tokens.length; i++) {
      const m = compare(tokens[i], target);
      if (m === 'exact') {
        best = { match: m, index: i };
        break;
      }
      if (m === 'proche' && best.match === 'absent') best = { match: m, index: i };
    }
    if (best.index >= 0) from = best.index + 1;
    return best;
  });
}

const PART_1 = ['je', "m'appelle"] as const;
const PART_2 = ['je', 'vis', 'à'] as const;
const PART_3 = ['je', 'suis', 'ici', 'pour'] as const;
const CORE = [...PART_1, ...PART_2];

export interface WritingScore {
  /** A. Rapport graphie / phonie */
  graphie: Points;
  /** B. Phrase complète */
  phrase: Points;
  /** C. Orthographe */
  orthographe: Points;
  total: number;
}

/**
 * Correction automatique de la phrase modèle. Elle approche les cases que le professionnel coche
 * (page 6) en comparant les mots fixes de la phrase : écrits correctement, « on devine », ou absents.
 */
export function scoreWriting(text: string): WritingScore {
  const tokens = tokenize(text);
  if (tokens.length === 0) return { graphie: 0, phrase: 0, orthographe: 0, total: 0 };

  const core = matchInOrder(tokens, CORE);
  const coreExact = core.filter((m) => m.match === 'exact').length;
  const coreMissing = core.filter((m) => m.match === 'absent').length;

  // A. 2 = mots reconnaissables ; 1 = on devine tous les mots ; 0 = phonétique.
  const graphie: Points = coreExact >= 4 ? 2 : coreMissing === 0 ? 1 : 0;

  // B. Une partie est « écrite » si ses mots fixes sont reconnus et suivis d'un complément.
  const filled = (part: { match: Match; index: number }[]) =>
    part.every((m) => m.match !== 'absent') && part[part.length - 1].index < tokens.length - 1;
  const part1 = filled(core.slice(0, PART_1.length));
  const part2 = filled(core.slice(PART_1.length));
  const phrase: Points = part1 && part2 ? 2 : part1 || part2 || tokens.length >= 2 ? 1 : 0;

  // C. Orthographe des mots fixes, troisième partie comprise si la personne l'a écrite.
  const third = matchInOrder(tokens.slice(Math.max(0, ...core.map((m) => m.index)) + 1), PART_3);
  const all = third.some((m, i) => i > 0 && m.match !== 'absent') ? [...core, ...third] : core;
  const exactRatio = all.filter((m) => m.match === 'exact').length / all.length;
  const foundRatio = all.filter((m) => m.match !== 'absent').length / all.length;
  const orthographe: Points = exactRatio >= 0.8 ? 2 : foundRatio >= 0.85 ? 1 : 0;

  return { graphie, phrase, orthographe, total: graphie + phrase + orthographe };
}

/**
 * Niveau retenu pour conseiller des cahiers : le plus bas des deux.
 * ÉCRIT/LECTURE « ALPHA » : toujours l'entrée dans l'écrit. Oral « Ne communique pas » avec un écrit
 * au moins A1.1 : on commence par FLE A1.1, pas par l'alphabétisation.
 */
export function recommendedRank(oral: LevelRank, written: LevelRank): LevelRank {
  if (written === 0) return 0;
  const lowest = Math.min(oral, written) as LevelRank;
  return lowest === 0 ? 1 : lowest;
}
