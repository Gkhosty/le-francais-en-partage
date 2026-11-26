import { ParcoursPage } from './ParcoursPage';

export function P26ParcoursEmploi() {
  return (
    <ParcoursPage
      n={26}
      band="emploi"
      eyebrow="Le français et l'emploi · 03"
      title="Mon parcours"
      accent="vers l'emploi"
      accentInline
      subtitle="Du premier atelier à la candidature"
      pills={[{ label: 'A1 – A2' }, { label: '6 livrets' }, { label: "Dans l'ordre" }]}
      intro="Lisez les phrases : celle qui vous ressemble indique par où commencer. On peut ensuite avancer d'une étape à l'autre, à son rythme."
      steps={[
        { quote: "« Je parle un peu français. Je veux faire mes premiers pas vers l'emploi. »", title: 'Au travail ! A1', sub: 'Ateliers et boîte à outils', ref: 'p. 24', target: 24 },
        { quote: '« Je veux garder la trace de mon parcours et préparer mes rendez-vous. »', title: 'Mon carnet', sub: 'Livret 3, A1 ou A2', ref: 'p. 24-25', target: 24 },
        { quote: '« Je me débrouille. Je veux comprendre une offre et postuler. »', title: 'Au travail ! A2', sub: 'Ateliers et boîte à outils', ref: 'p. 25', target: 25 },
        { quote: '« Je dois faire mes démarches en ligne : France Travail, CAF… »', title: 'Clic par clic', sub: "Cahier d'activités A1", ref: 'p. 19', target: 19 },
        { quote: '« Je veux un diplôme de français. »', title: 'DILF, DELF A1, DELF A2', sub: 'Préparer les examens', ref: 'p. 13-15', target: 13 },
      ]}
      trainers={
        <>
          Les livrets <mark>Les ateliers</mark> et <mark>La boîte à outils</mark> sont pensés pour des formateurs emploi{' '}
          <mark>non spécialistes du FLE</mark> : chaque atelier est décrit pas à pas, avec tout son matériel.
        </>
      }
      aside={{
        title: 'Bon à savoir',
        text: 'Un dictionnaire en français facile aide le formateur à se faire comprendre. Le lexique des mots du travail est traduit en 10 langues.',
      }}
    />
  );
}
