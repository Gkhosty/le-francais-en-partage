import type { ReactNode } from 'react';

export type Band = 'apprendre' | 'examens' | 'outils' | 'numerique' | 'ecole' | 'emploi';

export interface Pill {
  label: ReactNode;
}

interface Props {
  band: Band;
  eyebrow: ReactNode;
  title: ReactNode;
  /** Deuxième ligne du titre en italique (pages Outils, Numérique, Emploi). */
  accent?: ReactNode;
  /** Le texte en italique est sur la même ligne que le titre (Au travail ! premiers pas, Mon parcours vers l'emploi). */
  accentInline?: boolean;
  subtitle: ReactNode;
  pills: Pill[];
}

/** Bandeau coloré en haut des pages de série. La première pastille est pleine, les suivantes sont cerclées. */
export function SeriesHeader({ band, eyebrow, title, accent, accentInline = false, subtitle, pills }: Props) {
  return (
    <header className={`band band--${band}`}>
      <div className="band__inner wrap">
        <div className="band__text">
          <p className="eyebrow band__eyebrow">{eyebrow}</p>
          <h1 className="band__title">
            {title}
            {accent && accentInline && (
              <>
                {' '}
                <em className="band__accent band__accent--inline">{accent}</em>
              </>
            )}
          </h1>
          {accent && !accentInline && <p className="band__accent">{accent}</p>}
          <p className="band__subtitle">{subtitle}</p>
        </div>
        <ul className="band__pills" aria-label="En bref">
          {pills.map((pill, i) => (
            <li key={i} className={i === 0 ? 'pill pill--filled' : 'pill'}>
              {pill.label}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
