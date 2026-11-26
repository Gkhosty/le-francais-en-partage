import { Page } from '../components/Page';
import { PageLink } from '../components/PageLink';

export function P03MotService() {
  return (
    <Page n={3}>
      <div className="p03 wrap">
        <p className="eyebrow eyebrow--orange">Le mot du service pédagogique</p>
        <h1 className="title-xl">
          La langue, <em className="accent-orange">première des solidarités</em>
        </h1>
        <p className="p03__lead">
          Apprendre le français, c'est pouvoir se soigner, se loger, travailler, faire valoir ses droits et tisser des liens.
          C'est aussi, et surtout, devenir pleinement soi.
        </p>

        <div className="p03__cols">
          <div>
            <p>
              Au Pôle Compétences d'Emmaüs Solidarité, nos formations en présentiel sont gratuites, mais les places sont
              limitées. Beaucoup de personnes attendent une place, ou ne peuvent pas venir en cours aussi souvent qu'elles le
              voudraient.
            </p>
            <p>
              C'est pour elles que notre équipe a conçu ces cahiers : pour que personne ne reste à la porte. Ils permettent de
              travailler seul(e) ou accompagné(e), chez soi, dans une association ou en complément d'un cours.
            </p>
          </div>
          <div>
            <p>
              Tous les cahiers suivent le Cadre européen commun de référence pour les langues (CECRL). Ils partent de la vie
              réelle des adultes, avancent pas à pas et laissent une large place à l'image et au jeu.
            </p>
            <p>
              Ils sont <strong>libres de droit</strong> : chacun peut les télécharger, les imprimer et les partager
              gratuitement. Ce livret les présente tous pour aider chacun à trouver celui qui lui convient.
            </p>
          </div>
        </div>

        <ul className="pledges">
          <li>
            <strong>La langue est un droit,</strong>
            <span>pas un privilège.</span>
          </li>
          <li>
            <strong>Personne ne reste à la porte :</strong>
            <span>quand nos salles sont pleines, nos cahiers prennent le relais.</span>
          </li>
          <li>
            <strong>On part de la personne,</strong>
            <span>de son histoire, de ses projets.</span>
          </li>
        </ul>

        <section className="how-to">
          <h2>Comment utiliser ce livret ?</h2>
          <ol>
            <li>
              <strong>Je repère mon niveau</strong>
              <span>
                La page « Repères » (<PageLink n={5} />) aide à se situer, de l'entrée dans l'écrit au niveau B2.
              </span>
            </li>
            <li>
              <strong>Je choisis ma série</strong>
              <span>Chaque page présente une série : pour qui, ce que l'on y trouve, et chaque cahier.</span>
            </li>
            <li>
              <strong>Je demande mes cahiers</strong>
              <span>
                Écrivez-nous : nous vous envoyons les fichiers à télécharger ou à imprimer (<PageLink n={27} />).
              </span>
            </li>
          </ol>
        </section>

        <p className="p03__sign">
          <em>Le service pédagogique</em>
          <span>Pôle Compétences · Emmaüs Solidarité</span>
        </p>
      </div>
    </Page>
  );
}
