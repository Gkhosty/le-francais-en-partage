/** Ordre des pages du livret : chaque page devient une route du site. */
export interface BookletPage {
  n: number;
  path: string;
  /** Intitulé court, pour la navigation et le titre de l'onglet. */
  label: string;
}

export const bookletPages: readonly BookletPage[] = [
  { n: 1, path: '/', label: 'Le français en partage' },
  { n: 2, path: '/ici-on-apprend', label: 'Ici, on apprend le français pour…' },
  { n: 3, path: '/le-mot-du-service-pedagogique', label: 'Le mot du service pédagogique' },
  { n: 4, path: '/sommaire', label: 'Sommaire' },
  { n: 5, path: '/reperes', label: 'Repères : trouver son niveau' },
  { n: 6, path: '/illettrisme', label: 'Illettrisme' },
  { n: 7, path: '/alphabetisation', label: 'Alphabétisation' },
  { n: 8, path: '/fle-a1-1', label: 'FLE A1.1' },
  { n: 9, path: '/fle-a1', label: 'FLE A1' },
  { n: 10, path: '/fle-a2', label: 'FLE A2' },
  { n: 11, path: '/fle-b1', label: 'FLE B1' },
  { n: 12, path: '/fle-b2', label: 'FLE B2' },
  { n: 13, path: '/dilf', label: 'DILF' },
  { n: 14, path: '/delf-a1', label: 'DELF A1' },
  { n: 15, path: '/delf-a2', label: 'DELF A2' },
  { n: 16, path: '/examen-civique', label: 'Examen civique' },
  { n: 17, path: '/outils-apprendre-et-s-informer', label: "Pour apprendre et s'informer" },
  { n: 18, path: '/outils-former-et-accompagner', label: 'Pour former et accompagner' },
  { n: 19, path: '/le-numerique-pas-a-pas', label: 'Le numérique pas à pas' },
  { n: 20, path: '/intelligence-artificielle', label: "L'intelligence artificielle" },
  { n: 21, path: '/mon-parcours-numerique', label: 'Mon parcours numérique' },
  { n: 22, path: '/ecole-en-france', label: "L'école en France" },
  { n: 23, path: '/au-travail', label: 'Au travail !' },
  { n: 24, path: '/au-travail-a1', label: 'Au travail ! premiers pas' },
  { n: 25, path: '/au-travail-a2', label: 'Au travail ! en autonomie' },
  { n: 26, path: '/mon-parcours-vers-l-emploi', label: "Mon parcours vers l'emploi" },
  { n: 27, path: '/obtenir-les-cahiers', label: 'Obtenir les cahiers' },
  { n: 28, path: '/service-pedagogique', label: 'Le service pédagogique du Pôle Compétences' },
];

export function pathOf(n: number): string {
  const page = bookletPages.find((p) => p.n === n);
  if (!page) throw new Error(`Page ${n} absente du livret`);
  return page.path;
}

export function pageByPath(path: string): BookletPage | undefined {
  return bookletPages.find((p) => p.path === path);
}
