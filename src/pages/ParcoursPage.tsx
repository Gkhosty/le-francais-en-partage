import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Page } from '../components/Page';
import { SeriesHeader, type Band, type Pill } from '../components/SeriesHeader';
import { pathOf } from '../data/booklet';

export interface ParcoursStep {
  quote: string;
  title: string;
  /** Texte gris sous le titre, sans le renvoi de page. */
  sub: string;
  /** Renvoi affiché (« p. 19 », « p. 24-25 »…) et page de destination. */
  ref: string;
  target: number;
}

interface Props {
  n: number;
  band: Band;
  eyebrow: string;
  title: string;
  accent: string;
  accentInline?: boolean;
  subtitle: string;
  pills: Pill[];
  intro: string;
  steps: ParcoursStep[];
  trainers: ReactNode;
  aside: { title: string; text: ReactNode };
}

/** Pages « Mon parcours » (21 et 26) : une phrase par profil, renvoyant au bon livret. */
export function ParcoursPage({ n, band, eyebrow, title, accent, accentInline, subtitle, pills, intro, steps, trainers, aside }: Props) {
  return (
    <Page n={n}>
      <SeriesHeader band={band} eyebrow={eyebrow} title={title} accent={accent} accentInline={accentInline} subtitle={subtitle} pills={pills} />
      <section className="for-whom for-whom--single wrap">
        <div>
          <h2 className="eyebrow eyebrow--orange">Comment choisir ?</h2>
          <p>{intro}</p>
        </div>
      </section>
      <ol className={`parcours parcours--${band} wrap`}>
        {steps.map((step, i) => (
          <li key={step.title} className="parcours__row">
            <span className="parcours__num" aria-hidden="true">
              {i + 1}
            </span>
            <p className="parcours__quote">{step.quote}</p>
            <Link to={pathOf(step.target)} className="parcours__card">
              <strong>{step.title}</strong>
              <span>
                {step.sub} · {step.ref}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div className={`parcours-boxes parcours-boxes--${band} wrap`}>
        <aside className="parcours-boxes__trainers">
          <p className="eyebrow">Pour les formateurs</p>
          <p>{trainers}</p>
        </aside>
        <aside className="parcours-boxes__aside">
          <p className="eyebrow eyebrow--orange">{aside.title}</p>
          <p>{aside.text}</p>
        </aside>
      </div>
    </Page>
  );
}
