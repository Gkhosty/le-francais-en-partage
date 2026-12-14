import { Link } from 'react-router-dom';
import { Page } from '../components/Page';
import { pathOf } from '../data/booklet';
import { assetUrl, coverUrl } from '../data/catalog';

interface Row {
  n: number;
  name: string;
  desc: string;
  mini?: string[];
  isNew?: boolean;
}

interface Group {
  key: string;
  title: string;
  subtitle: string;
  rows: Row[];
}

const GROUPS: Group[] = [
  {
    key: 'apprendre',
    title: 'Apprendre le français',
    subtitle: "De l'entrée dans l'écrit au niveau B2",
    rows: [
      { n: 6, name: 'Illettrisme', desc: 'Mon année pour lire et écrire', mini: ['illettrisme'] },
      { n: 7, name: 'Alphabétisation', desc: "Entrer dans l'écrit", mini: ['alpha'] },
      { n: 8, name: 'FLE A1.1', desc: "Mon livret d'autonomie", mini: ['a11'] },
      { n: 9, name: 'FLE A1', desc: "Mon livret d'autonomie", mini: ['a1'] },
      { n: 10, name: 'FLE A2', desc: "Mon livret d'autonomie", mini: ['a2'] },
      { n: 11, name: 'FLE B1', desc: 'Objectif B1 en autonomie', mini: ['b1'] },
      { n: 12, name: 'FLE B2', desc: 'Objectif B2 en autonomie', mini: ['b2'] },
    ],
  },
  {
    key: 'examens',
    title: 'Préparer les examens',
    subtitle: 'DILF, DELF et examen civique',
    rows: [
      { n: 13, name: 'DILF', desc: 'Objectif DILF', mini: ['dilf'] },
      { n: 14, name: 'DELF A1', desc: 'Objectif DELF A1 en autonomie', mini: ['delfa1'] },
      { n: 15, name: 'DELF A2', desc: 'Objectif DELF A2', mini: ['delfa2'] },
      { n: 16, name: 'Examen civique', desc: 'Réussir le test civique', mini: ['civique'] },
    ],
  },
  {
    key: 'outils',
    title: 'Les outils',
    subtitle: "Pour apprendre, s'informer, former et accompagner",
    rows: [
      { n: 17, name: "Pour apprendre et s'informer", desc: '4 outils', mini: ['outils-apprendre'] },
      { n: 18, name: 'Pour former et accompagner', desc: '4 outils', mini: ['outils-former'] },
    ],
  },
  {
    key: 'numerique',
    title: "Le numérique et l'IA",
    subtitle: "Du premier clic à l'intelligence artificielle",
    rows: [
      { n: 19, name: 'Le numérique pas à pas', desc: '3 outils', mini: ['numerique'] },
      { n: 20, name: "L'intelligence artificielle", desc: '6 livrets', mini: ['ia'], isNew: true },
      { n: 21, name: 'Mon parcours numérique', desc: 'par où commencer ?' },
    ],
  },
  {
    key: 'ecole',
    title: "Les parents et l'école",
    subtitle: 'Comprendre et suivre son enfant',
    rows: [{ n: 22, name: "L'école en France", desc: '2 livrets', mini: ['ecole'], isNew: true }],
  },
  {
    key: 'emploi',
    title: "Le français et l'emploi",
    subtitle: 'Ateliers emploi et français, du A1 au A2',
    rows: [
      { n: 24, name: 'Au travail ! A1', desc: "Premiers pas vers l'emploi · 3 livrets", mini: ['travail-a1-1', 'travail-a1-2', 'travail-a1-3'], isNew: true },
      { n: 25, name: 'Au travail ! A2', desc: 'Gagner en autonomie · 3 livrets', mini: ['travail-a2-1', 'travail-a2-2', 'travail-a2-3'], isNew: true },
      { n: 26, name: "Mon parcours vers l'emploi", desc: 'par où commencer ?' },
    ],
  },
];

interface ExtraRow {
  to: string;
  name: string;
  desc: string;
  covers?: string[];
}

/** Pages ajoutées par le site, hors livret : elles n'ont pas de numéro de page. */
const EXTRA_ROWS: ExtraRow[] = [
  { to: '/devenir-formateur-occasionnel', name: 'Devenir formateur occasionnel', desc: 'Livret complet et FAQ', covers: ['formateur-livret', 'formateur-faq'] },
  { to: '/autour-de-la-table', name: 'Autour de la table', desc: 'Guide du bénévole, FAQ, Le participant devient formateur', covers: ['benevole-guide', 'benevole-faq', 'benevole-participant'] },
  { to: '/autour-de-la-table/francais', name: 'Atelier de conversation', desc: 'On parle français ?', covers: ['atelier-francais-cles', 'atelier-francais-outils', 'atelier-francais-affiche'] },
  { to: '/autour-de-la-table/numerique', name: 'Atelier numérique', desc: 'Le numérique sans stress', covers: ['atelier-numerique-cles', 'atelier-numerique-outils', 'atelier-numerique-affiche'] },
  { to: '/autour-de-la-table/emploi', name: 'Atelier emploi', desc: "Cap sur l'emploi !", covers: ['atelier-emploi-cles', 'atelier-emploi-outils', 'atelier-emploi-affiche'] },
];

/** Examens blancs en ligne, sous « Préparer les examens ». */
const EXAM_ROWS: ExtraRow[] = [
  { to: '/examen-blanc/b1', name: 'Examen blanc DELF B1', desc: 'Entraînement en ligne · 4 épreuves' },
  { to: '/examen-blanc/b2', name: 'Examen blanc DELF B2', desc: 'Entraînement en ligne · 4 épreuves' },
];

/** Pages ajoutées rangées sous une ligne du livret : numéro de la ligne → pages. */
const SUB_ROWS: Record<number, { label: string; rows: ExtraRow[] }> = {
  16: { label: 'Examens blancs en ligne, hors livret', rows: EXAM_ROWS },
  18: { label: 'Pages ajoutées au site, hors livret', rows: EXTRA_ROWS },
};

/** Ligne d'une page ajoutée : pas de numéro de page, une flèche à la place. */
function ExtraLine({ row }: { row: ExtraRow }) {
  return (
    <Link to={row.to} className="toc__line">
      <span className="toc__label">
        <strong>{row.name}</strong> <span className="toc__desc">{row.desc}</span>
        {row.covers?.map((id) => (
          <img key={id} className="toc__mini" src={coverUrl(id)} alt="" loading="lazy" />
        ))}
        <span className="badge-new">Nouveau</span>
      </span>
      <span className="toc__dots" aria-hidden="true" />
      <span className="toc__num" aria-hidden="true">
        →
      </span>
    </Link>
  );
}

function TocLine({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <Link to={pathOf(n)} className="toc__line">
      <span className="toc__label">{children}</span>
      <span className="toc__dots" aria-hidden="true" />
      <span className="toc__num">{n}</span>
    </Link>
  );
}

export function P04Sommaire() {
  return (
    <Page n={4}>
      <div className="p04 wrap">
        <p className="eyebrow eyebrow--orange">Sommaire</p>
        <h1 className="title-xl">Dans ce livret</h1>

        <nav className="toc" aria-label="Sommaire du livret">
          <ul className="toc__plain">
            <li>
              <TocLine n={3}>
                <strong>Le mot du service pédagogique</strong>
              </TocLine>
            </li>
            <li>
              <TocLine n={5}>
                <strong>Repères : trouver son niveau</strong>
              </TocLine>
            </li>
          </ul>

          {GROUPS.map((group) => (
            <section key={group.key} className={`toc__group toc__group--${group.key}`}>
              <h2>
                <span className="toc__group-title">{group.title}</span> <em>{group.subtitle}</em>
              </h2>
              <ul>
                {group.rows.map((row) => (
                  <li key={row.n}>
                    <TocLine n={row.n}>
                      <strong>{row.name}</strong> <span className="toc__desc">{row.desc}</span>
                      {row.mini?.map((m) => (
                        <img key={m} className="toc__mini" src={assetUrl(`img/mini/${m}.webp`)} alt="" loading="lazy" />
                      ))}
                      {row.isNew && <span className="badge-new">Nouveau</span>}
                    </TocLine>
                    {SUB_ROWS[row.n] && (
                      <ul className="toc__sub" aria-label={SUB_ROWS[row.n].label}>
                        {SUB_ROWS[row.n].rows.map((extra) => (
                          <li key={extra.to}>
                            <ExtraLine row={extra} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <ul className="toc__plain">
            <li>
              <TocLine n={27}>
                <strong>Obtenir les cahiers</strong>
              </TocLine>
            </li>
            <li>
              <TocLine n={28}>
                <strong>Le service pédagogique du Pôle Compétences</strong>
              </TocLine>
            </li>
          </ul>
        </nav>
      </div>
    </Page>
  );
}
