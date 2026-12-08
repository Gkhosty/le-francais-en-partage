/**
 * Contenu du test de niveau en ligne.
 * Repris du « Pré-diagnostic oral, écrit, lecture » : questions orales, mots du vocabulaire courant,
 * consigne « Écrivez votre nom », exemples « Hacène… Nanterre… », phrase modèle, tableaux de niveaux.
 * Ajouts web, à valider par le service pédagogique (le PDF ne les fournit pas) : images des réponses,
 * texte de lecture, phrases à associer à une image (elles remplacent la lecture à voix haute).
 */
import type { LevelRank, Points } from './scoring';

/* ---------- Audios ---------- */

/** Texte de chaque enregistrement. Fichier attendu : public/audio/test/<id>.mp3 */
export const AUDIO_SCRIPTS = {
  accueil:
    'Bonjour. Ce test dure environ dix minutes. Il donne un niveau estimé. Écoutez, puis touchez la bonne réponse. Si vous ne savez pas, touchez : je ne sais pas.',
  'oral-consigne': 'Écoutez la question. Touchez la bonne réponse.',
  'oral-ou': 'Où habitez-vous ?',
  'oral-depuis': 'Depuis quand êtes-vous ici ?',
  'oral-travail': 'Le travail.',
  'oral-rendez-vous': 'Un rendez-vous.',
  'oral-nom': 'Écrivez votre nom.',
  'oral-vert': 'Touchez le bouton vert.',
  'parler-consigne':
    'Présentez-vous à voix haute. Dites votre nom, où vous habitez, depuis quand vous êtes ici. Ensuite, écoutez les exemples et choisissez celui qui vous ressemble.',
  'parler-a11': 'Hacène… Nanterre…',
  'parler-a1': "Je m'appelle… Hacène… je… Nanterre…",
  'parler-a2': "Je m'appelle Hacène, je vis à Nanterre depuis un an.",
  'parler-b1': "Je m'appelle Hacène, je vis à Nanterre depuis un an et je cherche une formation.",
  'parler-b2': "Je m'appelle Hacène, je vis à Nanterre, une ville que j'apprécie beaucoup…",
  'ecrire-consigne':
    "Écrivez la phrase avec vos informations : Je m'appelle, puis votre prénom. Je vis à, puis votre ville. Je suis ici pour, puis la raison.",
  'lire-consigne': 'Lisez. Touchez la bonne réponse.',
  'lire-travail': 'Travail.',
  'lire-ville': 'Ville.',
} as const;

export type AudioId = keyof typeof AUDIO_SCRIPTS;

/**
 * Enregistrements déjà déposés dans public/audio/test/. Tant qu'un audio n'y figure pas,
 * le site lit son texte avec la voix française de l'appareil.
 */
export const RECORDED_AUDIO: ReadonlySet<AudioId> = new Set<AudioId>([]);

/* ---------- Questions ---------- */

export type CriterionId = 'oral-questions' | 'oral-vocabulaire' | 'oral-consigne' | 'lecture-mots' | 'lecture-phrases' | 'lecture-sens';

export interface Option {
  id: string;
  /** Texte affiché ; absent pour une réponse en image seule. */
  label?: string;
  emoji?: string;
  /** Nom lu par les lecteurs d'écran quand la réponse est une image seule. */
  alt?: string;
}

interface BaseItem {
  id: string;
  criterion: CriterionId;
  /** Consigne écrite, toujours accompagnée de son audio. */
  instruction: string;
  instructionAudio: AudioId;
  /** Ce que la personne écoute (partie orale, mots de la lecture). */
  audio?: AudioId;
  /** Ce que la personne lit (partie lecture). */
  reading?: string;
  /** Afficher le texte de lecture au-dessus de la question. */
  withText?: boolean;
}

export interface ChoiceItem extends BaseItem {
  kind: 'choice';
  options: Option[];
  answer: string;
}

export interface WriteNameItem extends BaseItem {
  kind: 'write-name';
}

export type Item = ChoiceItem | WriteNameItem;

/** Texte de lecture : 26 mots, « un document concernant la personne » (page 6 du PDF). À valider. */
export const READING_TEXT =
  'Bonjour Madame Diallo. Vous avez rendez-vous à la mission locale le lundi 12 janvier à 10 heures, avec Paul, votre conseiller, pour parler de votre travail.';

const ORAL = { instruction: 'Écoutez la question. Touchez la bonne réponse.', instructionAudio: 'oral-consigne' } as const;
const READ = { instruction: 'Lisez. Touchez la bonne réponse.', instructionAudio: 'lire-consigne' } as const;

/** 4. « Est-ce que je suis compris ? » : chaque critère du PDF devient deux questions. */
export const ORAL_ITEMS: Item[] = [
  {
    id: 'o1',
    kind: 'choice',
    criterion: 'oral-questions',
    ...ORAL,
    audio: 'oral-ou',
    options: [
      { id: 'nom', emoji: '🙋', label: 'Hacène' },
      { id: 'ville', emoji: '🏙️', label: 'À Nanterre' },
      { id: 'duree', emoji: '📅', label: 'Depuis un an' },
    ],
    answer: 'ville',
  },
  {
    id: 'o2',
    kind: 'choice',
    criterion: 'oral-questions',
    ...ORAL,
    audio: 'oral-depuis',
    options: [
      { id: 'ville', emoji: '🏙️', label: 'À Nanterre' },
      { id: 'duree', emoji: '📅', label: 'Depuis un an' },
      { id: 'nom', emoji: '🙋', label: 'Hacène' },
    ],
    answer: 'duree',
  },
  {
    id: 'o3',
    kind: 'choice',
    criterion: 'oral-vocabulaire',
    instruction: 'Écoutez le mot. Touchez la bonne image.',
    instructionAudio: 'oral-consigne',
    audio: 'oral-travail',
    options: [
      { id: 'ville', emoji: '🏙️', alt: 'une ville' },
      { id: 'travail', emoji: '👷', alt: 'le travail' },
      { id: 'pays', emoji: '🌍', alt: 'un pays' },
      { id: 'rdv', emoji: '📅', alt: 'un rendez-vous' },
    ],
    answer: 'travail',
  },
  {
    id: 'o4',
    kind: 'choice',
    criterion: 'oral-vocabulaire',
    instruction: 'Écoutez le mot. Touchez la bonne image.',
    instructionAudio: 'oral-consigne',
    audio: 'oral-rendez-vous',
    options: [
      { id: 'pays', emoji: '🌍', alt: 'un pays' },
      { id: 'probleme', emoji: '⚠️', alt: 'un problème' },
      { id: 'travail', emoji: '👷', alt: 'le travail' },
      { id: 'rdv', emoji: '📅', alt: 'un rendez-vous' },
    ],
    answer: 'rdv',
  },
  {
    id: 'o5',
    kind: 'write-name',
    criterion: 'oral-consigne',
    instruction: 'Écoutez. Faites ce qui est demandé.',
    instructionAudio: 'oral-consigne',
    audio: 'oral-nom',
  },
  {
    id: 'o6',
    kind: 'choice',
    criterion: 'oral-consigne',
    instruction: 'Écoutez. Faites ce qui est demandé.',
    instructionAudio: 'oral-consigne',
    audio: 'oral-vert',
    options: [
      { id: 'rouge', emoji: '🔴', alt: 'rouge' },
      { id: 'bleu', emoji: '🔵', alt: 'bleu' },
      { id: 'vert', emoji: '🟢', alt: 'vert' },
      { id: 'jaune', emoji: '🟡', alt: 'jaune' },
    ],
    answer: 'vert',
  },
];

/** 5. « Quel est son niveau de lecture ? » */
export const READING_ITEMS: Item[] = [
  {
    id: 'l1',
    kind: 'choice',
    criterion: 'lecture-mots',
    instruction: 'Écoutez le mot. Touchez le mot écrit.',
    instructionAudio: 'lire-consigne',
    audio: 'lire-travail',
    options: [
      { id: 'travers', label: 'travers' },
      { id: 'tableau', label: 'tableau' },
      { id: 'travail', label: 'travail' },
      { id: 'trottoir', label: 'trottoir' },
    ],
    answer: 'travail',
  },
  {
    id: 'l2',
    kind: 'choice',
    criterion: 'lecture-mots',
    instruction: 'Écoutez le mot. Touchez le mot écrit.',
    instructionAudio: 'lire-consigne',
    audio: 'lire-ville',
    options: [
      { id: 'velo', label: 'vélo' },
      { id: 'ville', label: 'ville' },
      { id: 'vite', label: 'vite' },
      { id: 'valise', label: 'valise' },
    ],
    answer: 'ville',
  },
  {
    id: 'l3',
    kind: 'choice',
    criterion: 'lecture-phrases',
    ...READ,
    reading: 'Je vais au travail.',
    options: [
      { id: 'maison', emoji: '🏠', alt: 'une maison' },
      { id: 'travail', emoji: '👷', alt: 'le travail' },
      { id: 'courses', emoji: '🛒', alt: 'les courses' },
    ],
    answer: 'travail',
  },
  {
    id: 'l4',
    kind: 'choice',
    criterion: 'lecture-phrases',
    ...READ,
    reading: "J'achète du pain.",
    options: [
      { id: 'bus', emoji: '🚌', alt: 'un bus' },
      { id: 'hopital', emoji: '🏥', alt: 'un hôpital' },
      { id: 'pain', emoji: '🥖', alt: 'du pain' },
    ],
    answer: 'pain',
  },
  {
    id: 'l5',
    kind: 'choice',
    criterion: 'lecture-sens',
    ...READ,
    withText: true,
    reading: 'Qui a rendez-vous ?',
    options: [
      { id: 'paul', label: 'Paul' },
      { id: 'diallo', label: 'Madame Diallo' },
      { id: 'lundi', label: 'Monsieur Lundi' },
    ],
    answer: 'diallo',
  },
  {
    id: 'l6',
    kind: 'choice',
    criterion: 'lecture-sens',
    ...READ,
    withText: true,
    reading: 'Où est le rendez-vous ?',
    options: [
      { id: 'ecole', label: "À l'école" },
      { id: 'mairie', label: 'À la mairie' },
      { id: 'mission', label: 'À la mission locale' },
    ],
    answer: 'mission',
  },
];

/**
 * Production orale (page 3, « Repère : comprendre les niveaux à l'oral »).
 * En ligne, personne n'écoute la personne : elle choisit l'exemple qui lui ressemble (auto-évaluation).
 * Points sur 6 = intelligibilité + structure + lexique (page 4) attendus pour chaque exemple.
 */
export const SPEAKING_CHOICES: { id: string; audio?: AudioId; example: string; points: number }[] = [
  { id: 'aucun', example: 'Je ne peux pas parler en français.', points: 0 },
  { id: 'a11', audio: 'parler-a11', example: '« Hacène… Nanterre… »', points: 2 },
  { id: 'a1', audio: 'parler-a1', example: '« Je m’appelle… Hacène… je… Nanterre… »', points: 3 },
  { id: 'a2', audio: 'parler-a2', example: '« Je m’appelle Hacène, je vis à Nanterre depuis un an. »', points: 5 },
  { id: 'b1', audio: 'parler-b1', example: '« Je m’appelle Hacène, je vis à Nanterre depuis un an et je cherche une formation. »', points: 6 },
  { id: 'b2', audio: 'parler-b2', example: '« Je m’appelle Hacène, je vis à Nanterre, une ville que j’apprécie beaucoup… »', points: 6 },
];

/* ---------- Niveaux (pages 4, 6 et 7 du PDF, textes repris mot pour mot) ---------- */

export const ORAL_LEVELS: Record<LevelRank, { bilan: string; text: string }> = {
  0: { bilan: 'Ne communique pas', text: 'Ne communique pas du tout en français.' },
  1: { bilan: 'A1.1', text: 'A1.1 (mots isolés)' },
  2: { bilan: 'A1', text: 'A1 (phrase non fluide)' },
  3: { bilan: 'A1+', text: 'A1+ (début autonomie)' },
  4: { bilan: 'A2', text: 'A2 (phrases simples)' },
  5: { bilan: 'B1', text: 'B1 Niveau autonome (échange totalement fluide)' },
};

export const WRITTEN_LEVELS: Record<LevelRank, { bilan: string; ecrit: string; lecture: string; orientation: string }> = {
  0: {
    bilan: 'ALPHA',
    ecrit: 'ne sait pas écrire, lettres non maîtrisées',
    lecture: 'ne lit pas, ne reconnaît pas les mots',
    orientation: 'Besoin d’alphabétisation complète (lecture + écriture)',
  },
  1: {
    bilan: 'A1.1',
    ecrit: 'écriture phonétique, formes non reconnaissables',
    lecture: 'reconnaît quelques lettres mais pas les mots',
    orientation: 'Besoin de pré-alphabétisation / pré-FLE',
  },
  2: {
    bilan: 'A1',
    ecrit: 'phrase courte, fautes nombreuses mais compréhensible',
    lecture: 'reconnaît quelques mots et lit très lentement',
    orientation: 'Peut entrer en cours de français niveau débutant',
  },
  3: {
    bilan: 'A1+',
    ecrit: 'phrase claire, orthographe faible mais compréhensible',
    lecture: 'lit avec difficulté mais saisit quelques éléments du texte',
    orientation: 'Début d’autonomie, progression possible en A1+',
  },
  4: {
    bilan: 'A2',
    ecrit: 'écrit simple, compréhensible, phrases courtes',
    lecture: 'lit un texte court et en comprend le sens général',
    orientation: 'Peut rédiger un court texte personnel et comprendre l’essentiel d’un petit écrit',
  },
  5: {
    bilan: 'B1',
    ecrit: 'texte cohérent, structuré',
    lecture: 'lit correctement un texte court et l’explique',
    orientation: 'Expression écrite et lecture fonctionnelles pour la vie quotidienne',
  },
};

/* ---------- Orientation vers les cahiers du site ---------- */

export interface Orientation {
  /** Numéro de page du livret (route du site). */
  n: number;
  title: string;
  detail?: string;
}

/**
 * Cahiers conseillés pour un rang. A1+ : on consolide avec FLE A1 avant de passer en A2.
 * Rang 0 : le test ne distingue pas illettrisme et alphabétisation, les deux pages sont proposées.
 */
export const ORIENTATIONS: Record<LevelRank, Orientation[]> = {
  0: [
    { n: 7, title: 'Alphabétisation', detail: "Pour les adultes qui n'ont jamais appris à lire et à écrire, en français ou dans une autre langue." },
    {
      n: 6,
      title: 'Illettrisme',
      detail:
        'Pour les adultes qui parlent français mais qui ont des difficultés à lire et à écrire, souvent après une scolarité courte ou interrompue.',
    },
  ],
  1: [
    { n: 8, title: 'FLE A1.1' },
    { n: 13, title: 'DILF' },
  ],
  2: [
    { n: 9, title: 'FLE A1' },
    { n: 14, title: 'DELF A1' },
  ],
  3: [
    { n: 9, title: 'FLE A1', detail: 'Pour consolider, avant de passer à FLE A2.' },
    { n: 10, title: 'FLE A2' },
  ],
  4: [
    { n: 10, title: 'FLE A2' },
    { n: 15, title: 'DELF A2' },
    { n: 16, title: 'Examen civique' },
  ],
  5: [
    { n: 11, title: 'FLE B1' },
    { n: 12, title: 'FLE B2', detail: 'Pour aller plus loin.' },
  ],
};

export type { LevelRank, Points };
