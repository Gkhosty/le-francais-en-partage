import { bookletPages } from './booklet';
import { extraPage } from './extraPages';

/** Page où chaque document est présenté (pour le lien « retour ») : numéro de page du livret ou adresse d'une page ajoutée. */
const DOC_PAGE: Record<string, number | string> = {};
const assign = (page: number | string, ids: string[]) => ids.forEach((id) => (DOC_PAGE[id] ??= page));

assign(6, ['illettrisme-1', 'illettrisme-2', 'illettrisme-3', 'illettrisme-4']);
assign(7, ['alpha-1', 'alpha-2', 'alpha-3', 'alpha-4', 'alpha-entrainement']);
assign(8, ['a11-1', 'a11-2', 'a11-3', 'a11-4']);
assign(9, ['a1-1', 'a1-2', 'a1-3', 'a1-4']);
assign(10, ['a2-1', 'a2-2', 'a2-3', 'a2-4']);
assign(11, ['b1-1', 'b1-2', 'b1-3', 'b1-4']);
assign(12, ['b2-1', 'b2-2', 'b2-3', 'b2-4']);
assign(13, ['dilf-1', 'dilf-2', 'dilf-3', 'dilf-4', 'dilf-info']);
assign(14, ['delfa1-1', 'delfa1-2', 'delfa1-3', 'delfa1-4']);
assign(15, ['delfa2-1', 'delfa2-2', 'delfa2-3', 'delfa2-4', 'delfa2-info']);
assign(16, ['civique']);
assign(17, ['repertoire-idf', 'exigences', 'lexique-cuisine', 'lexique-cyclo']);
assign(18, ['prediagnostic', 'jouer', 'missions', 'inclusive']);
assign(19, ['mon-ordinateur', 'frello', 'clic-par-clic']);
assign(20, ['ia-stagiaire', 'ia-reference', 'ia-tome1', 'ia-tome2', 'ia-tome3', 'ia-textes']);
assign(22, ['ecole-guide', 'ecole-carnet']);
assign(24, ['travail-a1-ateliers', 'travail-a1-outils', 'travail-a1-carnet']);
assign(25, ['travail-a2-ateliers', 'travail-a2-outils', 'travail-a2-carnet']);
assign('/devenir-formateur-occasionnel', ['formateur-livret', 'formateur-faq']);
assign('/autour-de-la-table', ['benevole-guide', 'benevole-faq', 'benevole-participant']);
for (const theme of ['francais', 'numerique', 'emploi']) {
  assign(
    `/autour-de-la-table/${theme}`,
    ['cles', 'outils', 'classeur', 'carnet', 'affiche'].map((kind) => `atelier-${theme}-${kind}`),
  );
}

export interface DocumentHome {
  path: string;
  label: string;
}

export function pageOfDocument(id: string): DocumentHome | undefined {
  const page = DOC_PAGE[id];
  if (page === undefined) return undefined;
  if (typeof page === 'string') return extraPage(page);
  return bookletPages.find((p) => p.n === page);
}
