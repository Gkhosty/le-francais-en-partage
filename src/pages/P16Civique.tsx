import { ForWhom, Note, Tags } from '../components/Blocks';
import { Cover } from '../components/Cover';
import { DocActions } from '../components/DocActions';
import { Page } from '../components/Page';
import { PageLink } from '../components/PageLink';
import { SeriesHeader } from '../components/SeriesHeader';

const LANGUAGES = ['anglais', 'dari', 'pachto', 'espagnol', 'arabe', 'mandarin', 'ukrainien', 'russe', 'tigrigna', 'bengali'];

export function P16Civique() {
  return (
    <Page n={16}>
      <SeriesHeader
        band="examens"
        eyebrow="Préparer les examens · 04"
        title="Examen civique"
        subtitle="Réussir le test civique"
        pills={[{ label: 'Niveau A2' }, { label: '1 livret' }, { label: '92 pages au total' }]}
      />
      <ForWhom
        forWhom="Pour réviser seul(e) l'examen civique, avec des phrases très simples, des images et des jeux."
        content="Les cinq thèmes de l'examen, un chapitre par thème, une page « Comme à l'examen » à la fin de chaque chapitre et un examen blanc complet."
      />
      <section className="feature wrap">
        <Cover docId="civique" className="feature__cover" />
        <div className="feature__text">
          <p className="cover-item__label">Livret de révision</p>
          <h2 className="feature__title">Réussir le test civique</h2>
          <p className="feature__lead">Mon livret pour réviser seul(e), avec des images et des jeux.</p>
          <ul className="stats-inline">
            <li>
              <b>5</b> chapitres : les 5 thèmes de l'examen
            </li>
            <li>
              <b>10</b> langues d'aide pour les mots difficiles
            </li>
            <li>
              <b>1</b> examen blanc complet
            </li>
          </ul>
          <h3 className="eyebrow eyebrow--orange">Les langues d'aide</h3>
          <Tags items={LANGUAGES} tone="teal" />
          <DocActions docId="civique" />
        </div>
      </section>
      <Note accent="orange" lead={null}>
        Pour connaître le déroulement de l'examen civique et son utilité pour les démarches, lisez aussi le livret d'information «
        DELF A2 et examen civique » (<PageLink n={15} />).
      </Note>
    </Page>
  );
}
