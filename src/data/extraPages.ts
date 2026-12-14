/**
 * Pages ajoutées au site, hors du livret « Le français en partage » : elles présentent les documents pour les
 * bénévoles et les formateurs occasionnels. Elles n'ont pas de numéro et ne font pas partie de la suite
 * « page précédente / page suivante » du livret.
 */
export interface ExtraPage {
  path: string;
  /** Intitulé court, pour le titre de l'onglet et le lien « retour » des fiches. */
  label: string;
  /** Titre central du pied de page, repris des PDF de la collection. */
  footerTitle: string;
}

export const extraPages: readonly ExtraPage[] = [
  { path: '/devenir-formateur-occasionnel', label: 'Devenir formateur occasionnel', footerTitle: 'Devenir formateur occasionnel' },
  { path: '/autour-de-la-table', label: 'Autour de la table', footerTitle: 'Autour de la table' },
  { path: '/autour-de-la-table/francais', label: 'Autour de la table · Français', footerTitle: 'Autour de la table' },
  { path: '/autour-de-la-table/numerique', label: 'Autour de la table · Numérique', footerTitle: 'Autour de la table' },
  { path: '/autour-de-la-table/emploi', label: 'Autour de la table · Emploi', footerTitle: 'Autour de la table' },
];

export function extraPage(path: string): ExtraPage {
  const page = extraPages.find((p) => p.path === path);
  if (!page) throw new Error(`Page absente : ${path}`);
  return page;
}
