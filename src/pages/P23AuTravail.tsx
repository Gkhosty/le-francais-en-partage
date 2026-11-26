import { Cover } from '../components/Cover';
import { DocActions } from '../components/DocActions';
import { Logo } from '../components/Logo';
import { Page } from '../components/Page';

const LEVELS = [
  {
    key: 'a1',
    level: 'A1',
    title: "Premiers pas vers l’emploi",
    text: 'Pour des apprenants débutants, avec des formateurs non spécialistes du FLE.',
    books: [
      { doc: 'travail-a1-ateliers', n: 'Livret 1', name: 'Les ateliers', pages: '48 p.', desc: '17 fiches d’animation pour le formateur' },
      { doc: 'travail-a1-outils', n: 'Livret 2', name: 'La boîte à outils', pages: '132 p.', desc: 'Dictionnaires, outils à photocopier et à découper' },
      { doc: 'travail-a1-carnet', n: 'Livret 3', name: 'Mon carnet', pages: '40 p.', desc: 'Le carnet personnel de l’apprenant' },
    ],
  },
  {
    key: 'a2',
    level: 'A2',
    title: 'Gagner en autonomie',
    text: 'Comprendre, argumenter, postuler. D’après le CECRL et le référentiel de l’ANLCI.',
    books: [
      { doc: 'travail-a2-ateliers', n: 'Livret 1', name: 'Les ateliers', pages: '52 p.', desc: '17 fiches d’animation pour le formateur' },
      { doc: 'travail-a2-outils', n: 'Livret 2', name: 'La boîte à outils', pages: '132 p.', desc: 'Dictionnaires, outils à photocopier et à découper' },
      { doc: 'travail-a2-carnet', n: 'Livret 3', name: 'Mon carnet', pages: '40 p.', desc: 'Le carnet personnel de l’apprenant' },
    ],
  },
];

/** Page 23 : l'affiche de la collection « Au travail ! », insérée dans le livret (sans numéro de page). */
export function P23AuTravail() {
  return (
    <Page n={23} tone="paper" footer={false}>
      <div className="poster">
        <div className="poster__top wrap">
          <Logo className="logo-card--flat" />
          <p className="poster__collection">
            Pôle compétences
            <br />
            Collection 2026
          </p>
        </div>
        <div className="poster__hero wrap">
          <p className="eyebrow poster__eyebrow">Ateliers emploi et français</p>
          <h1 className="poster__title">
            Au travail <span>!</span>
          </h1>
          <p className="poster__lead">
            Six livrets pour accompagner les adultes vers l’emploi, <strong>du niveau A1 au niveau A2</strong> :<br />
            des ateliers clés en main, une boîte à outils, un carnet pour l’apprenant.
          </p>
          <hr className="poster__rule" />
        </div>

        {LEVELS.map((lvl) => (
          <section key={lvl.key} className={`poster__level poster__level--${lvl.key} wrap`}>
            <div className="poster__level-intro">
              <span className="poster__circle">{lvl.level}</span>
              <h2>{lvl.title}</h2>
              <p>{lvl.text}</p>
            </div>
            <ul className="poster__books">
              {lvl.books.map((b) => (
                <li key={b.doc}>
                  <Cover docId={b.doc} badge={false} />
                  <p className="poster__book-n">{b.n}</p>
                  <p className="poster__book-name">
                    <strong>{b.name}</strong>
                    <span>{b.pages}</span>
                  </p>
                  <p className="poster__book-desc">{b.desc}</p>
                  <DocActions docId={b.doc} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <ul className="poster__stats wrap">
          <li>
            <b>17</b> ateliers par niveau, pas à pas
          </li>
          <li>
            <b>2</b> dictionnaires : français facile et 10 langues
          </li>
          <li>
            <b>1</b> carnet pour suivre chaque apprenant
          </li>
        </ul>

        <footer className="poster__footer">
          <div className="wrap poster__footer-inner">
            <div>
              <p className="poster__footer-label">Pour obtenir les livrets</p>
              <a className="poster__mail" href="mailto:contact-competences@emmaus.asso.fr">
                contact-competences@emmaus.asso.fr
              </a>
              <a className="poster__web" href="https://www.emmaus-solidarite.org" rel="noopener">
                www.emmaus-solidarite.org
              </a>
            </div>
            <address>
              <strong>Paris</strong>
              11 rue Louise Thuliez
              <br />
              75019 Paris
            </address>
            <address>
              <strong>Ivry-sur-Seine</strong>4 rue de la Baignade
              <br />
              94200 Ivry-sur-Seine
            </address>
          </div>
        </footer>
      </div>
    </Page>
  );
}
