import { Page } from '../components/Page';

export function P27Obtenir() {
  return (
    <Page n={27}>
      <div className="p27 wrap">
        <p className="eyebrow eyebrow--orange">Obtenir les cahiers</p>
        <h1 className="title-xl">
          Tous les cahiers sont <em className="accent-orange">en accès libre</em>
        </h1>
        <p className="lead-muted">
          Les cahiers, livrets et outils présentés dans ce livret sont libres de droit. Vous pouvez les télécharger, les imprimer et
          les partager gratuitement, pour vous, pour vos apprenants ou pour votre structure.
        </p>

        <section className="contact-box">
          <p>Pour recevoir les fichiers, écrivez-nous :</p>
          <a className="contact-box__mail" href="mailto:contact-competences@emmaus.asso.fr">
            contact-competences@emmaus.asso.fr
          </a>
          <p className="contact-box__hint">Indiquez simplement les séries ou les cahiers qui vous intéressent.</p>
        </section>

        <ul className="three-cols">
          <li>
            <h2 className="eyebrow eyebrow--orange">À télécharger</h2>
            <p>Les fichiers sont au format PDF, prêts à lire sur ordinateur, tablette ou téléphone.</p>
          </li>
          <li>
            <h2 className="eyebrow eyebrow--orange">À imprimer</h2>
            <p>Les cahiers sont prévus pour une impression en livret. Ils peuvent aussi être imprimés page par page.</p>
          </li>
          <li>
            <h2 className="eyebrow eyebrow--orange">À partager</h2>
            <p>Merci de diffuser les cahiers gratuitement, sans les modifier, en citant Emmaüs Solidarité Compétences.</p>
          </li>
        </ul>

        <section className="meet">
          <h2 className="eyebrow eyebrow--orange">Nous rencontrer</h2>
          <div className="meet__cols">
            <address>
              <strong>
                Paris 19<sup>e</sup>
              </strong>
              11 rue Louise Thuliez
              <br />
              75019 Paris
            </address>
            <address>
              <strong>Val-de-Marne</strong>4 rue de la Baignade
              <br />
              94200 Ivry-sur-Seine
            </address>
            <address>
              <strong>Sur le web</strong>
              <a href="https://competences.emmaus-solidarite.org" rel="noopener">
                competences.emmaus-solidarite.org
              </a>
              <br />
              <a href="tel:+33140092021">01 40 09 20 21</a>
            </address>
          </div>
        </section>

        <blockquote className="quote-yellow">
          <strong>Parce que la langue est la première des solidarités :</strong>
          <em>celle qui ouvre toutes les autres.</em>
        </blockquote>

        <p className="p27__small">
          Nos formations en présentiel sont gratuites et non rémunérées. Les places sont limitées et l'entrée se fait après un test
          de positionnement.
        </p>
      </div>
    </Page>
  );
}
