import { ParcoursPage } from './ParcoursPage';

export function P21ParcoursNumerique() {
  return (
    <ParcoursPage
      n={21}
      band="numerique"
      eyebrow="Le numérique et l'IA · 04"
      title="Mon parcours"
      accent="numérique"
      subtitle="Du premier clic à l'intelligence artificielle"
      pills={[{ label: 'Infra A1 – A2' }, { label: '9 livrets' }, { label: "Dans l'ordre" }]}
      intro="Lisez les phrases : celle qui vous ressemble indique le livret par lequel commencer. On peut ensuite avancer d'une étape à l'autre, à son rythme."
      steps={[
        { quote: "« Je n'ai jamais utilisé d'ordinateur. J'ai peur de mal faire. »", title: 'Mon ordinateur au quotidien', sub: 'Notice pas à pas', ref: 'p. 19', target: 19 },
        { quote: '« Je dois apprendre le français seul(e) sur Frello. »', title: 'Frello pas à pas', sub: 'Livret multilingue A1', ref: 'p. 19', target: 19 },
        { quote: '« Je dois faire mes démarches en ligne : CAF, Ameli, impôts… »', title: 'Clic par clic', sub: "Cahier d'activités A1", ref: 'p. 19', target: 19 },
        { quote: "« Je veux comprendre ce qu'est l'IA, en cours. »", title: "Comprendre et utiliser l'IA", sub: 'Livret du stagiaire', ref: 'p. 20', target: 20 },
        { quote: "« Je veux utiliser l'IA seul(e), pour ma vie de tous les jours. »", title: "L'IA au quotidien", sub: 'Tomes 1, 2 et 3', ref: 'p. 20', target: 20 },
      ]}
      trainers={
        <>
          Le livret de référence <mark>Cours : comprendre et utiliser l'IA</mark> (p. 20) et le livret{' '}
          <mark>Les textes à lire à voix haute</mark> (p. 20) aident à accompagner les personnes qui lisent peu.
        </>
      }
      aside={{
        title: 'Toujours en sécurité',
        text: 'Je cache mes informations avant une photo. Je ne donne jamais mon mot de passe. Je vérifie les choses importantes avec un professionnel.',
      }}
    />
  );
}
