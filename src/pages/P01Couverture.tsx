import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Page } from '../components/Page';
import { assetUrl, getDocument } from '../data/catalog';

/** Les 12 couvertures de la page 1, de gauche à droite et ligne par ligne, avec leur inclinaison. */
const MOSAIC: { img: string; doc: string; tilt: number; drop: boolean }[] = [
  { img: 'm01', doc: 'alpha-1', tilt: -2.5, drop: false },
  { img: 'm02', doc: 'a11-1', tilt: 0, drop: true },
  { img: 'm03', doc: 'dilf-1', tilt: 2.5, drop: false },
  { img: 'm04', doc: 'b1-1', tilt: -2.5, drop: true },
  { img: 'm05', doc: 'delfa1-1', tilt: 0, drop: false },
  { img: 'm06', doc: 'delfa2-1', tilt: 2.5, drop: true },
  { img: 'm07', doc: 'a1-1', tilt: -2.5, drop: false },
  { img: 'm08', doc: 'civique', tilt: 0, drop: true },
  { img: 'm09', doc: 'b2-1', tilt: 2.5, drop: false },
  { img: 'm10', doc: 'illettrisme-1', tilt: -2.5, drop: true },
  { img: 'm11', doc: 'jouer', tilt: 0, drop: false },
  { img: 'm12', doc: 'delfa1-3', tilt: 2.5, drop: true },
];

export function P01Couverture() {
  return (
    <Page n={1} tone="navy" footer={false}>
      <div className="cover-page">
        <div className="cover-page__sun" aria-hidden="true">
          <span className="cover-page__rays" />
          <span className="cover-page__disc" />
        </div>

        <div className="cover-page__top wrap">
          <Logo />
          <div className="cover-page__pole">
            <p className="cover-page__pole-name">Pôle compétences</p>
            <p className="cover-page__pole-service">Service pédagogique</p>
          </div>
        </div>

        <div className="cover-page__hero wrap">
          <p className="eyebrow cover-page__eyebrow">Lire · Écrire · Parler · Réussir</p>
          <h1 className="cover-page__title">
            Le français
            <em>en partage</em>
          </h1>
          <p className="cover-page__lead">Cahiers et outils libres pour apprendre, progresser et réussir ses examens</p>
          <ul className="cover-page__pills">
            <li>
              <b>67</b> cahiers, livrets et outils
            </li>
            <li>Libres de droit</li>
            <li>À télécharger ou à imprimer</li>
          </ul>
          {/* Ajout web validé : le test de niveau en point d'entrée du site. */}
          <Link to="/test-de-niveau" className="test-cta cover-page__test">
            <span aria-hidden="true">🎯</span> Faire le test de niveau
          </Link>
        </div>

        <ul className="mosaic wrap" aria-label="Quelques cahiers">
          {MOSAIC.map((m) => (
            <li key={m.img} className={m.drop ? 'mosaic__item mosaic__item--drop' : 'mosaic__item'} style={{ '--tilt': `${m.tilt}deg` } as React.CSSProperties}>
              <Link to={`/documents/${m.doc}`} aria-label={getDocument(m.doc)?.title}>
                <img src={assetUrl(`img/mosaic/${m.img}.webp`)} alt="" width={620} height={877} />
              </Link>
            </li>
          ))}
        </ul>

        <footer className="cover-page__footer">
          <div className="wrap cover-page__footer-inner">
            <address>
              <span className="cover-page__city">
                Paris 19<sup>e</sup>
              </span>
              Paris
            </address>
            <address>
              <span className="cover-page__city">Val-de-Marne</span>Ivry-sur-Seine
            </address>
            <a className="cover-page__web" href="https://competences.emmaus-solidarite.org" rel="noopener">
              competences.emmaus-solidarite.org
            </a>
          </div>
        </footer>
      </div>
    </Page>
  );
}
