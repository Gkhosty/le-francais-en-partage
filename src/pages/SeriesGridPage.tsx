import { Note, NoteBox, ForWhom } from '../components/Blocks';
import { CoverItem } from '../components/CoverItem';
import { Page } from '../components/Page';
import { SeriesHeader } from '../components/SeriesHeader';
import type { GridSeries } from '../data/series';

/** Pages de série à grille de couvertures : 6 à 15, 17 et 18. */
export function SeriesGridPage({ series }: { series: GridSeries }) {
  const accent = series.accent2 ?? 'yellow';
  const five = series.items.length === 5;
  return (
    <Page n={series.n}>
      <SeriesHeader
        band={series.band}
        eyebrow={series.eyebrow}
        title={series.title}
        accent={series.accent}
        subtitle={series.subtitle}
        pills={series.pills}
      />
      <ForWhom forWhom={series.forWhom} content={series.content} />
      <section className={`cover-grid wrap ${five ? 'cover-grid--five' : ''}`} aria-label="Les cahiers">
        {series.items.map((item) => (
          <CoverItem key={item.doc} docId={item.doc} label={item.label} name={item.name} size={five ? 'md' : 'lg'} />
        ))}
        {series.noteBox && <NoteBox accent={accent}>{series.noteBox}</NoteBox>}
      </section>
      {series.note && <Note accent={accent}>{series.note}</Note>}
      {series.extra}
    </Page>
  );
}
