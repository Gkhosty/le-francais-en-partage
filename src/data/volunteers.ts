import type { Band, Pill } from '../components/SeriesHeader';

/**
 * Pages pour les bénévoles et les formateurs occasionnels (hors livret).
 * Les textes sont repris mot pour mot des couvertures, des 4es de couverture et des affiches des PDF ;
 * seules les aides d'utilisation (« hint ») et les pastilles chiffrées sont propres au site.
 */
export interface CollectionItem {
  doc: string;
  label: string;
  name: string;
  text?: string;
  /** Aide d'utilisation propre au site (format, champs à remplir). */
  hint?: string;
}

export interface CollectionPageData {
  path: string;
  band: Band;
  eyebrow: string;
  title: string;
  accent?: string;
  subtitle: string;
  pills: Pill[];
  layout: 'trio' | 'grid';
  items: CollectionItem[];
}

export interface PageCard {
  to: string;
  /** Document dont la couverture illustre le lien. */
  cover: string;
  label: string;
  name: string;
  text?: string;
}

export const formateurPage: CollectionPageData = {
  path: '/devenir-formateur-occasionnel',
  band: 'outils',
  eyebrow: 'Emmaüs Solidarité Compétences présente',
  title: 'Devenir formateur',
  accent: 'occasionnel',
  subtitle: "Le film d'une journée de formation, de la première idée au dernier café.",
  pills: [{ label: '1 Écrire son scénario' }, { label: '2 Réaliser sa mise en scène' }, { label: '3 Jouer' }],
  layout: 'trio',
  items: [
    {
      doc: 'formateur-livret',
      label: 'Le livret complet',
      name: 'Devenir formateur occasionnel',
      text: '68 pages : scènes, méthode, bonus FLE et précarité, boîte à outils.',
    },
    {
      doc: 'formateur-faq',
      label: 'La FAQ · version courte',
      name: '30 questions, 30 réponses',
      text: 'Les réponses essentielles, en 8 pages. Chaque réponse renvoie au livret complet pour aller plus loin.',
    },
  ],
};

export const autourDeLaTablePage: CollectionPageData = {
  path: '/autour-de-la-table',
  band: 'outils',
  eyebrow: 'Pôle Compétences · Service pédagogique',
  title: 'Autour de la table',
  subtitle: 'Animer un atelier numérique ou de conversation auprès de personnes étrangères, en précarité ou hébergées',
  pills: [{ label: 'Se préparer' }, { label: 'Accueillir' }, { label: 'Animer' }, { label: 'Durer' }],
  layout: 'trio',
  items: [
    {
      doc: 'benevole-guide',
      label: 'Guide du bénévole',
      name: 'Autour de la table',
      text: "36 pages : repères, posture, animation, situations délicates, idées d'ateliers, boîte à outils.",
    },
    {
      doc: 'benevole-faq',
      label: 'La FAQ du bénévole',
      name: '30 questions, 30 réponses',
      text: 'pour animer un atelier numérique ou de conversation auprès de personnes étrangères, en précarité ou hébergées',
    },
    {
      doc: 'benevole-participant',
      label: 'Guide du bénévole',
      name: 'Le participant devient formateur',
      text: 'Inverser les rôles : chacun a un savoir à transmettre. Français · Numérique · Emploi · avec les fiches participant à photocopier',
    },
  ],
};

interface AtelierSource {
  theme: 'francais' | 'numerique' | 'emploi';
  label: string;
  band: Band;
  atelier: string;
  title: string;
  accent: string;
  subtitle: string;
  level: string;
  cles: string;
  outils: string;
  outilsList: string;
  ateliers: string;
  carnet: string;
}

const ATELIERS: AtelierSource[] = [
  {
    theme: 'francais',
    label: 'Français',
    band: 'apprendre',
    atelier: 'Atelier de conversation',
    title: 'On parle',
    accent: 'français ?',
    subtitle: 'Pour pratiquer, oser, se tromper… ensemble.',
    level: 'Niveaux A1 à A2',
    cles: 'Ateliers de conversation · niveaux A1 à A2',
    outils: 'Cartes, jeux et quiz pour les ateliers de conversation',
    outilsList: "Imagier · Loto · Dés · Jeux de rôle · Questions · Argent · Horloge · Jeu de l'oie · Quiz",
    ateliers: 'Ateliers de conversation animés par des bénévoles · à remettre au responsable du centre',
    carnet: 'Atelier de conversation · Français',
  },
  {
    theme: 'numerique',
    label: 'Numérique',
    band: 'outils',
    atelier: 'Atelier numérique',
    title: 'Le numérique',
    accent: 'sans stress',
    subtitle: 'Pas à pas, à son rythme, sans peur de se tromper.',
    level: 'Tous niveaux de français',
    cles: 'Ateliers numériques débutants · tous niveaux de français',
    outils: 'Cartes, jeux et quiz pour les ateliers numériques',
    outilsList: "Imagier · Clavier · Vrai ou arnaque · Vrai ou faux · Pas à pas · Mes données · Loto · Dés · Jeu de l'oie · Quiz",
    ateliers: 'Ateliers numériques animés par des bénévoles · à remettre au responsable du centre',
    carnet: 'Atelier numérique',
  },
  {
    theme: 'emploi',
    label: 'Emploi',
    band: 'emploi',
    atelier: 'Atelier emploi',
    title: 'Cap sur',
    accent: "l'emploi !",
    subtitle: 'Mon projet, mon CV, mon entretien : on avance ensemble.',
    level: 'Niveaux A1 à A2',
    cles: 'Ateliers emploi et français professionnel · niveaux A1 à A2',
    outils: 'Cartes, jeux et quiz pour les ateliers emploi',
    outilsList: "Imagier · Loto · Qualités · Compétences · Entretien · Offres · Sécurité · Contrats · CV puzzle · Jeu de l'oie · Quiz",
    ateliers: 'Ateliers emploi animés par des bénévoles · à remettre au responsable du centre',
    carnet: 'Atelier emploi',
  },
];

const atelierPath = (theme: string) => `/autour-de-la-table/${theme}`;

export const atelierPages: CollectionPageData[] = ATELIERS.map((a) => ({
  path: atelierPath(a.theme),
  band: a.band,
  eyebrow: `Autour de la table · ${a.atelier}`,
  title: a.title,
  accent: a.accent,
  subtitle: a.subtitle,
  pills: [{ label: a.level }, { label: '5 documents' }, { label: '93 pages au total' }],
  layout: 'grid',
  items: [
    { doc: `atelier-${a.theme}-cles`, label: 'Clés en main', name: '40 séances de deux heures, prêtes à animer', text: a.cles },
    { doc: `atelier-${a.theme}-outils`, label: 'Boîte à outils', name: a.outils, text: a.outilsList },
    { doc: `atelier-${a.theme}-classeur`, label: 'Classeur de suivi', name: 'Présences · Progression · Observation · Bilans', text: a.ateliers },
    {
      doc: `atelier-${a.theme}-carnet`,
      label: 'Carnet du participant',
      name: "Mon carnet d'atelier",
      text: a.carnet,
      hint: "Format A5 : pour l'imprimer à sa taille, choisissez « Taille réelle » dans la fenêtre d'impression.",
    },
    {
      doc: `atelier-${a.theme}-affiche`,
      label: 'Affiche',
      name: 'Gratuit · Ouvert à toutes et à tous',
      text: a.atelier,
      hint: "Les champs Avec, Quand, Heure, Où et Infos se remplissent dans le PDF avant l'impression.",
    },
  ],
}));

/** Les trois ateliers de la collection, illustrés par leur affiche. */
export const atelierCards: PageCard[] = ATELIERS.map((a) => ({
  to: atelierPath(a.theme),
  cover: `atelier-${a.theme}-affiche`,
  label: a.atelier,
  name: `${a.title} ${a.accent}`,
  text: a.subtitle,
}));

/** Liens de la page 18 vers les deux nouvelles pages. */
export const trainerCards: PageCard[] = [
  {
    to: '/autour-de-la-table',
    cover: 'benevole-guide',
    label: 'Guide du bénévole',
    name: 'Autour de la table',
    text: 'Animer un atelier numérique ou de conversation auprès de personnes étrangères, en précarité ou hébergées',
  },
  {
    to: '/devenir-formateur-occasionnel',
    cover: 'formateur-livret',
    label: 'Emmaüs Solidarité Compétences présente',
    name: 'Devenir formateur occasionnel',
    text: "Le film d'une journée de formation, de la première idée au dernier café.",
  },
];
