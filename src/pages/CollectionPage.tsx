import type { ReactNode } from 'react';
import { Cover } from '../components/Cover';
import { CoverItem } from '../components/CoverItem';
import { DocActions } from '../components/DocActions';
import { ExtraPageFrame } from '../components/Page';
import { SeriesHeader } from '../components/SeriesHeader';
import type { CollectionPageData } from '../data/volunteers';

/** Pages ajoutées pour les bénévoles et les formateurs occasionnels : bandeau, couvertures, puis compléments. */
export function CollectionPage({ data, children }: { data: CollectionPageData; children?: ReactNode }) {
  return (
    <ExtraPageFrame path={data.path}>
      <SeriesHeader
        band={data.band}
        eyebrow={data.eyebrow}
        title={data.title}
        accent={data.accent}
        subtitle={data.subtitle}
        pills={data.pills}
      />
      {data.layout === 'grid' ? (
        <section className="cover-grid cover-grid--five wrap" aria-label="Les documents">
          {data.items.map((item) => (
            <CoverItem key={item.doc} docId={item.doc} label={item.label} name={item.name} size="md">
              {item.text && <p className="cover-item__desc">{item.text}</p>}
              {item.hint && <p className="cover-item__hint">{item.hint}</p>}
            </CoverItem>
          ))}
        </section>
      ) : (
        <ul className={`trio trio--${data.items.length} wrap`} aria-label="Les documents">
          {data.items.map((item) => (
            <li key={item.doc} className="trio__item">
              <Cover docId={item.doc} />
              <p className="cover-item__label">{item.label}</p>
              <h2 className="trio__name">{item.name}</h2>
              {item.text && <p className="trio__text">{item.text}</p>}
              <DocActions docId={item.doc} />
            </li>
          ))}
        </ul>
      )}
      {children}
    </ExtraPageFrame>
  );
}
