/**
 * Examen blanc DELF B2, sujet 1.
 * Contenu original rédigé pour Le français en partage (textes, enregistrements et questions).
 * Personnes, lieux et organismes fictifs. Ce n'est pas un sujet officiel du DELF.
 */
import { c, lines, q, sp } from './helpers';
import type { Exam } from './types';

export const EXAM_B2: Exam = {
  level: 'B2',
  title: 'Examen blanc DELF B2',
  listening: {
    minutes: 30,
    exercises: [
      {
        id: 'co1',
        title: 'Exercice 1 · Un entretien',
        instruction: "Lisez les questions. Écoutez l'entretien deux fois. Choisissez la bonne réponse. 2 points par question.",
        documents: [
          {
            kind: 'audio',
            title: 'Quitter la grande ville ?',
            audio: {
              id: 'b2-co1',
              plays: 2,
              speakers: [sp('journaliste', 'Le journaliste', 'm'), sp('vasseur', 'Claire Vasseur', 'f')],
              segments: lines(
                ['journaliste', "Claire Vasseur, vous êtes géographe et vous venez de publier une enquête sur les citadins qui ont quitté les grandes villes pour s'installer dans des villes moyennes. On a beaucoup parlé d'un « exode urbain ». Vos travaux le confirment-ils ?"],
                ['vasseur', "Il faut nuancer. Le mot « exode » laisse penser à un départ massif, comme si les métropoles se vidaient. Ce n'est pas ce que nous avons observé. Les départs ont augmenté, c'est vrai, mais ils concernent surtout une catégorie bien précise : des cadres, souvent avec de jeunes enfants, dont le métier peut s'exercer à distance au moins deux ou trois jours par semaine."],
                ['journaliste', "Qu'est-ce qui les pousse à partir ?"],
                ['vasseur', "Le prix du logement, évidemment, revient dans presque tous les entretiens. Mais ce qui m'a frappée, c'est que l'argument financier n'est presque jamais avancé en premier. Les gens parlent d'abord de temps : le temps perdu dans les transports, le temps qu'ils ne passent pas avec leurs enfants. Le logement plus grand vient ensuite, comme une conséquence."],
                ['journaliste', 'Et une fois installés, sont-ils satisfaits ?'],
                ['vasseur', "Majoritairement, oui. Mais nous avons aussi rencontré des déceptions, et elles sont instructives. Plusieurs personnes ont sous-estimé l'importance de la voiture : dans beaucoup de villes moyennes, sans voiture, on est vite isolé. D'autres ont découvert que leur conjoint, lui, ne pouvait pas télétravailler et peinait à trouver un emploi sur place."],
                ['journaliste', 'Et les habitants de ces villes, comment perçoivent-ils ces nouveaux arrivants ?'],
                ['vasseur', "C'est plus ambivalent. Les commerçants et les élus s'en réjouissent plutôt : des écoles qui ne ferment pas, des commerces qui retrouvent des clients. Mais une partie des habitants s'inquiète de la hausse des loyers. Certains jeunes nous ont dit qu'ils ne pouvaient plus se loger dans la ville où ils avaient grandi."],
                ['journaliste', 'Selon vous, que devraient faire les pouvoirs publics ?'],
                ['vasseur', "Je me méfie des solutions toutes faites. Mais il me semble essentiel d'anticiper : construire des logements à prix modéré avant que les prix ne s'envolent, et développer les transports entre villes moyennes et métropoles. Sinon, on risque de déplacer le problème au lieu de le résoudre."],
              ),
            },
            questions: [
              q('b2-co1-1', "Selon Claire Vasseur, l'expression « exode urbain »…", ['décrit bien la réalité.', 'exagère le phénomène.', 'concerne surtout les retraités.'], 'B', 2),
              q('b2-co1-2', 'Les personnes qui partent sont surtout…', ['des cadres pouvant télétravailler une partie de la semaine.', 'des familles aux revenus modestes.', 'des étudiants.'], 'A', 2),
              q('b2-co1-3', "Qu'est-ce qui a surpris la chercheuse dans les entretiens ?", ["Le prix du logement n'est jamais mentionné.", "Les gens évoquent d'abord le manque de temps.", 'Tous les gens regrettent leur départ.'], 'B', 2),
              q('b2-co1-4', 'Parmi les déceptions citées, on trouve…', ['la difficulté du conjoint à trouver un emploi.', "le manque d'écoles.", 'le bruit.'], 'A', 2),
              q('b2-co1-5', 'Que recommande la chercheuse ?', ["Limiter l'arrivée de nouveaux habitants.", 'Anticiper en construisant des logements abordables et en développant les transports.', 'Généraliser le télétravail.'], 'B', 2),
            ],
          },
        ],
      },
      {
        id: 'co2',
        title: 'Exercice 2 · Une chronique radio',
        instruction: 'Lisez les questions. Écoutez la chronique deux fois. Choisissez la bonne réponse. 2 points par question.',
        documents: [
          {
            kind: 'audio',
            title: 'Le paradoxe de la seconde main',
            audio: {
              id: 'b2-co2',
              plays: 2,
              speakers: [sp('chroniqueur', 'Le chroniqueur', 'm')],
              segments: lines(
                ['chroniqueur', "Bonjour à tous. Cette semaine, je voudrais vous parler d'un paradoxe. Acheter des vêtements d'occasion n'a jamais été aussi à la mode. Les applications de revente se multiplient, les friperies ouvrent dans les centres-villes, et l'on présente souvent ce phénomène comme une victoire de l'écologie. Sur le papier, l'idée est excellente : prolonger la vie d'un vêtement, c'est éviter d'en fabriquer un neuf."],
                ['chroniqueur', "Seulement voilà : plusieurs observateurs remarquent que la seconde main ne remplace pas toujours l'achat de neuf. Elle s'y ajoute. Certains acheteurs revendent rapidement ce qu'ils viennent d'acquérir pour s'offrir autre chose, si bien que le rythme de consommation, lui, ne ralentit pas. Pire : savoir qu'on pourra revendre un vêtement peut déculpabiliser au moment d'acheter du neuf."],
                ['chroniqueur', "Faut-il pour autant jeter la pierre à la seconde main ? Certainement pas. Pour de nombreuses familles, c'est d'abord un moyen de s'habiller correctement à moindre coût, et ce n'est pas rien. Mais il faudrait cesser d'en faire une solution miracle. Le vêtement le plus écologique, rappelons-le, reste celui qu'on a déjà dans son armoire. À la semaine prochaine."],
              ),
            },
            questions: [
              q('b2-co2-1', 'Le chroniqueur parle d\'un « paradoxe » parce que…', ['la seconde main est à la mode mais coûte cher.', "la seconde main, présentée comme écologique, n'aide pas toujours à consommer moins.", 'les friperies ferment alors que la demande augmente.'], 'B', 2),
              q('b2-co2-2', 'Selon certains observateurs, la seconde main…', ["remplace complètement l'achat de neuf.", "s'ajoute souvent à l'achat de neuf.", 'fait baisser le prix du neuf.'], 'B', 2),
              q('b2-co2-3', 'Pourquoi la possibilité de revendre pose-t-elle problème ?', ["Elle donne bonne conscience au moment d'acheter du neuf.", "Elle fait perdre de l'argent.", 'Elle abîme les vêtements.'], 'A', 2),
              q('b2-co2-4', 'Quelle est la position du chroniqueur ?', ['Il condamne la seconde main.', "Il lui reconnaît un intérêt social mais refuse d'en faire une solution miracle.", "Il souhaite qu'elle soit encadrée par la loi."], 'B', 2),
              q('b2-co2-5', 'La conclusion du chroniqueur signifie que…', ['il faut acheter des vêtements plus solides.', "le meilleur choix est d'utiliser ce qu'on possède déjà.", 'il faut trier son armoire régulièrement.'], 'B', 2),
            ],
          },
        ],
      },
      {
        id: 'co3',
        title: 'Exercice 3 · Trois documents courts',
        instruction: 'Lisez les questions de chaque document. Vous entendrez chaque document une seule fois. 1 point par question.',
        documents: [
          {
            kind: 'audio',
            title: 'Document 1 · Message sur un répondeur',
            audio: {
              id: 'b2-co3a',
              plays: 1,
              speakers: [sp('lambert', 'Pierre Lambert', 'm')],
              segments: lines([
                'lambert',
                "Bonjour madame Roche, c'est Pierre Lambert, du service des ressources humaines. Je vous appelle au sujet de votre demande de formation. Votre dossier est complet, mais la commission qui devait se réunir jeudi a été reportée au 15. Je vous conseille de ne pas réserver tout de suite vos billets de train pour la session de Lyon : tant que la décision n'est pas prise, les frais ne pourraient pas vous être remboursés. Rappelez-moi si besoin.",
              ]),
            },
            questions: [
              q('b2-co3-1', 'Pourquoi Pierre Lambert appelle-t-il ?', ['Pour refuser la formation.', 'Pour annoncer que la décision est reportée.', 'Pour demander des documents manquants.'], 'B', 1),
              q('b2-co3-2', 'Il conseille à madame Roche…', ['de réserver ses billets rapidement.', "d'attendre avant de réserver.", 'de choisir une autre session.'], 'B', 1),
            ],
          },
          {
            kind: 'audio',
            title: "Document 2 · Flash d'information",
            audio: {
              id: 'b2-co3b',
              plays: 1,
              speakers: [sp('flash', 'La présentatrice', 'f')],
              segments: lines([
                'flash',
                "Dans l'actualité locale : la métropole a présenté hier son plan vélo. Il prévoit quarante kilomètres de nouvelles pistes cyclables d'ici quatre ans. Les associations de cyclistes saluent l'effort, mais jugent le calendrier trop lent. Les commerçants du centre-ville, eux, craignent la suppression de places de stationnement.",
              ]),
            },
            questions: [
              q('b2-co3-3', 'Comment les associations de cyclistes réagissent-elles ?', ['Elles sont satisfaites mais trouvent le rythme insuffisant.', 'Elles sont totalement opposées au plan.', 'Elles sont indifférentes.'], 'A', 1),
              q('b2-co3-4', "Les commerçants s'inquiètent…", ["d'une baisse du nombre de touristes.", 'de la disparition de places de stationnement.', 'du coût des travaux.'], 'B', 1),
            ],
          },
          {
            kind: 'audio',
            title: "Document 3 · Annonce d'un répondeur",
            audio: {
              id: 'b2-co3c',
              plays: 1,
              speakers: [sp('repondeur', 'Le répondeur', 'm')],
              segments: lines([
                'repondeur',
                "Vous êtes bien sur le répondeur de la médiathèque Aimé-Césaire. En raison de travaux de mise en accessibilité, l'établissement sera fermé du 3 au 28 février. Pendant cette période, les documents empruntés devront être rendus exclusivement dans la boîte de retour située à l'entrée de la mairie annexe. Les prêts en cours sont automatiquement prolongés.",
              ]),
            },
            questions: [
              q('b2-co3-5', 'Pendant les travaux, les usagers…', ['ne peuvent pas rendre leurs documents.', 'doivent rendre leurs documents à la mairie annexe.', 'doivent payer une pénalité de retard.'], 'B', 1),
            ],
          },
        ],
      },
    ],
  },
  reading: {
    minutes: 60,
    exercises: [
      {
        id: 'ce1',
        title: 'Exercice 1 · Un article informatif',
        instruction: "Lisez l'article et répondez. 2 points par question.",
        documents: [
          {
            kind: 'text',
            title: 'Dans les campagnes, les tiers-lieux réinventent la vie de village',
            blocks: [
              { text: "À Saint-Martin-des-Prés, 900 habitants, l'ancienne école fermée depuis dix ans a rouvert ses portes. On n'y fait plus classe, mais on y trouve désormais un espace de travail partagé, un atelier de réparation, une petite épicerie de produits locaux et, deux fois par semaine, une permanence pour aider aux démarches administratives. Ce type de lieu hybride, qu'on appelle « tiers-lieu », n'est ni tout à fait le domicile ni tout à fait le travail : c'est un troisième espace, où l'on vient autant pour travailler que pour rencontrer du monde." },
              { text: "Le projet est né d'un constat partagé par la mairie et un collectif d'habitants : le dernier café du village avait fermé, et beaucoup de nouveaux arrivants, venus avec leur ordinateur portable, travaillaient seuls chez eux. « Nous avions des gens qui habitaient ici sans vraiment y vivre », résume Jeanne Martel, l'une des fondatrices." },
              { text: "Le financement a combiné plusieurs sources : la commune a mis le bâtiment à disposition, une aide régionale a permis les travaux de rénovation, et les usagers paient un abonnement pour l'espace de travail. L'épicerie et l'atelier, en revanche, sont tenus par des bénévoles, ce qui reste la principale fragilité du projet. « Si deux ou trois personnes clés s'en vont, tout peut s'arrêter », reconnaît Jeanne Martel." },
              { text: "Au-delà des services, c'est le lien social que les habitants mettent en avant. Des retraités viennent apprendre à utiliser une tablette avec des étudiants en stage ; des artisans y rencontrent leurs futurs clients. Le maire, d'abord sceptique, est aujourd'hui convaincu : « Ce lieu a ramené de la vie au centre du village, alors que nous pensions l'avoir définitivement perdue. »" },
              { text: "Reste une question : ces tiers-lieux profitent-ils à tous ? Certains habitants de longue date disent ne pas s'y sentir à leur place, comme si le lieu avait été pensé d'abord pour les nouveaux venus. Conscients du risque, les fondateurs ont lancé des repas mensuels ouverts à tous et un conseil d'usagers où chacun peut proposer des activités." },
            ],
            note: 'Texte créé pour cet examen blanc. Le village et les personnes citées sont fictifs.',
            questions: [
              q('b2-ce1-1', 'Un « tiers-lieu » est défini comme…', ['un bureau réservé aux entreprises.', 'un espace hybride, entre domicile et travail, ouvert à la rencontre.', 'une nouvelle école de village.'], 'B', 2),
              q('b2-ce1-2', 'Le projet est né parce que…', ["l'école allait fermer.", 'le village manquait de lieux de rencontre et certains habitants travaillaient isolés.', 'la région voulait créer des emplois.'], 'B', 2),
              q('b2-ce1-3', 'La principale fragilité du projet est…', ['sa dépendance à quelques bénévoles.', "le prix de l'abonnement.", "l'état du bâtiment."], 'A', 2),
              q('b2-ce1-4', "L'attitude du maire a évolué…", ["de l'enthousiasme à la déception.", 'du scepticisme à la conviction.', "de l'opposition à l'indifférence."], 'B', 2),
              q('b2-ce1-5', "Face au sentiment d'exclusion de certains habitants, les fondateurs…", ['ont baissé les prix.', 'ont créé des moments et une instance ouverts à tous.', 'ont réservé certaines activités aux anciens habitants.'], 'B', 2),
            ],
          },
        ],
      },
      {
        id: 'ce2',
        title: 'Exercice 2 · Un texte argumentatif',
        instruction: 'Lisez le texte et répondez. 2 points par question.',
        documents: [
          {
            kind: 'text',
            title: 'Le vote obligatoire, une fausse bonne idée',
            byline: 'Par Marc Delorme, essayiste',
            blocks: [
              { text: "À chaque élection marquée par une forte abstention, la même proposition revient : rendre le vote obligatoire, comme c'est le cas en Belgique ou en Australie. L'argument est séduisant. Si chacun devait voter, les élus seraient enfin choisis par l'ensemble des citoyens, et non par une minorité. Je ne nie pas le problème : une démocratie où la moitié des électeurs reste chez soi est une démocratie fragilisée." },
              { text: "Mais l'obligation soigne le symptôme plutôt que la maladie. Le plus souvent, on ne s'abstient pas par paresse, mais parce qu'on ne se sent pas représenté, ou parce qu'on ne croit plus que son vote change quoi que ce soit. Contraindre ces citoyens à se rendre aux urnes, sous peine d'amende, ne leur redonnera pas confiance. Au mieux, on obtiendra davantage de votes blancs ; au pire, des votes de colère exprimés sans conviction." },
              { text: "Il y a plus grave. Le droit de vote est une liberté, et toute liberté inclut celle de ne pas l'exercer. S'abstenir peut être un message politique, certes maladroit, mais réel. En faire une infraction, c'est faire taire ce message au lieu de l'entendre." },
              { text: "Que faire, alors ? Plutôt que de punir les abstentionnistes, il faudrait leur donner des raisons de revenir : reconnaître enfin le vote blanc dans les résultats, faciliter les procurations, mieux associer les citoyens aux décisions locales entre deux élections. Ces réformes sont moins spectaculaires qu'une loi d'obligation. Elles ont pourtant un mérite : elles s'attaquent aux causes." },
            ],
            note: "Texte créé pour cet examen blanc. L'auteur est fictif.",
            questions: [
              q('b2-ce2-1', "L'auteur reconnaît que…", ["l'abstention n'est pas un vrai problème.", 'une forte abstention fragilise la démocratie.', 'le vote obligatoire a échoué partout.'], 'B', 2),
              q('b2-ce2-2', "Selon l'auteur, la plupart des abstentionnistes…", ['sont paresseux.', "ne se sentent pas représentés ou doutent de l'utilité de leur vote.", 'ne connaissent pas les candidats.'], 'B', 2),
              q('b2-ce2-3', "L'expression « soigner le symptôme plutôt que la maladie » signifie que le vote obligatoire…", ['agit sur les conséquences sans traiter les causes.', 'coûte trop cher.', 'est efficace à long terme.'], 'A', 2),
              q('b2-ce2-4', "Pour l'auteur, s'abstenir…", ['est toujours une faute.', "peut être une forme d'expression politique.", 'devrait être sanctionné.'], 'B', 2),
              q('b2-ce2-5', "Que propose l'auteur ?", ['Des amendes moins élevées.', 'Reconnaître le vote blanc et faciliter la participation.', 'Supprimer les élections locales.'], 'B', 2),
            ],
          },
        ],
      },
      {
        id: 'ce3',
        title: 'Exercice 3 · Attribuer un point de vue',
        fixedOrder: true,
        instruction:
          "Sur un forum, trois personnes répondent à la question : « Faut-il supprimer les devoirs à la maison ? » Lisez leurs réponses, puis indiquez quelle personne correspond à chaque affirmation. 1 point par question.",
        documents: [
          {
            kind: 'text',
            title: 'Faut-il supprimer les devoirs à la maison ?',
            blocks: [
              {
                title: 'Inès, enseignante en école primaire',
                text: "« Je ne donne presque plus de devoirs écrits. J'ai constaté qu'ils creusaient les inégalités : certains enfants sont aidés par des parents disponibles, d'autres sont seuls. Je préfère que les exercices se fassent en classe, où je peux accompagner chacun. En revanche, je demande à mes élèves de lire un peu chaque soir : cela, aucun exercice en classe ne peut le remplacer. »",
              },
              {
                title: 'Thomas, père de deux enfants',
                text: "« Les supprimer ? Surtout pas. Les devoirs sont le seul moyen pour moi de savoir ce que mes enfants apprennent. Sans eux, je n'aurais aucune idée de leurs difficultés. Je reconnais que certains soirs, c'est une source de conflit à la maison, mais c'est aussi un moment que nous partageons. »",
              },
              {
                title: "Malika, responsable d'une association d'aide aux devoirs",
                text: "« Le débat est mal posé. Le problème n'est pas l'existence des devoirs, c'est qu'on suppose que chaque enfant dispose d'un endroit calme et d'un adulte disponible. Dans notre association, beaucoup d'enfants vivent dans des logements trop petits pour travailler. Tant que les écoles n'offriront pas d'étude gratuite après la classe, les devoirs resteront injustes. »",
              },
            ],
            note: 'Texte créé pour cet examen blanc. Les personnes citées sont fictives.',
            questions: [
              q('b2-ce3-1', 'Pour cette personne, les devoirs permettent aux parents de suivre la scolarité de leurs enfants.', ['Inès', 'Thomas', 'Malika'], 'B', 1),
              q('b2-ce3-2', 'Cette personne a changé sa pratique après avoir observé un problème.', ['Inès', 'Thomas', 'Malika'], 'A', 1),
              q('b2-ce3-3', 'Cette personne relie le problème aux conditions de logement.', ['Inès', 'Thomas', 'Malika'], 'C', 1),
              q('b2-ce3-4', 'Cette personne admet que les devoirs créent parfois des tensions.', ['Inès', 'Thomas', 'Malika'], 'B', 1),
              q('b2-ce3-5', 'Cette personne garde une forme de travail à la maison.', ['Inès', 'Thomas', 'Malika'], 'A', 1),
            ],
          },
        ],
      },
    ],
  },
  writing: {
    minutes: 60,
    minWords: 250,
    intro: [
      'Le conseil municipal de votre ville envisage de rendre les transports en commun gratuits pour tous les habitants. Cette mesure serait financée par une hausse des impôts locaux. Le journal de la ville ouvre ses colonnes aux lecteurs.',
    ],
    task: 'Vous écrivez un article dans lequel vous donnez votre opinion argumentée sur ce projet. Vous illustrerez vos arguments par des exemples précis. Donnez un titre à votre article. (250 mots minimum)',
    grid: [
      c('consigne', 'Respect de la consigne', 2, 'Ai-je écrit un article pour le journal, avec un titre et au moins 250 mots ?'),
      c('registre', 'Registre adapté', 2, 'Mon ton convient-il à un journal (ni familier, ni trop personnel) ?'),
      c('faits', 'Présenter des faits', 3, 'Ai-je présenté la situation et des exemples concrets ?'),
      c('argumenter', 'Argumenter une prise de position', 4, 'Ma position est-elle claire, nuancée, appuyée sur plusieurs arguments, avec une concession ?'),
      c('coherence', 'Cohérence et cohésion', 3, 'Ai-je une introduction, des paragraphes et une conclusion, avec des connecteurs variés ?'),
      c('lex-etendue', 'Vocabulaire : étendue', 2, 'Ai-je utilisé un vocabulaire riche et précis sur le thème ?'),
      c('lex-maitrise', 'Vocabulaire : maîtrise', 2, 'Mes mots sont-ils justes, sans confusion ?'),
      c('lex-ortho', 'Orthographe des mots', 1, "Ai-je vérifié l'orthographe ?"),
      c('gram-correction', 'Grammaire : correction', 4, 'Mes accords, temps et modes (subjonctif, conditionnel) sont-ils corrects ?'),
      c('gram-complexite', 'Grammaire : complexité', 2, 'Ai-je utilisé des phrases complexes et variées ?'),
    ],
    model: [
      { title: "Transports gratuits : une belle idée qui mérite mieux qu'une décision hâtive", text: '' },
      { text: "La gratuité des transports en commun, évoquée lors du dernier conseil municipal, suscite déjà de vifs débats. Faut-il s'en réjouir ou s'en inquiéter ? À mon sens, le projet est séduisant, à condition de ne pas en faire une solution miracle." },
      { text: "Certes, les avantages sont réels. Pour les familles modestes, un abonnement mensuel représente une dépense non négligeable : la gratuité leur rendrait du pouvoir d'achat. Elle faciliterait aussi l'accès à l'emploi pour ceux qui renoncent aujourd'hui à un entretien à l'autre bout de la ville, faute de pouvoir payer le trajet. Enfin, si une partie des automobilistes laissait sa voiture au garage, la pollution et les embouteillages diminueraient." },
      { text: "Il n'en reste pas moins que la gratuité a un coût, et que ce sont les contribuables qui le paieront. Or, une hausse des impôts locaux pèserait aussi sur des ménages qui n'utilisent jamais le bus, comme les personnes âgées qui vivent dans des quartiers mal desservis. Par ailleurs, à quoi bon un bus gratuit s'il passe toutes les quarante minutes ? Dans mon quartier, beaucoup d'habitants prennent la voiture non par goût, mais parce que l'offre est insuffisante." },
      { text: "Plutôt que de choisir entre tout et rien, la ville pourrait procéder par étapes : instaurer d'abord la gratuité pour les jeunes, les demandeurs d'emploi et les bénéficiaires de minima sociaux, tout en investissant dans des lignes plus fréquentes. Une évaluation au bout de deux ans permettrait ensuite de décider, en connaissance de cause, d'étendre ou non la mesure." },
      { text: "La mobilité est un droit ; encore faut-il qu'elle soit financée de manière juste et qu'elle réponde vraiment aux besoins des habitants." },
    ],
  },
  speaking: {
    minutes: 20,
    prepMinutes: 30,
    intro:
      "Choisissez un document. Préparez votre exposé pendant 30 minutes, puis présentez-le à voix haute. Une voix enregistrée joue ensuite l'examinateur qui vous contredit. Vous pouvez vous enregistrer pour vous réécouter avec la grille : l'enregistrement reste sur votre appareil.",
    parts: [
      {
        id: 'po1',
        title: 'Partie 1 · Monologue suivi',
        duration: '5 à 7 minutes, après 30 minutes de préparation',
        instruction:
          'Dégagez le problème soulevé par le document, puis présentez votre point de vue de façon argumentée et organisée : introduction, deux ou trois parties, conclusion.',
        choices: [
          {
            title: 'Document 1 · La publicité dans nos rues',
            text: "Plusieurs villes ont décidé de réduire fortement les panneaux publicitaires dans l'espace public. Leurs élus parlent de « pollution visuelle » et de consommation excessive. Les professionnels du secteur répondent que la publicité finance des services et fait vivre les commerces locaux.",
            examiner: [
              'Sans publicité, comment les petits commerces se feraient-ils connaître ?',
              "N'est-ce pas aux citoyens de résister à la publicité, plutôt qu'à la loi de l'interdire ?",
              'Vous ne craignez pas que des emplois disparaissent dans ce secteur ?',
            ],
            model: [
              "Introduction. Le document évoque la décision de plusieurs municipalités de réduire les panneaux publicitaires. D'un côté, les élus dénoncent une pollution visuelle et une incitation à consommer ; de l'autre, les professionnels rappellent que la publicité finance des services et soutient le commerce local. La question est donc la suivante : faut-il limiter la publicité dans l'espace public, au nom de l'intérêt général ? Je montrerai d'abord les effets négatifs de l'affichage, puis je nuancerai, avant de proposer une solution.",
              "Première partie. Il me semble que l'espace public appartient à tous, et que personne n'a choisi d'y être exposé à des messages commerciaux. Les écrans lumineux, en particulier, consomment de l'énergie et attirent le regard en permanence, ce qui est d'autant plus problématique qu'ils visent aussi les enfants.",
              "Deuxième partie. Néanmoins, il serait injuste de mettre toutes les publicités sur le même plan. Une affiche pour un concert local ou pour la boulangerie du quartier n'a pas le même effet qu'une campagne nationale. Et il est vrai que certaines recettes publicitaires financent des abribus ou des vélos en libre-service.",
              "Conclusion. Je suis donc favorable à une réduction ciblée : supprimer les grands écrans numériques, tout en réservant des espaces gratuits aux associations et aux commerces de proximité. Ainsi, on protégerait le cadre de vie sans priver l'économie locale de visibilité.",
            ],
            followUpModel: [
              "Les petits commerces disposent aujourd'hui d'autres moyens, bien moins coûteux : les réseaux sociaux, le bouche-à-oreille, les panneaux municipaux gratuits que je propose. En réalité, ce sont surtout les grandes enseignes qui peuvent se payer ces panneaux.",
              "Je ne nie pas la responsabilité individuelle. Mais on ne peut pas demander à un enfant de « résister » à un écran géant sur le chemin de l'école. Le rôle de la loi est justement de protéger ceux qui sont le plus exposés.",
              "C'est une vraie inquiétude, je vous l'accorde. Cela dit, le secteur peut se reconvertir vers d'autres supports, et une transition peut être organisée sur plusieurs années, avec un accompagnement des salariés.",
            ],
          },
          {
            title: 'Document 2 · Le droit à la déconnexion',
            text: "Avec les téléphones et les messageries professionnelles, beaucoup de salariés reçoivent des messages de travail le soir et le week-end. Certaines entreprises bloquent les courriels après 20 heures. D'autres estiment que chacun doit rester libre d'organiser son temps comme il le souhaite.",
            examiner: [
              "Bloquer les courriels, n'est-ce pas infantiliser les salariés ?",
              "Que faire dans les métiers où l'on doit être joignable en urgence ?",
              'Certains préfèrent travailler le soir pour être libres la journée. Que leur répondez-vous ?',
            ],
            model: [
              "Introduction. Ce document aborde la question des messages professionnels reçus en dehors des heures de travail. Certaines entreprises bloquent les courriels après 20 heures, alors que d'autres défendent la liberté de chacun d'organiser son temps. On peut donc se demander si l'entreprise doit imposer la déconnexion pour protéger ses salariés. Je présenterai les risques d'une connexion permanente, puis les limites d'une interdiction stricte.",
              "Première partie. Recevoir des messages le soir crée une pression constante : même sans répondre, on y pense. À long terme, cela peut provoquer de la fatigue, voire un épuisement professionnel. De plus, ceux qui n'osent pas ignorer un message de leur supérieur ne sont pas vraiment libres.",
              "Deuxième partie. Toutefois, une règle identique pour tous a ses limites. Certains métiers exigent une disponibilité ponctuelle, et certains salariés, notamment les parents, préfèrent travailler tard pour être présents l'après-midi.",
              "Conclusion. À mon sens, la meilleure solution est un droit à la déconnexion garanti, mais souple : par défaut, pas de message après une certaine heure, avec des exceptions définies collectivement. L'essentiel est qu'aucun salarié ne soit pénalisé parce qu'il n'a pas répondu.",
            ],
            followUpModel: [
              "Je ne crois pas. Il ne s'agit pas de traiter les salariés comme des enfants, mais de rééquilibrer une relation inégale : quand un supérieur écrit à 22 heures, le salarié se sent souvent obligé de répondre.",
              "Pour ces métiers, des astreintes existent déjà : elles sont prévues, limitées et rémunérées. C'est très différent d'une disponibilité permanente et implicite.",
              "Je leur réponds qu'ils doivent pouvoir le faire, à condition que ce soit leur choix. On peut écrire le soir et programmer l'envoi du message le lendemain matin : ainsi, on reste libre sans imposer son rythme aux autres.",
            ],
          },
        ],
      },
      {
        id: 'po2',
        title: 'Partie 2 · Débat',
        duration: '10 à 13 minutes',
        instruction:
          "L'examinateur vous fait des objections sur le document que vous avez choisi. Écoutez une objection, répondez-y (défendez votre opinion, nuancez, réfutez), puis passez à la suivante.",
      },
    ],
    grid: [
      c('probleme', 'Monologue : dégager le problème', 2, 'Ai-je présenté le thème et la question posée par le document ?'),
      c('argumenter', 'Monologue : argumenter', 4, 'Ai-je défendu une position claire avec des arguments et des exemples, dans un plan annoncé ?'),
      c('defendre', 'Débat : réagir et défendre', 4, "Ai-je répondu aux objections, nuancé ou réfuté sans perdre ma position ?"),
      c('interagir', 'Débat : interagir', 2, 'Ai-je fait préciser, repris la parole, reformulé si nécessaire ?'),
      c('lexique', 'Vocabulaire', 4, 'Mon vocabulaire est-il riche, précis, adapté au thème ?'),
      c('grammaire', 'Grammaire', 5, 'Mes phrases sont-elles correctes et variées (subjonctif, conditionnel, relatives) ?'),
      c('phono', 'Prononciation et aisance', 4, 'Est-ce que je parle de façon claire et naturelle, sans longues hésitations ?'),
    ],
  },
};
