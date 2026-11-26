import { ForWhom, Note } from '../components/Blocks';
import { Cover } from '../components/Cover';
import { DocActions } from '../components/DocActions';
import { Page } from '../components/Page';
import { SeriesHeader } from '../components/SeriesHeader';

const COURSE = [
  { doc: 'ia-stagiaire', label: 'Livret du stagiaire', name: "Comprendre et utiliser l'IA" },
  { doc: 'ia-reference', label: 'Livret de référence', name: "Cours : comprendre et utiliser l'IA" },
];

const DAILY = [
  { doc: 'ia-tome1', label: 'Tome 1', name: 'Le manuel pratique' },
  { doc: 'ia-tome2', label: 'Tome 2 · Fiches 1 à 43', name: 'Logement, santé, papiers, travail' },
  { doc: 'ia-tome3', label: 'Tome 3 · Fiches 44 à 90', name: 'Courses, banque, droits, urgences' },
  { doc: 'ia-textes', label: 'Accompagnement', name: 'Les textes à lire à voix haute' },
];

function Book({ doc, label, name }: { doc: string; label: string; name: string }) {
  return (
    <div className="book">
      <Cover docId={doc} />
      <p className="cover-item__label">{label}</p>
      <h3 className="book__name">{name}</h3>
      <DocActions docId={doc} />
    </div>
  );
}

export function P20IA() {
  return (
    <Page n={20}>
      <SeriesHeader
        band="numerique"
        eyebrow="Le numérique et l'IA · 02"
        title="L'intelligence artificielle"
        subtitle="Comprendre l'IA en cours, puis l'utiliser seul(e) au quotidien"
        pills={[{ label: 'A1 – A2' }, { label: '6 livrets' }, { label: '328 pages au total' }]}
      />
      <ForWhom
        forWhom="Pour les adultes de niveau A1 – A2, parfois peu lecteurs, qui veulent comprendre l'IA et s'en servir dans la vie de tous les jours, sans se mettre en danger. Et pour leurs formateurs."
        content="Deux livrets pour comprendre l'IA en cours, puis 90 fiches pratiques : un texte prêt à copier, une version à dire au micro, les gestes de sécurité. Consignes traduites en 12 langues."
      />

      <section className="ia-block wrap">
        <h2 className="ia-block__title">
          <span className="ia-block__num">1</span> Comprendre et utiliser l'IA <em>en cours, pas à pas</em>
        </h2>
        <div className="ia-block__course">
          <div className="ia-block__books ia-block__books--two">
            {COURSE.map((b) => (
              <Book key={b.doc} {...b} />
            ))}
          </div>
          <ul className="ia-block__list">
            <li>Ce qu'est l'IA, avec des mots simples</li>
            <li>Comment lui poser une question</li>
            <li>Les précautions à prendre</li>
            <li>Un support pour faire cours, avec des schémas</li>
          </ul>
        </div>
      </section>

      <section className="ia-block wrap">
        <h2 className="ia-block__title">
          <span className="ia-block__num">2</span> L'IA au quotidien <em>90 fiches pour ChatGPT, Le Chat, Gemini…</em>
        </h2>
        <div className="ia-block__books ia-block__books--four">
          {DAILY.map((b) => (
            <Book key={b.doc} {...b} />
          ))}
        </div>
      </section>

      <Note accent="orange">
        On comprend en cours, puis on utilise l'IA seul(e) avec les fiches. Chaque fiche rappelle de ne jamais donner son mot de
        passe ni sa carte bancaire.
      </Note>
    </Page>
  );
}
