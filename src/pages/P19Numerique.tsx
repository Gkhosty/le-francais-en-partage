import { ForWhom, Note, Tags } from '../components/Blocks';
import { Cover } from '../components/Cover';
import { DocActions } from '../components/DocActions';
import { Page } from '../components/Page';
import { PageLink } from '../components/PageLink';
import { SeriesHeader } from '../components/SeriesHeader';

const STEPS = [
  {
    doc: 'mon-ordinateur',
    label: 'Étape 1 · Notice pas à pas',
    title: 'Mon ordinateur au quotidien',
    text: 'Allumer, cliquer, écrire, ouvrir une fenêtre, envoyer un message. Chaque mot technique est expliqué avec une image, comme une notice de montage.',
    tags: ['Grand débutant', "10 langues d'aide", 'Illustré'],
  },
  {
    doc: 'frello',
    label: 'Étape 2 · Livret multilingue A1',
    title: 'Frello pas à pas',
    text: "Comprendre la plateforme Frello de l'OFII et l'utiliser seul(e) pour apprendre le français : se connecter, choisir un exercice, avancer à son rythme.",
    tags: ['Apprendre seul(e)', 'Plusieurs langues', "Exemples d'exercices"],
  },
  {
    doc: 'clic-par-clic',
    label: "Étape 3 · Cahier d'activités A1",
    title: 'Clic par clic : les démarches numériques du quotidien',
    text: "Ameli, CAF, impôts, ANTS, Doctolib, FranceConnect, scanner un document : s'entraîner aux démarches en ligne, en sécurité.",
    tags: ['Accès aux droits', 'Plusieurs langues', 'Exercices'],
  },
];

export function P19Numerique() {
  return (
    <Page n={19}>
      <SeriesHeader
        band="numerique"
        eyebrow="Le numérique et l'IA · 01"
        title="Le numérique"
        accent="pas à pas"
        subtitle="Du premier clic aux démarches en ligne"
        pills={[{ label: 'Niveau A1' }, { label: '3 outils' }, { label: '128 pages au total' }]}
      />
      <ForWhom
        forWhom="Pour les adultes qui débutent avec un ordinateur ou un téléphone, et qui doivent apprendre ou faire leurs démarches en ligne."
        content="Trois livrets pour avancer dans l'ordre : apprivoiser l'ordinateur, apprendre le français seul(e) avec Frello, puis faire ses démarches sur les sites officiels."
      />
      <ol className="steps wrap">
        {STEPS.map((step) => (
          <li key={step.doc} className="step">
            <Cover docId={step.doc} className="cover--tall" />
            <div className="step__text">
              <p className="cover-item__label">{step.label}</p>
              <h2 className="step__title">{step.title}</h2>
              <p className="step__desc">{step.text}</p>
              <Tags items={step.tags} />
              <DocActions docId={step.doc} />
            </div>
          </li>
        ))}
      </ol>
      <Note accent="yellow">
        Ces trois livrets préparent à l'intelligence artificielle : quand on sait cliquer, copier et coller, on peut utiliser l'IA en
        sécurité (<PageLink n={20} />
        ).
      </Note>
    </Page>
  );
}
