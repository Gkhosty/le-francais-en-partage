import type { ReactNode } from 'react';
import { PageCards } from '../components/PageCards';
import { PageLink } from '../components/PageLink';
import type { Band, Pill } from '../components/SeriesHeader';
import { trainerCards } from './volunteers';

export interface GridItem {
  doc: string;
  label: string;
  name: string;
}

export interface GridSeries {
  n: number;
  band: Band;
  eyebrow: string;
  title: string;
  accent?: string;
  subtitle: string;
  pills: Pill[];
  forWhom: string;
  content: string;
  items: GridItem[];
  /** Note pleine largeur sous la grille. */
  note?: ReactNode;
  /** Encadré placé dans la dernière case de la grille. */
  noteBox?: ReactNode;
  accent2?: 'yellow' | 'orange';
  /** Bloc ajouté par le site sous la note (absent du livret). */
  extra?: ReactNode;
}

const pages = (n: number, label = `page ${n}`) => <PageLink n={n}>{label}</PageLink>;

/** Textes repris mot pour mot du livret « Le français en partage ». */
export const gridSeries: GridSeries[] = [
  {
    n: 6,
    band: 'apprendre',
    eyebrow: 'Apprendre le français · 01',
    title: 'Illettrisme',
    subtitle: 'Mon année pour lire et écrire',
    pills: [{ label: 'Avant A1' }, { label: '4 cahiers' }, { label: '352 pages au total' }],
    forWhom:
      'Pour les adultes qui parlent français mais qui ont des difficultés à lire et à écrire, souvent après une scolarité courte ou interrompue.',
    content:
      "Une année complète, découpée en quatre trimestres : on reprend les bases de la lecture et de l'écriture, on gagne en confiance et on écrit pour sa vie de tous les jours.",
    items: [
      { doc: 'illettrisme-1', label: 'Cahier 1', name: 'Trimestre 1' },
      { doc: 'illettrisme-2', label: 'Cahier 2', name: 'Trimestre 2' },
      { doc: 'illettrisme-3', label: 'Cahier 3', name: 'Trimestre 3' },
      { doc: 'illettrisme-4', label: 'Cahier 4', name: 'Trimestre 4' },
    ],
    note: 'Un cahier par trimestre : on avance à son rythme, sans brûler les étapes.',
  },
  {
    n: 7,
    band: 'apprendre',
    eyebrow: 'Apprendre le français · 02',
    title: 'Alphabétisation',
    subtitle: "Entrer dans l'écrit",
    pills: [{ label: 'Avant A1' }, { label: '4 cahiers + 1 complément' }, { label: '432 pages au total' }],
    forWhom: "Pour les adultes qui n'ont jamais appris à lire et à écrire, en français ou dans une autre langue.",
    content:
      "Du premier geste d'écriture aux écrits de la vie quotidienne. Les activités sont très illustrées et pensées pour des adultes. Un accompagnateur aide surtout pour la prononciation.",
    items: [
      { doc: 'alpha-1', label: 'Cahier 1', name: 'Je prends le stylo' },
      { doc: 'alpha-2', label: 'Cahier 2', name: 'Je lis mes premiers mots' },
      { doc: 'alpha-3', label: 'Cahier 3', name: "J'écris des phrases" },
      { doc: 'alpha-4', label: 'Cahier 4', name: "J'écris pour ma vie" },
      { doc: 'alpha-entrainement', label: 'Complément', name: "Mon cahier d'entraînement" },
    ],
    noteBox: "Le cahier d'entraînement accompagne les quatre cahiers : il permet de revoir et de répéter.",
  },
  {
    n: 8,
    band: 'apprendre',
    eyebrow: 'Apprendre le français · 03',
    title: 'FLE A1.1',
    subtitle: "Mon livret d'autonomie",
    pills: [{ label: 'Niveau A1.1' }, { label: '4 livrets' }, { label: '320 pages au total' }],
    forWhom: "Pour les personnes qui débutent en français et qui lisent déjà un peu l'alphabet latin.",
    content:
      "Les tout premiers mots et les premières phrases pour se débrouiller au quotidien : chez soi, dans le quartier, pour faire les courses, à l'école des enfants.",
    items: [
      { doc: 'a11-1', label: 'Livret 1', name: 'Chez moi, mon quartier' },
      { doc: 'a11-2', label: 'Livret 2', name: 'Faire les courses et manger' },
      { doc: 'a11-3', label: 'Livret 3', name: "Ma famille et l'école" },
      { doc: 'a11-4', label: 'Livret 4', name: 'Communiquer et sortir' },
    ],
    note: <>Ce niveau prépare au DILF : les cahiers « Objectif DILF » prennent le relais ({pages(13)}).</>,
  },
  {
    n: 9,
    band: 'apprendre',
    eyebrow: 'Apprendre le français · 04',
    title: 'FLE A1',
    subtitle: "Mon livret d'autonomie",
    pills: [{ label: 'Niveau A1' }, { label: '4 livrets' }, { label: '356 pages au total' }],
    forWhom: 'Pour les personnes qui connaissent les bases et veulent parler et écrire de façon simple sur leur vie quotidienne.',
    content:
      'Se présenter, parler du temps et de la vie de tous les jours, se soigner, se déplacer, chercher un emploi et connaître ses droits.',
    items: [
      { doc: 'a1-1', label: 'Module 1', name: 'Je me présente' },
      { doc: 'a1-2', label: 'Module 2', name: 'Le temps et la vie quotidienne' },
      { doc: 'a1-3', label: 'Module 3', name: 'Santé et soins' },
      { doc: 'a1-4', label: 'Module 4', name: 'Citoyenneté, mobilité et emploi' },
    ],
    note: <>Pour viser un diplôme, les cahiers « Objectif DELF A1 » sont présentés {pages(14)}.</>,
  },
  {
    n: 10,
    band: 'apprendre',
    eyebrow: 'Apprendre le français · 05',
    title: 'FLE A2',
    subtitle: "Mon livret d'autonomie",
    pills: [{ label: 'Niveau A2' }, { label: '4 livrets' }, { label: '370 pages au total' }],
    forWhom: 'Pour les personnes qui se débrouillent dans les situations simples et veulent gagner en aisance.',
    content:
      'Raconter, situer dans le temps, gérer son logement et son budget, faire ses démarches, parler de son emploi et de sa formation.',
    items: [
      { doc: 'a2-1', label: 'Module 1', name: 'Raconter et se situer dans le temps' },
      { doc: 'a2-2', label: 'Module 2', name: 'Logement, consommation et budget' },
      { doc: 'a2-3', label: 'Module 3', name: 'Santé, école et démarches' },
      { doc: 'a2-4', label: 'Module 4', name: 'Emploi, formation et vie citoyenne' },
    ],
    note: <>Le niveau A2 est demandé pour la carte de séjour pluriannuelle (voir {pages(5)}).</>,
  },
  {
    n: 11,
    band: 'apprendre',
    eyebrow: 'Apprendre le français · 06',
    title: 'FLE B1',
    subtitle: 'Objectif B1 en autonomie',
    pills: [{ label: 'Niveau B1' }, { label: '4 cahiers' }, { label: '384 pages au total' }],
    forWhom:
      "Pour les personnes autonomes au quotidien qui veulent s'exprimer avec plus de précision, au travail comme dans la vie citoyenne.",
    content:
      'Raconter, expliquer et donner son avis ; consommer, se soigner, suivre la scolarité des enfants ; avancer dans son parcours professionnel.',
    items: [
      { doc: 'b1-1', label: 'Cahier 1', name: 'Raconter, expliquer, donner son avis' },
      { doc: 'b1-2', label: 'Cahier 2', name: 'Vie quotidienne et consommation' },
      { doc: 'b1-3', label: 'Cahier 3', name: 'Santé, école et démarches' },
      { doc: 'b1-4', label: 'Cahier 4', name: 'Travail, formation et citoyenneté' },
    ],
    note: <>Le niveau B1 est demandé pour la carte de résident (voir {pages(5)}).</>,
  },
  {
    n: 12,
    band: 'apprendre',
    eyebrow: 'Apprendre le français · 07',
    title: 'FLE B2',
    subtitle: 'Objectif B2 en autonomie',
    pills: [{ label: 'Niveau B2' }, { label: '4 cahiers' }, { label: '384 pages au total' }],
    forWhom: "Pour les personnes à l'aise en français qui veulent argumenter, comprendre l'actualité et évoluer professionnellement.",
    content:
      "Argumenter et débattre ; comprendre la société, les médias et les enjeux d'environnement ; valoriser ses compétences ; connaître ses droits et la culture.",
    items: [
      { doc: 'b2-1', label: 'Cahier 1', name: 'Argumenter et débattre' },
      { doc: 'b2-2', label: 'Cahier 2', name: 'Société, médias et environnement' },
      { doc: 'b2-3', label: 'Cahier 3', name: 'Vie professionnelle et compétences' },
      { doc: 'b2-4', label: 'Cahier 4', name: 'Culture, droits et citoyenneté' },
    ],
    note: <>Le niveau B2 est demandé pour la naturalisation (voir {pages(5)}).</>,
  },
  {
    n: 13,
    band: 'examens',
    eyebrow: 'Préparer les examens · 01',
    title: 'DILF',
    subtitle: 'Objectif DILF',
    pills: [{ label: 'Niveau A1.1' }, { label: '4 cahiers + 1 livret' }, { label: '224 pages au total' }],
    forWhom: 'Pour préparer le Diplôme initial de langue française, le premier diplôme de français.',
    content:
      "Un cahier par épreuve de l'examen, avec des exercices comme le jour J. Le livret d'information explique le diplôme, son déroulement et comment s'inscrire.",
    items: [
      { doc: 'dilf-1', label: 'Cahier 1', name: "Comprendre l'oral" },
      { doc: 'dilf-2', label: 'Cahier 2', name: 'Comprendre les écrits' },
      { doc: 'dilf-3', label: 'Cahier 3', name: 'Écrire' },
      { doc: 'dilf-4', label: 'Cahier 4', name: 'Parler' },
      { doc: 'dilf-info', label: "Livret d'information", name: 'Le DILF, mon premier diplôme' },
    ],
    noteBox: "Commencez par le livret d'information : il explique simplement comment se passe l'examen.",
    accent2: 'orange',
  },
  {
    n: 14,
    band: 'examens',
    eyebrow: 'Préparer les examens · 02',
    title: 'DELF A1',
    subtitle: 'Objectif DELF A1 en autonomie',
    pills: [{ label: 'Niveau A1' }, { label: '4 cahiers' }, { label: '384 pages au total' }],
    forWhom: "Pour préparer le DELF A1 en travaillant seul(e), à l'oral comme à l'écrit.",
    content:
      "Quatre grands thèmes du quotidien. Chaque cahier compte 12 séances, soit environ 24 heures de travail, et entraîne aux quatre compétences de l'examen.",
    items: [
      { doc: 'delfa1-1', label: 'Cahier 1', name: 'Moi et les autres' },
      { doc: 'delfa1-2', label: 'Cahier 2', name: 'Mon logement et ma ville' },
      { doc: 'delfa1-3', label: 'Cahier 3', name: 'Courses, repas et santé' },
      { doc: 'delfa1-4', label: 'Cahier 4', name: 'Travail, loisirs et démarches' },
    ],
    note: '12 séances et 24 heures par cahier : environ deux heures par séance.',
    accent2: 'orange',
  },
  {
    n: 15,
    band: 'examens',
    eyebrow: 'Préparer les examens · 03',
    title: 'DELF A2',
    subtitle: 'Objectif DELF A2',
    pills: [{ label: 'Niveau A2' }, { label: '4 cahiers + 1 livret' }, { label: '224 pages au total' }],
    forWhom: 'Pour préparer le DELF A2, le niveau demandé pour la carte de séjour pluriannuelle.',
    content:
      "Un cahier par compétence évaluée à l'examen. Le livret d'information présente le DELF A2 et l'examen civique : déroulement, utilité pour les démarches, inscription.",
    items: [
      { doc: 'delfa2-1', label: 'Cahier 1', name: "Comprendre l'oral" },
      { doc: 'delfa2-2', label: 'Cahier 2', name: 'Comprendre les écrits' },
      { doc: 'delfa2-3', label: 'Cahier 3', name: 'Écrire' },
      { doc: 'delfa2-4', label: 'Cahier 4', name: 'Parler' },
      { doc: 'delfa2-info', label: "Livret d'information", name: 'DELF A2 et examen civique' },
    ],
    noteBox: <>L'examen civique se prépare avec le livret « Réussir le test civique » ({pages(16)}).</>,
    accent2: 'orange',
  },
  {
    n: 17,
    band: 'outils',
    eyebrow: 'Les outils · 01',
    title: 'Pour apprendre',
    accent: "et s'informer",
    subtitle: 'Des outils autour de la langue française',
    pills: [{ label: 'Tous niveaux' }, { label: '4 outils' }, { label: '116 pages au total' }],
    forWhom:
      "Pour les apprenants et leurs proches : trouver un cours, comprendre les exigences de langue, découvrir le vocabulaire d'un métier.",
    content:
      'Un guide pour trouver une formation en Île-de-France, une fiche sur les exigences de langue et deux lexiques métier illustrés.',
    items: [
      { doc: 'repertoire-idf', label: 'Guide pratique', name: 'Où apprendre le français en Île-de-France ?' },
      { doc: 'exigences', label: "Fiche d'information", name: 'Exigences de langue et examen civique' },
      { doc: 'lexique-cuisine', label: 'Lexique métier', name: 'Commis de cuisine, option pâtisserie' },
      { doc: 'lexique-cyclo', label: 'Lexique métier', name: 'Cyclo-logisticien·ne' },
    ],
    note: (
      <>
        Les outils numériques (Frello, Clic par clic, Mon ordinateur au quotidien) et tous les livrets sur l'intelligence
        artificielle ont maintenant leur propre partie : <strong>Le numérique et l'IA</strong>, {pages(19, 'pages 19')} à{' '}
        <PageLink n={21}>21</PageLink>.
      </>
    ),
    accent2: 'orange',
  },
  {
    n: 18,
    band: 'outils',
    eyebrow: 'Les outils · 02',
    title: 'Pour former',
    accent: 'et accompagner',
    subtitle: 'Des outils autour de la langue française',
    pills: [{ label: 'Pour les professionnels' }, { label: '4 outils' }, { label: '442 pages au total' }],
    forWhom: 'Pour les formateurs, bénévoles et accompagnateurs qui font apprendre le français à des adultes.',
    content:
      'Repérer le niveau, faire du théâtre, sortir de la salle avec 100 missions et adapter sa pédagogie aux situations de handicap.',
    items: [
      { doc: 'prediagnostic', label: 'Outil de repérage', name: 'Pré-diagnostic oral, écrit, lecture' },
      { doc: 'jouer', label: 'Méthode FLE A1', name: 'JOUER • Théâtre et français parlé' },
      { doc: 'missions', label: 'Boîte pédagogique', name: '100 missions hors des murs' },
      { doc: 'inclusive', label: 'Pédagogie inclusive', name: 'Boîte à idées pour former' },
    ],
    note: (
      <>
        Commencez par l'outil de repérage pour orienter chaque personne vers le bon cahier. Pour faire cours sur l'IA, voir le
        livret de référence {pages(20)}.
      </>
    ),
    accent2: 'orange',
    extra: <PageCards title="Pour les bénévoles et les formateurs occasionnels" cards={trainerCards} />,
  },
];
