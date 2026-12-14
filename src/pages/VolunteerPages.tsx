import { Link } from 'react-router-dom';
import { Note } from '../components/Blocks';
import { atelierCards, atelierPages, autourDeLaTablePage, formateurPage, type CollectionPageData } from '../data/volunteers';
import { PageCards } from '../components/PageCards';
import { CollectionPage } from './CollectionPage';

const COLLECTION_TITLE = 'La collection « Autour de la table »';

export function FormateurPage() {
  return <CollectionPage data={formateurPage} />;
}

export function AutourDeLaTablePage() {
  return (
    <CollectionPage data={autourDeLaTablePage}>
      <PageCards
        title={COLLECTION_TITLE}
        intro="Clés en main · Boîtes à outils · Classeurs de suivi · Affiches et carnets du participant · Français · Numérique · Emploi"
        cards={atelierCards}
      />
      <Note accent="orange" lead="Pour aller plus loin :">
        Le guide « <Link to={formateurPage.path}>Devenir formateur occasionnel</Link> », si vous souhaitez aller plus loin
        dans l'animation.
      </Note>
      <p className="collection-quote wrap">Chaque semaine, autour d'une table, quelqu'un apprend un mot, un geste, une confiance.</p>
    </CollectionPage>
  );
}

export function AtelierPage({ data }: { data: CollectionPageData }) {
  return (
    <CollectionPage data={data}>
      <PageCards title={COLLECTION_TITLE} cards={atelierCards} current={data.path} />
      <Note accent="orange" lead={null}>
        <Link to={autourDeLaTablePage.path}>Le guide et la FAQ du bénévole · Le participant devient formateur</Link>
      </Note>
    </CollectionPage>
  );
}

export const volunteerRoutes = [
  { path: formateurPage.path, element: <FormateurPage /> },
  { path: autourDeLaTablePage.path, element: <AutourDeLaTablePage /> },
  ...atelierPages.map((data) => ({ path: data.path, element: <AtelierPage data={data} /> })),
];
