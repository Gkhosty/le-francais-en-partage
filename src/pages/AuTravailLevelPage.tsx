import type { ReactNode } from 'react';
import { ForWhom, Note, Tags } from '../components/Blocks';
import { Cover } from '../components/Cover';
import { DocActions } from '../components/DocActions';
import { Page } from '../components/Page';
import { SeriesHeader, type Pill } from '../components/SeriesHeader';

interface Book {
  doc: string;
  label: string;
  name: string;
  text: string;
  tags: string[];
}

interface Props {
  n: number;
  eyebrow: string;
  accent: string;
  subtitle: string;
  pills: Pill[];
  forWhom: string;
  content: string;
  books: Book[];
  stats: { value: string; text: [string, string] }[];
  note: ReactNode;
}

/** Pages 24 et 25 : Au travail ! A1 et A2. */
export function AuTravailLevelPage({ n, eyebrow, accent, subtitle, pills, forWhom, content, books, stats, note }: Props) {
  return (
    <Page n={n}>
      <SeriesHeader band="emploi" eyebrow={eyebrow} title="Au travail !" accent={accent} accentInline subtitle={subtitle} pills={pills} />
      <ForWhom forWhom={forWhom} content={content} />
      <ul className="trio wrap">
        {books.map((b) => (
          <li key={b.doc} className="trio__item">
            <Cover docId={b.doc} />
            <p className="cover-item__label">{b.label}</p>
            <h2 className="trio__name">{b.name}</h2>
            <p className="trio__text">{b.text}</p>
            <Tags items={b.tags} tone="rose" />
            <DocActions docId={b.doc} />
          </li>
        ))}
      </ul>
      <ul className="trio-stats wrap">
        {stats.map((s) => (
          <li key={s.value + s.text[0]}>
            <b>{s.value}</b>
            <span>
              {s.text[0]}
              <br />
              {s.text[1]}
            </span>
          </li>
        ))}
      </ul>
      <Note accent="orange">{note}</Note>
    </Page>
  );
}
