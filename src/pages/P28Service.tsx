import { Icon, type IconName } from '../components/Icon';
import { Logo } from '../components/Logo';
import { assetUrl } from '../data/catalog';
import { Page } from '../components/Page';

const HELLOS = [
  { t: 'Hola', c: 'coral' },
  { t: 'Azul', c: 'pink' },
  { t: '你好', c: 'white' },
  { t: 'ሰላም', c: 'white-sm' },
  { t: 'Bonjour', c: 'navy' },
  { t: 'Salam', c: 'teal' },
  { t: 'Jambo', c: 'yellow' },
  { t: 'Привет', c: 'violet' },
  { t: 'مرحبا', c: 'white', rtl: true },
  { t: 'Olá', c: 'white' },
  { t: 'Merhaba', c: 'blue' },
];

const PRACTICES = [
  { icon: 'message', tone: 'coral', title: 'Pédagogie active', text: 'Mises en situation et échanges : on apprend à partir de la vie réelle.' },
  { icon: 'mic', tone: 'pink', title: 'Théâtre et prise de parole', text: "La méthode JOUER et des ateliers d'articulation pour oser parler." },
  { icon: 'pin', tone: 'teal', title: 'Apprendre hors les murs', text: '100 missions dans le quartier pour pratiquer là où le français se parle.' },
  { icon: 'briefcase', tone: 'blue', title: "Cap sur l'emploi", text: "CV, entretiens, visites d'entreprises, vocabulaire des métiers." },
  { icon: 'heart', tone: 'violet', title: 'Pédagogie inclusive', text: 'Des activités et des supports adaptés à chaque personne.' },
  { icon: 'check', tone: 'orange', title: 'Évaluer et certifier', text: 'Positionnement, évaluation continue, préparation aux diplômes.' },
];

const TRAININGS = [
  { n: '01', title: 'Apprendre le français pour travailler', meta: 'Val-de-Marne · niveau A1 · français pro, DELF, théâtre, numérique, boxe éducative', hours: '277 h' },
  { n: '02', title: "Le français au service de l'intégration et de l'emploi", meta: 'Val-de-Marne · niveau A1 · numérique, théâtre, ateliers emploi', hours: '195 h' },
  { n: '03', title: 'TRIPTIK · français et numérique', meta: 'Île-de-France · A1.1 à A1 · accès aux droits, suivi de 6 mois', hours: '150 h' },
  { n: '04', title: 'Asile et cours de français', meta: 'Personnes hébergées à Paris · A1.1 à A1 · autonomie sociale', hours: '138 h' },
];

const STAFF = [
  {
    title: 'Le français au travail',
    tone: 'coral',
    items: [
      'Communiquer pour agir au travail',
      'Parcours linguistique pour une intégration réussie · options emploi, sport, culture',
      "Parcours linguistique à visée d'autonomie sociale",
      'Üni·es · Communiquer au travail',
      'Ateliers DILF A1.1',
    ],
  },
  {
    title: 'Accompagner et former',
    tone: 'teal',
    items: [
      "Accompagner vers l'emploi un public en précarité",
      'Animer des ateliers sociolinguistiques',
      'Préparer et animer une session de formation',
      'Comprendre et gérer les différences interculturelles',
      'Produire des écrits professionnels adaptés',
    ],
  },
  {
    title: 'Numérique au travail',
    tone: 'violet',
    items: ["S'initier à l'informatique", "Améliorer sa pratique de Word et d'Excel", 'Üni·es · Téléphone et ordinateur au travail'],
  },
];

const FREE = [
  { icon: 'door', text: 'Répondre à toutes les demandes' },
  { icon: 'book', text: 'Prolonger les cours' },
  { icon: 'shield', text: "S'armer face aux exigences" },
  { icon: 'globe', text: "S'ouvrir au monde" },
];

const ACCESS = [
  { icon: 'eye', label: 'Visuel', tone: 'blue' },
  { icon: 'ear', label: 'Auditif', tone: 'violet' },
  { icon: 'access', label: 'Moteur', tone: 'teal' },
  { icon: 'bulb', label: 'Cognitif', tone: 'orange' },
  { icon: 'smile', label: 'Psychique', tone: 'pink' },
  { icon: 'Aa', label: 'Troubles dys', tone: 'green' },
];

/** Page 28 : quatrième de couverture, le service pédagogique du Pôle Compétences. */
export function P28Service() {
  return (
    <Page n={28} tone="paper" footer={false}>
      <div className="p28">
        <div className="p28__top wrap">
          <Logo className="logo-card--flat" />
          <p className="p28__pole">
            <strong>Pôle Compétences</strong>
            <em>Service pédagogique</em>
          </p>
        </div>

        <section className="p28__hero wrap">
          <div className="p28__hero-text">
            <p className="eyebrow">Solidarité · Dignité · Émancipation</p>
            <h1>
              Apprendre le français,
              <br />
              <em>travailler,</em>
              <br />
              trouver sa place.
            </h1>
            <p>
              Ici, on apprend le français pour se soigner, se loger, faire valoir ses droits, tisser des liens, travailler…{' '}
              <strong>et devenir pleinement soi.</strong>
            </p>
            <p className="p28__hero-quote">
              <strong>Parce que la langue est la première des solidarités : </strong>
              <em>celle qui ouvre toutes les autres.</em>
            </p>
          </div>
          <ul className="hellos" aria-label="Bonjour dans plusieurs langues">
            {HELLOS.map((h) => (
              <li key={h.t} className={`hello hello--${h.c}`} dir={h.rtl ? 'rtl' : undefined}>
                {h.t}
              </li>
            ))}
          </ul>
        </section>

        <ul className="p28__pledges wrap">
          <li>
            <strong>La langue est un droit,</strong> pas un privilège.
          </li>
          <li>
            <strong>Personne ne reste à la porte :</strong> quand nos salles sont pleines, nos cahiers prennent le relais.
          </li>
          <li>
            <strong>On part de la personne,</strong> de son histoire, de ses projets.
          </li>
        </ul>

        <section className="p28__expertise wrap">
          <div className="p28__expertise-card">
            <p className="eyebrow">Notre expertise</p>
            <h2>
              Le FLE <em>&amp; le numérique</em>
            </h2>
            <p>Le français et le numérique, appris ensemble : communiquer, faire ses démarches, accéder à ses droits, trouver un emploi.</p>
          </div>
          <div className="p28__practices">
            <h2>
              Nos <em>pratiques</em>
            </h2>
            <ul>
              {PRACTICES.map((p) => (
                <li key={p.title}>
                  <span className={`dot-icon dot-icon--${p.tone}`}>
                    <Icon name={p.icon as IconName} />
                  </span>
                  <span>
                    <strong>{p.title}</strong>
                    {p.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="p28__trainings wrap">
          <h2>
            Nos formations <em>2026 – 2027</em>
          </h2>
          <div className="p28__trainings-cols">
            <div>
              <p className="eyebrow p28__dot">Pour les personnes accompagnées</p>
              <p className="p28__free">
                <strong>Formations gratuites et non rémunérées</strong> · en présentiel · places limitées, après tests de positionnement
              </p>
              <ol className="trainings">
                {TRAININGS.map((t) => (
                  <li key={t.n}>
                    <span className="trainings__n">{t.n}</span>
                    <span className="trainings__body">
                      <strong>{t.title}</strong>
                      {t.meta}
                    </span>
                    <span className="trainings__hours">{t.hours}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="eyebrow p28__dot">Pour les salarié·es</p>
              <div className="staff">
                <p className="staff__intro">Salarié·es d'Emmaüs Solidarité, du chantier d'insertion Üni·es et du champ social</p>
                <div className="staff__cols">
                  {STAFF.map((col) => (
                    <div key={col.title}>
                      <h3 className={`staff__title staff__title--${col.tone}`}>{col.title}</h3>
                      <ul>
                        {col.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="p28__free-access wrap">
          <div>
            <p className="eyebrow">En libre accès · Une philosophie de solidarité</p>
            <h2>
              Nos cahiers, <em>en complément des cours</em>
            </h2>
            <p>Des cahiers d'autonomie de l'alphabétisation au B2, conçus par l'équipe.</p>
          </div>
          <ul>
            {FREE.map((f) => (
              <li key={f.text}>
                <span className="free-icon">
                  <Icon name={f.icon as IconName} />
                </span>
                {f.text}
              </li>
            ))}
          </ul>
        </section>

        <section className="p28__access wrap">
          <div>
            <h2>Un accueil pour toutes et tous</h2>
            <p>Nous adaptons l'accueil, les formations et les supports à chaque situation de handicap. Parlons-en : 01 40 09 20 21.</p>
          </div>
          <ul>
            {ACCESS.map((a) => (
              <li key={a.label}>
                <span className={`dot-icon dot-icon--${a.tone} dot-icon--solid`}>
                  <Icon name={a.icon as IconName} />
                </span>
                {a.label}
              </li>
            ))}
          </ul>
        </section>

        <footer className="p28__footer">
          <div className="p28__stripe" aria-hidden="true" />
          <div className="wrap p28__footer-inner">
            <p>
              <strong>Pôle Compétences</strong>
              Emmaüs Solidarité
              <br />
              competences.emmaus-solidarite.org
            </p>
            <address>
              <span className="eyebrow">Paris 19e</span>
              11 rue Louise Thuliez
              <br />
              75019 Paris
            </address>
            <address>
              <span className="eyebrow">Val-de-Marne</span>4 rue de la Baignade
              <br />
              94200 Ivry-sur-Seine
            </address>
            <address>
              <span className="eyebrow">Nous contacter</span>
              <a href="mailto:contact-competences@emmaus.asso.fr">contact-competences@emmaus.asso.fr</a>
              <br />
              <a href="tel:+33140092021">01 40 09 20 21</a>
            </address>
            <img className="p28__qualiopi" src={assetUrl('img/qualiopi.webp')} alt="Qualiopi, processus certifié, République française" />
          </div>
        </footer>
      </div>
    </Page>
  );
}
