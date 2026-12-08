import { Link } from 'react-router-dom';
import { Page } from '../components/Page';
import { PageLink } from '../components/PageLink';
import { pathOf } from '../data/booklet';

const LEVELS = [
  { lvl: 'Avant A1', cls: 'avant', quote: '« Je ne sais pas encore lire ni écrire, ou très peu. »', series: 'Illettrisme · Alphabétisation', prepare: null, n: 6 },
  { lvl: 'A1.1', cls: 'a11', quote: '« Je comprends et je dis quelques mots et phrases très simples sur moi. »', series: 'FLE A1.1', prepare: 'Préparer : DILF', n: 8 },
  { lvl: 'A1', cls: 'a1', quote: '« Je me présente, je pose des questions simples, je remplis un formulaire. »', series: 'FLE A1', prepare: 'Préparer : DELF A1', n: 9 },
  { lvl: 'A2', cls: 'a2', quote: '« Je me débrouille dans les situations du quotidien : courses, rendez-vous, travail. »', series: 'FLE A2', prepare: 'Préparer : DELF A2 · examen civique', n: 10 },
  { lvl: 'B1', cls: 'b1', quote: '« Je raconte, j\'explique, je donne mon avis. Je suis autonome dans la plupart des situations. »', series: 'FLE B1', prepare: null, n: 11 },
  { lvl: 'B2', cls: 'b2', quote: '« J\'argumente, je comprends l\'actualité, je travaille en français avec aisance. »', series: 'FLE B2', prepare: null, n: 12 },
];

export function P05Reperes() {
  return (
    <Page n={5}>
      <div className="p05 wrap">
        <p className="eyebrow eyebrow--orange">Repères</p>
        <h1 className="title-xl">
          Trouver <em className="accent-orange">son niveau</em>
        </h1>
        <p className="lead-muted">
          Les niveaux suivent le Cadre européen commun de référence pour les langues (CECRL). Lisez les phrases : la dernière qui
          vous ressemble indique votre niveau et la série de cahiers à choisir.
        </p>

        <ul className="levels">
          {LEVELS.map((l) => (
            <li key={l.lvl}>
              <Link to={pathOf(l.n)} className="level">
                <span className={`level__badge level__badge--${l.cls}`}>{l.lvl}</span>
                <span className="level__quote">{l.quote}</span>
                <span className="level__series">
                  <strong>{l.series}</strong>
                  {l.prepare && <span className="level__prepare">{l.prepare}</span>}
                </span>
                <span className="level__page">p. {l.n}</span>
              </Link>
            </li>
          ))}
        </ul>

        <section className="residence">
          <h2>Le niveau de français demandé pour les titres de séjour</h2>
          <dl>
            <div>
              <dt>A2</dt>
              <dd>Carte de séjour pluriannuelle</dd>
            </div>
            <div>
              <dt>B1</dt>
              <dd>Carte de résident</dd>
            </div>
            <div>
              <dt>B2</dt>
              <dd>Naturalisation</dd>
            </div>
          </dl>
          <p>
            Les règles peuvent évoluer : vérifiez toujours auprès de la préfecture ou sur le site officiel du service public. La
            fiche « Exigences de langue et examen civique » (<PageLink n={17} />) fait le point.
          </p>
        </section>

        <aside className="note note--orange note--flush">
          <p>
            <strong>Vous hésitez ? </strong>
            Les formateurs utilisent l'outil de repérage « Pré-diagnostic oral, écrit, lecture » (<PageLink n={18} />) pour
            orienter chaque personne.
          </p>
        </aside>

        {/* Ajout web : test de niveau en ligne, d'après le pré-diagnostic. */}
        <p className="p05__test">
          <Link to="/test-de-niveau" className="test-cta">
            <span aria-hidden="true">🎯</span> Faire le test de niveau en ligne
          </Link>
        </p>
      </div>
    </Page>
  );
}
