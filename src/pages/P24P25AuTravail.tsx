import { PageLink } from '../components/PageLink';
import { AuTravailLevelPage } from './AuTravailLevelPage';

export function P24AuTravailA1() {
  return (
    <AuTravailLevelPage
      n={24}
      eyebrow="Le français et l'emploi · 01 · Nouveau"
      accent="premiers pas"
      subtitle="Ateliers emploi et français pour les apprenants débutants"
      pills={[{ label: 'Niveau A1' }, { label: '3 livrets' }, { label: '220 pages au total' }]}
      forWhom="Pour les adultes qui débutent en français et se préparent à l'emploi, accompagnés par des formateurs emploi, même non spécialistes du FLE."
      content="Des ateliers clés en main pour le formateur, une boîte à outils à photocopier et à découper, un carnet personnel pour l'apprenant."
      books={[
        { doc: 'travail-a1-ateliers', label: 'Livret 1 · Le formateur', name: 'Les ateliers', text: "17 ateliers emploi et français, pas à pas, avec une fiche d'animation pour chacun.", tags: ['17 fiches', 'Clés en main'] },
        { doc: 'travail-a1-outils', label: 'Livret 2 · Le matériel', name: 'La boîte à outils', text: '2 dictionnaires, 30 outils à photocopier et à découper, 17 affiches de phrases-clés.', tags: ['À photocopier', '10 langues'] },
        { doc: 'travail-a1-carnet', label: "Livret 3 · L'apprenant", name: 'Mon carnet', text: 'Mon parcours, mes atouts, mes rendez-vous, mes progrès.', tags: ['À remplir', 'CV à trous'] },
      ]}
      stats={[
        { value: '17', text: ['ateliers,', 'pas à pas'] },
        { value: '2', text: ['dictionnaires : français', 'facile et 10 langues'] },
        { value: '1', text: ['carnet pour suivre', 'chaque apprenant'] },
      ]}
      note="Les trois livrets vont ensemble : la boîte à outils réunit tout le matériel cité dans les fiches, et l'apprenant garde la trace de son parcours dans son carnet."
    />
  );
}

export function P25AuTravailA2() {
  return (
    <AuTravailLevelPage
      n={25}
      eyebrow="Le français et l'emploi · 02 · Nouveau"
      accent="en autonomie"
      subtitle="Comprendre, argumenter, postuler"
      pills={[{ label: 'Niveau A2' }, { label: '3 livrets' }, { label: '224 pages au total' }]}
      forWhom="Pour les adultes qui se débrouillent en français et veulent avancer seuls vers l'emploi : comprendre une offre, défendre leur projet, postuler."
      content="La même organisation qu'au niveau A1, avec des activités construites d'après le CECRL et le référentiel des compétences clés de l'ANLCI."
      books={[
        { doc: 'travail-a2-ateliers', label: 'Livret 1 · Le formateur', name: 'Les ateliers', text: "17 ateliers emploi et français pour gagner en autonomie, avec une fiche d'animation pour chacun.", tags: ['17 fiches', 'Clés en main'] },
        { doc: 'travail-a2-outils', label: 'Livret 2 · Le matériel', name: 'La boîte à outils', text: '2 dictionnaires, 30 outils à photocopier et à découper, 17 affiches de phrases-clés.', tags: ['À photocopier', '10 langues'] },
        { doc: 'travail-a2-carnet', label: "Livret 3 · L'apprenant", name: 'Mon carnet', text: 'Mon parcours, mes compétences, mon projet, mes candidatures, mes progrès vers le niveau A2.', tags: ['À remplir', 'Candidatures'] },
      ]}
      stats={[
        { value: '17', text: ['ateliers,', 'pas à pas'] },
        { value: '30', text: ['outils à photocopier', 'et à découper'] },
        { value: '17', text: ['affiches de', 'phrases-clés'] },
      ]}
      note={
        <>
          Cette série prend le relais du niveau A1. Pour valider son niveau par un diplôme, les cahiers « Objectif DELF A2 » sont
          présentés <PageLink n={15} />.
        </>
      }
    />
  );
}
