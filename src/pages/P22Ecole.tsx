import { ForWhom, Note, Tags } from '../components/Blocks';
import { Cover } from '../components/Cover';
import { DocActions } from '../components/DocActions';
import { Page } from '../components/Page';
import { SeriesHeader } from '../components/SeriesHeader';

const BOOKS = [
  {
    doc: 'ecole-guide',
    label: 'Livret 1 · Le guide',
    title: "Comprendre l'école",
    text: "L'inscription, les personnes de l'école, les règles et la laïcité, le bulletin, le harcèlement, le handicap, l'orientation, les aides.",
    tags: ['Sommaire', 'Index des questions', 'Numéros utiles', 'Sigles'],
  },
  {
    doc: 'ecole-carnet',
    label: 'Livret 2 · Le carnet de bord',
    title: 'Mon carnet de bord',
    text: "L'emploi du temps de 8 h à 18 h, les professeurs, le calendrier des 10 mois, les rendez-vous, le bulletin, le suivi de chaque jour.",
    tags: ['À remplir', 'Un enfant par carnet', 'Renvois vers le guide'],
  },
];

export function P22Ecole() {
  return (
    <Page n={22}>
      <SeriesHeader
        band="ecole"
        eyebrow="Les parents et l'école · Nouveau"
        title="L'école en France"
        subtitle="Comprendre et suivre son enfant, de la maternelle au lycée"
        pills={[{ label: 'Niveau A1' }, { label: '2 livrets' }, { label: '68 pages au total' }]}
      />
      <ForWhom
        forWhom="Pour les parents qui découvrent l'école française et apprennent le français : savoir à qui parler, quoi signer, comment suivre son enfant."
        content="Un guide pour comprendre et un carnet de bord pour agir, de septembre à juin. Titres et lexique traduits en 10 langues."
      />
      <ol className="steps steps--ecole wrap">
        {BOOKS.map((b) => (
          <li key={b.doc} className="step">
            <Cover docId={b.doc} />
            <div className="step__text">
              <p className="cover-item__label">{b.label}</p>
              <h2 className="step__title step__title--lg">{b.title}</h2>
              <p className="step__desc">{b.text}</p>
              <Tags items={b.tags} tone="blue" />
              <DocActions docId={b.doc} />
            </div>
          </li>
        ))}
      </ol>
      <Note accent="orange">
        Les deux livrets vont ensemble : le carnet de bord renvoie aux pages du guide. Ils sont prévus pour les parents seuls, mais
        aussi pour les ateliers OEPRE, les centres sociaux et les associations.
      </Note>
    </Page>
  );
}
