/**
 * Examen blanc DELF B1, sujet 1.
 * Contenu original rédigé pour Le français en partage (textes, enregistrements et questions).
 * Personnes, lieux et organismes fictifs. Ce n'est pas un sujet officiel du DELF.
 */
import { c, lines, q, sp } from './helpers';
import type { Exam } from './types';

const FICTIF = 'Texte créé pour cet examen blanc. Les lieux et les personnes cités sont fictifs.';

export const EXAM_B1: Exam = {
  level: 'B1',
  title: 'Examen blanc DELF B1',
  listening: {
    minutes: 25,
    exercises: [
      {
        id: 'co1',
        title: 'Exercice 1 · Une conversation téléphonique',
        instruction: 'Lisez les questions. Écoutez la conversation deux fois. Choisissez la bonne réponse. 1 point par question.',
        documents: [
          {
            kind: 'audio',
            title: 'Appel au centre social',
            audio: {
              id: 'b1-co1',
              plays: 2,
              speakers: [sp('julien', 'Julien', 'm'), sp('nadia', 'Nadia', 'f')],
              segments: lines(
                ['julien', "Centre social La Passerelle, bonjour, Julien à l'appareil."],
                ['nadia', "Bonjour monsieur. Je vous appelle parce que j'ai vu votre affiche sur l'aide aux devoirs. Mon fils est en sixième et il a un peu de mal en mathématiques depuis la rentrée."],
                ['julien', "D'accord. L'aide aux devoirs a lieu le lundi, le mardi et le jeudi, de 16 h 30 à 18 h. Le mercredi, il n'y a pas d'aide aux devoirs, mais il y a un atelier théâtre."],
                ['nadia', "Le mardi, il a sport jusqu'à 17 heures. Donc ce serait plutôt le lundi et le jeudi."],
                ['julien', "Pas de problème. Il faut juste venir l'inscrire sur place, avec une attestation d'assurance scolaire et un justificatif de domicile. L'inscription coûte 10 euros pour toute l'année."],
                ['nadia', "Seulement 10 euros ? C'est très bien. Et ce sont des professeurs qui aident les enfants ?"],
                ['julien', 'Ce sont des bénévoles : des étudiants et des retraités, dont deux anciens professeurs. Il y a six enfants au maximum par groupe.'],
                ['nadia', 'Parfait. Je peux venir samedi matin ?'],
                ['julien', 'Le samedi, nous sommes fermés. Mais vous pouvez venir mercredi, entre 9 heures et midi.'],
                ['nadia', 'Entendu, je viendrai mercredi. Merci beaucoup !'],
              ),
            },
            questions: [
              q('b1-co1-1', 'Nadia appelle pour…', ['inscrire son fils à un atelier théâtre.', "inscrire son fils à l'aide aux devoirs.", 'devenir bénévole.'], 'B', 1),
              q('b1-co1-2', 'Le fils de Nadia a des difficultés en…', ['français.', 'anglais.', 'mathématiques.'], 'C', 1),
              q('b1-co1-3', "Le fils de Nadia ira à l'aide aux devoirs…", ['le lundi et le mardi.', 'le lundi et le jeudi.', 'le mardi et le jeudi.'], 'B', 1),
              q('b1-co1-4', "Pour l'inscription, il faut apporter…", ["une photo et une attestation d'assurance.", "une attestation d'assurance et un justificatif de domicile.", "le bulletin scolaire de l'enfant."], 'B', 1),
              q('b1-co1-5', "L'inscription coûte…", ['10 euros par an.', '10 euros par mois.', 'rien, elle est gratuite.'], 'A', 1),
              q('b1-co1-6', 'Les enfants sont aidés par…', ['des professeurs payés par la mairie.', 'des bénévoles.', "des parents d'élèves."], 'B', 1),
              q('b1-co1-7', 'Nadia viendra au centre social…', ['samedi matin.', 'mercredi matin.', 'jeudi après-midi.'], 'B', 1),
            ],
          },
        ],
      },
      {
        id: 'co2',
        title: 'Exercice 2 · Une émission de radio',
        instruction: "Lisez les questions. Écoutez l'émission deux fois. Choisissez la bonne réponse. 1 point par question.",
        documents: [
          {
            kind: 'audio',
            title: 'Le Repair Café des Tilleuls',
            audio: {
              id: 'b1-co2',
              plays: 2,
              speakers: [sp('journaliste', 'La journaliste', 'f'), sp('marc', 'Marc', 'm')],
              segments: lines(
                ['journaliste', "Vous écoutez « Vivre ensemble », l'émission qui parle des initiatives près de chez vous. Aujourd'hui, nous sommes au Repair Café du quartier des Tilleuls, qui a ouvert il y a trois ans. Le principe est simple : une fois par mois, le premier samedi, des bénévoles aident les habitants à réparer leurs objets cassés au lieu de les jeter. Marc, vous êtes l'un des fondateurs. Pourquoi avoir créé ce lieu ?"],
                ['marc', "Au départ, j'étais agacé de voir des grille-pain, des lampes, des vélos sur le trottoir, le jour des encombrants. Souvent, il manque juste une petite pièce ou une vis. Je me suis dit qu'on jetait beaucoup trop, et que beaucoup de gens ne réparent plus parce qu'ils ne savent pas comment faire, pas parce que c'est impossible."],
                ['journaliste', 'Et ça marche ?'],
                ['marc', 'Oui, plutôt bien ! On reçoit entre quarante et cinquante personnes à chaque séance. On réussit à réparer à peu près deux objets sur trois. Ce qui revient le plus souvent, ce sont les petits appareils électriques et les vêtements.'],
                ['journaliste', "Est-ce que c'est payant ?"],
                ['marc', "Non, la réparation est gratuite. Les gens paient seulement les pièces neuves, s'il en faut. Il y a une boîte à dons à l'entrée, pour ceux qui veulent nous aider à acheter des outils."],
                ['journaliste', 'Mais attention, au Repair Café, on ne dépose pas son objet pour le récupérer plus tard…'],
                ['marc', "Exactement, ce n'est pas un magasin de réparation ! La personne reste à côté du bénévole et répare avec lui. L'idée, c'est d'apprendre, pour pouvoir le refaire seul la prochaine fois."],
                ['journaliste', 'Vous cherchez de nouveaux bénévoles ?'],
                ['marc', "Toujours ! Surtout des couturières et des couturiers, parce qu'on a de plus en plus de demandes pour les vêtements. Pas besoin d'être un professionnel : il faut surtout être patient et aimer transmettre."],
              ),
            },
            questions: [
              q('b1-co2-1', 'Le Repair Café a lieu…', ['tous les samedis.', 'le premier samedi du mois.', 'une fois par an.'], 'B', 1),
              q('b1-co2-2', "Marc a eu l'idée du Repair Café en voyant…", ['des objets jetés dans la rue.', 'un reportage à la télévision.', 'un magasin de réparation fermé.'], 'A', 1),
              q('b1-co2-3', 'Selon Marc, beaucoup de gens ne réparent plus leurs objets parce que…', ['les pièces sont trop chères.', 'ils ne savent pas comment faire.', "ils n'ont pas le temps."], 'B', 1),
              q('b1-co2-4', 'Combien de personnes viennent à chaque séance ?', ['Environ 20.', 'Entre 40 et 50.', 'Plus de 100.'], 'B', 1),
              q('b1-co2-5', 'Les bénévoles réussissent à réparer…', ['presque tous les objets.', 'environ deux objets sur trois.', 'un objet sur deux.'], 'B', 1),
              q('b1-co2-6', 'Au Repair Café, les habitants paient…', ['la réparation.', 'une adhésion annuelle.', 'seulement les pièces neuves, si nécessaire.'], 'C', 1),
              q('b1-co2-7', 'Pendant la réparation, la personne…', ['laisse son objet et revient plus tard.', 'répare avec le bénévole.', 'attend dans une autre salle.'], 'B', 1),
              q('b1-co2-8', 'Le Repair Café cherche surtout des bénévoles qui savent…', ['coudre.', 'réparer des vélos.', 'utiliser un ordinateur.'], 'A', 1),
            ],
          },
        ],
      },
      {
        id: 'co3',
        title: 'Exercice 3 · Un témoignage',
        instruction: "Lisez les questions. Écoutez l'entretien deux fois. Choisissez la bonne réponse. 2 points par question.",
        documents: [
          {
            kind: 'audio',
            title: "Awa, de la comptabilité à la boulangerie",
            audio: {
              id: 'b1-co3',
              plays: 2,
              speakers: [sp('journaliste', 'Le journaliste', 'm'), sp('awa', 'Awa', 'f')],
              segments: lines(
                ['journaliste', "Awa, vous avez 38 ans et vous venez d'ouvrir votre propre boulangerie. Pourtant, ce n'était pas du tout votre premier métier…"],
                ['awa', "Non ! Dans mon pays, j'étais comptable pendant dix ans. Quand je suis arrivée en France, mon diplôme n'était pas reconnu. J'aurais pu reprendre des études de comptabilité, mais ça aurait pris trois ans, et avec deux enfants, ce n'était pas possible."],
                ['journaliste', 'Alors, pourquoi la boulangerie ?'],
                ['awa', "C'est un peu le hasard. Pour gagner ma vie, j'ai d'abord fait des ménages, tôt le matin, dans une boulangerie. Le boulanger, monsieur Garnier, me voyait regarder son travail. Un jour, il m'a proposé de l'aider à préparer les croissants. J'ai adoré : on travaille avec ses mains, et le résultat se voit tout de suite."],
                ['journaliste', 'Et ensuite ?'],
                ['awa', "Il m'a conseillé de passer un CAP de boulangerie, en formation pour adultes. Le plus dur, ce n'était pas la pratique, c'était la théorie : les règles d'hygiène, le vocabulaire technique, tout en français ! J'ai suivi des cours de français le soir en même temps. Il y a eu des moments où j'ai voulu abandonner."],
                ['journaliste', "Qu'est-ce qui vous a fait tenir ?"],
                ['awa', "Mes enfants. Je voulais leur montrer qu'on peut recommencer à zéro. Et puis, honnêtement, monsieur Garnier ne m'a jamais laissée tomber. Quand il a pris sa retraite l'année dernière, il m'a proposé de reprendre sa boutique."],
                ['journaliste', 'Vous ne regrettez pas la comptabilité ?'],
                ['awa', "Pas du tout… même si, entre nous, elle m'est bien utile pour gérer les comptes de la boulangerie !"],
                ['journaliste', 'Un conseil pour les personnes qui veulent changer de métier ?'],
                ['awa', "Ne pas avoir honte de commencer en bas. Chaque petit travail peut ouvrir une porte, à condition d'être curieux."],
              ),
            },
            questions: [
              q('b1-co3-1', "Awa n'a pas repris ses études de comptabilité en France parce que…", ["elle n'aimait plus ce métier.", 'les études étaient trop longues pour sa situation familiale.', "elle n'avait pas assez d'argent."], 'B', 2),
              q('b1-co3-2', 'Comment Awa a-t-elle découvert la boulangerie ?', ["Par une offre d'emploi.", 'En faisant le ménage dans une boulangerie.', 'Grâce à un conseiller emploi.'], 'B', 2),
              q('b1-co3-3', 'Pendant sa formation, la plus grande difficulté pour Awa était…', ['les horaires de nuit.', 'les gestes pratiques.', 'la partie théorique en français.'], 'C', 2),
              q('b1-co3-4', 'Quel a été le rôle de monsieur Garnier ?', ["Il l'a soutenue jusqu'à lui proposer sa boutique.", "Il lui a prêté de l'argent pour sa formation.", 'Il a été son professeur au CAP.'], 'A', 2),
              q('b1-co3-5', "Que pense Awa de son ancien métier aujourd'hui ?", ['Elle le regrette un peu.', 'Il lui sert encore dans son nouveau travail.', 'Elle veut le reprendre plus tard.'], 'B', 2),
            ],
          },
        ],
      },
    ],
  },
  reading: {
    minutes: 45,
    exercises: [
      {
        id: 'ce1',
        title: 'Exercice 1 · Choisir une formation',
        fixedOrder: true,
        instruction:
          "Vous travaillez du lundi au vendredi, de 9 heures à 17 heures. Vous voulez apprendre à utiliser un ordinateur pour vos démarches. Vous cherchez une formation : en dehors de vos horaires de travail, qui coûte moins de 50 euros au total, en petit groupe (8 personnes maximum), et qui donne une attestation. Lisez les annonces et répondez. 1 point par question.",
        documents: [
          {
            kind: 'text',
            title: 'Quatre annonces',
            blocks: [
              {
                title: 'A. Médiathèque Louise-Michel : « Clic et démarches »',
                text: "Ateliers le samedi de 10 heures à 12 heures, 8 séances. Gratuit avec la carte de la médiathèque (gratuite elle aussi). Groupes de 10 personnes. Vous apprendrez à créer une adresse e-mail et à utiliser les sites administratifs. Pas d'attestation délivrée.",
              },
              {
                title: 'B. Association Pas à Pas Numérique',
                text: "Cours le mardi et le jeudi de 18 heures à 20 heures, 10 séances. 30 euros pour l'ensemble de la formation. Groupes de 6 personnes. Au programme : messagerie, traitement de texte, démarches en ligne. Une attestation de fin de formation est remise à chaque participant.",
              },
              {
                title: 'C. Institut Formatech',
                text: 'Formation intensive de 5 jours, du lundi au vendredi, de 9 heures à 16 heures. 450 euros (financement possible par votre compte formation). Groupes de 12 personnes. Certificat remis à la fin.',
              },
              {
                title: 'D. NumériPass, cours en ligne',
                text: 'Des vidéos à regarder quand vous voulez, chez vous. 19 euros par mois. Une aide par message écrit, sans formateur en face de vous. Attestation après un questionnaire final.',
              },
            ],
            note: FICTIF,
            questions: [
              q('b1-ce1-1', 'Quelle formation a lieu uniquement pendant la journée, en semaine ?', ['A', 'B', 'C', 'D'], 'C', 1),
              q('b1-ce1-2', 'Quelle formation est entièrement gratuite ?', ['A', 'B', 'C', 'D'], 'A', 1),
              q('b1-ce1-3', 'Quelle formation se fait sans groupe et sans formateur présent ?', ['A', 'B', 'C', 'D'], 'D', 1),
              q('b1-ce1-4', 'Parmi les formations en groupe, laquelle a les plus petits groupes ?', ['A', 'B', 'C', 'D'], 'B', 1),
              q('b1-ce1-5', "Quelle formation ne donne pas d'attestation ?", ['A', 'B', 'C', 'D'], 'A', 1),
              q('b1-ce1-6', 'Quelle formation correspond à tous vos critères ?', ['A', 'B', 'C', 'D'], 'B', 1),
            ],
          },
        ],
      },
      {
        id: 'ce2',
        title: 'Exercice 2 · Un article informatif',
        instruction: "Lisez l'article et répondez. 1 point par question.",
        documents: [
          {
            kind: 'text',
            title: 'Jardins partagés : quand le quartier se met au vert',
            blocks: [
              { text: "À Saint-Aubin, au pied des immeubles du quartier du Moulin, un ancien parking abandonné est devenu en deux ans un jardin de 800 m². Tomates, salades, herbes aromatiques : une soixantaine d'habitants y cultivent leurs légumes, chacun sur une petite parcelle, mais aussi ensemble sur un grand potager commun." },
              { text: "L'idée est venue de l'association des locataires, qui avait remarqué que beaucoup de familles n'avaient ni balcon ni jardin. « Au début, la mairie hésitait. Elle avait peur que le lieu soit mal entretenu », raconte Fatou Diallo, présidente de l'association. Finalement, la commune a accepté de prêter le terrain gratuitement, à une condition : que le jardin reste ouvert au public deux après-midi par semaine." },
              { text: "Pour obtenir une parcelle, il faut habiter le quartier et payer une cotisation de 15 euros par an, qui sert à acheter les graines et les outils. Les demandes sont si nombreuses qu'il existe aujourd'hui une liste d'attente d'environ un an. Les jardiniers s'engagent aussi à respecter une charte : pas de produits chimiques, arrosage avec l'eau de pluie récupérée, et participation à une journée de travail collectif chaque mois." },
              { text: "Pour les habitants, les bénéfices vont bien au-delà des légumes. « Ici, j'ai rencontré des voisins que je croisais depuis dix ans sans leur parler », explique Lucien, 72 ans. Les enfants de l'école voisine viennent aussi une fois par semaine pour apprendre à reconnaître les plantes." },
              { text: "Tout n'est pas parfait pour autant. Certains voisins se plaignent du bruit pendant les fêtes du samedi soir, et quelques vols de légumes ont eu lieu l'été dernier. L'association a donc décidé de fermer le jardin à 21 heures et de créer un « coin partage » : les jardiniers y déposent leurs légumes en trop, que chacun peut emporter librement." },
              { text: "Face à ce succès, la mairie envisage maintenant de créer deux autres jardins dans la ville d'ici trois ans." },
            ],
            note: FICTIF,
            questions: [
              q('b1-ce2-1', 'Avant, le jardin était…', ['un parc public.', 'un parking abandonné.', 'un terrain de sport.'], 'B', 1),
              q('b1-ce2-2', "Qui a eu l'idée du jardin ?", ['La mairie.', "L'école du quartier.", "L'association des locataires."], 'C', 1),
              q('b1-ce2-3', 'Au début, la mairie…', ['a refusé le projet.', 'avait peur que le lieu soit mal entretenu.', 'voulait vendre le terrain.'], 'B', 1),
              q('b1-ce2-4', 'La mairie a prêté le terrain à condition que…', ['le jardin soit ouvert au public une partie de la semaine.', 'les jardiniers paient un loyer.', 'les légumes soient donnés à une association.'], 'A', 1),
              q('b1-ce2-5', 'La cotisation de 15 euros sert à…', ["payer l'eau.", 'acheter des graines et des outils.', 'organiser des fêtes.'], 'B', 1),
              q('b1-ce2-6', 'Quel problème le jardin a-t-il connu ?', ["Le manque d'eau.", 'Des vols de légumes.', 'Le manque de jardiniers.'], 'B', 1),
              q('b1-ce2-7', "Qu'est-ce que le « coin partage » ?", ["Un endroit où l'on dépose ses légumes en trop pour les autres.", 'Une salle pour les fêtes.', 'Un espace réservé aux enfants.'], 'A', 1),
            ],
          },
        ],
      },
      {
        id: 'ce3',
        title: "Exercice 3 · Un texte d'opinion",
        instruction: 'Lisez le texte et répondez. 2 points par question.',
        documents: [
          {
            kind: 'text',
            title: 'Caisses automatiques : un progrès pour qui ?',
            byline: 'Par Hélène Moreau, lectrice',
            blocks: [
              { text: "Dans mon supermarché, il y avait encore l'an dernier six caisses avec une caissière. Aujourd'hui, il n'en reste que deux, et elles sont souvent fermées. À la place, huit caisses automatiques attendent les clients. On nous présente cela comme un progrès : moins d'attente, plus de liberté. Je n'en suis pas si sûre." },
              { text: "Je reconnais que ces machines ont des avantages. Quand je n'ai que deux ou trois articles, je passe plus vite. Les jeunes, en particulier, semblent les apprécier. Et je comprends que les magasins cherchent à réduire leurs coûts, à une période où tout augmente." },
              { text: "Mais qui travaille vraiment, à ces caisses ? C'est nous, les clients ! Nous scannons, nous pesons les fruits, nous mettons les articles dans les sacs… sans être payés, bien sûr. Et quand la machine se bloque, ce qui arrive souvent, il faut attendre qu'un employé vienne nous aider. Le gain de temps disparaît vite." },
              { text: "Surtout, je pense à ceux qui sont laissés de côté. Ma voisine, qui a 84 ans, ne voit pas bien l'écran. Un monsieur que je croise souvent lit mal le français. Pour eux, faire les courses devient une épreuve. Et pour beaucoup de personnes seules, le petit mot échangé avec la caissière était le seul contact de la journée." },
              { text: "Je ne demande pas la suppression des caisses automatiques. Je demande qu'on garde le choix. Les magasins devraient être obligés de laisser au moins une caisse avec un employé ouverte à tout moment. Ce n'est pas de la nostalgie : c'est une question de respect pour tous les clients." },
            ],
            note: "Texte créé pour cet examen blanc. L'autrice est fictive.",
            questions: [
              q('b1-ce3-1', "Dans le supermarché de l'autrice…", ['toutes les caisses avec un employé ont disparu.', "il reste moins de caisses avec un employé qu'avant.", 'il y a autant de caisses automatiques que de caisses avec un employé.'], 'B', 2),
              q('b1-ce3-2', "Quel avantage des caisses automatiques l'autrice reconnaît-elle ?", ["On passe plus vite avec peu d'articles.", 'Les prix sont plus bas.', "On n'a jamais besoin d'aide."], 'A', 2),
              q('b1-ce3-3', "Quand elle écrit « C'est nous, les clients ! », l'autrice veut dire que…", ['les clients font gratuitement le travail des employés.', 'les clients choisissent librement leur caisse.', 'les clients sont satisfaits.'], 'A', 2),
              q('b1-ce3-4', "Selon l'autrice, le gain de temps disparaît parce que…", ['il y a trop de clients.', 'les machines se bloquent souvent.', 'les caisses sont mal placées.'], 'B', 2),
              q('b1-ce3-5', "Pour l'autrice, les caisses automatiques posent surtout problème…", ['aux jeunes.', 'aux employés du magasin.', 'aux personnes âgées, isolées ou qui lisent mal.'], 'C', 2),
              q('b1-ce3-6', "Que propose l'autrice ?", ['Supprimer toutes les caisses automatiques.', 'Garder toujours au moins une caisse avec un employé.', 'Baisser les prix dans les supermarchés.'], 'B', 2),
            ],
          },
        ],
      },
    ],
  },
  writing: {
    minutes: 45,
    minWords: 160,
    intro: ['Vous lisez ce message sur le site internet de votre mairie :'],
    quote: '« Pour faire des économies, la mairie envisage de fermer la piscine municipale le dimanche. Donnez-nous votre avis sur le forum des habitants ! »',
    task: 'Vous écrivez un message sur le forum. Vous expliquez ce que la piscine représente pour vous ou pour votre entourage, vous donnez votre opinion sur ce projet et vous proposez une autre solution. (160 mots minimum)',
    grid: [
      c('consigne', 'Respect de la consigne', 2, "Ai-je écrit un message de forum d'au moins 160 mots, sur un ton poli (formule d'appel, vouvoiement de la mairie, signature) ?"),
      c('faits', 'Présenter des faits, son expérience', 4, 'Ai-je raconté concrètement ce que la piscine représente (qui, quand, pourquoi) ?'),
      c('pensee', 'Exprimer sa pensée', 4, 'Ai-je donné une opinion claire, avec des raisons, et proposé une autre solution ?'),
      c('coherence', 'Cohérence et cohésion', 3, 'Mon texte a-t-il des paragraphes et des mots de liaison (pourtant, donc, à mon avis…) ?'),
      c('lex-etendue', 'Vocabulaire : variété', 2, 'Ai-je utilisé des mots variés, sans répéter toujours les mêmes ?'),
      c('lex-maitrise', 'Vocabulaire : précision', 2, 'Mes mots sont-ils justes ?'),
      c('lex-ortho', 'Orthographe des mots', 2, "Ai-je vérifié l'orthographe des mots ?"),
      c('gram-phrases', 'Phrases', 2, 'Ai-je fait des phrases complexes (qui, que, parce que, si…) ?'),
      c('gram-temps', 'Temps et modes', 2, 'Ai-je bien utilisé le présent, le passé, le futur, le conditionnel ?'),
      c('gram-accords', 'Accords et conjugaisons', 2, 'Ai-je vérifié les accords et les terminaisons des verbes ?'),
    ],
    model: [
      { text: 'Bonjour à tous,' },
      { text: 'Je viens de lire que la mairie veut fermer la piscine le dimanche, et je voudrais donner mon avis.' },
      { text: "J'habite le quartier depuis six ans avec mon mari et nos deux enfants. Pendant la semaine, nous travaillons tous les deux, donc le dimanche matin est le seul moment où nous pouvons aller nager ensemble. Mes enfants ont appris à nager dans cette piscine, et pour nous, c'est devenu une habitude familiale très importante." },
      { text: "Je comprends que la ville doive faire des économies, surtout en ce moment. Pourtant, je ne pense pas que fermer le dimanche soit une bonne idée. C'est justement le jour où il y a le plus de monde ! Si la piscine ferme, beaucoup de familles n'auront plus d'activité sportive à petit prix." },
      { text: "À mon avis, il vaudrait mieux fermer un autre jour, par exemple le lundi matin, quand il y a très peu de nageurs. On pourrait aussi augmenter un peu le prix pour les personnes qui n'habitent pas la ville." },
      { text: "J'espère que la mairie écoutera les habitants avant de décider." },
      { text: 'Samira, quartier des Lilas' },
    ],
  },
  speaking: {
    minutes: 15,
    prepMinutes: 10,
    intro:
      "Une voix enregistrée joue le rôle de l'examinateur. Répondez à voix haute. Vous pouvez vous enregistrer pour vous réécouter avec la grille : l'enregistrement reste sur votre appareil.",
    parts: [
      {
        id: 'po1',
        title: 'Partie 1 · Entretien dirigé',
        duration: '2 à 3 minutes, sans préparation',
        instruction: "L'examinateur vous pose des questions sur vous. Répondez avec des détails et des exemples.",
        examiner: [
          'Présentez-vous : votre parcours, votre famille, votre quartier.',
          "Qu'est-ce que vous faites pendant votre temps libre ? Pourquoi ?",
          'Racontez un moment important de votre vie en France.',
          'Quels sont vos projets pour les prochaines années ?',
        ],
        model: [
          "Je m'appelle Amina, j'ai trente-quatre ans et je viens du Mali. Je suis arrivée en France il y a quatre ans. J'habite à Montreuil avec mon mari et nos deux enfants. Notre quartier est calme et il y a un grand marché le dimanche.",
          "Pendant mon temps libre, je fais de la couture avec une association. J'aime ça parce que je rencontre d'autres femmes et je parle français avec elles. Le week-end, on va aussi au parc avec les enfants quand il fait beau.",
          "Un moment important, c'est le jour où j'ai trouvé mon premier travail ici, dans une cantine scolaire. J'étais très stressée pendant l'entretien, mais la directrice m'a fait confiance. Ce jour-là, j'ai senti que ma vie en France commençait vraiment.",
          "Dans les prochaines années, je voudrais passer le DELF B1, puis suivre une formation d'aide-soignante. Si tout va bien, j'aimerais travailler dans un hôpital, parce que j'aime m'occuper des gens.",
        ],
      },
      {
        id: 'po2',
        title: 'Partie 2 · Exercice en interaction',
        duration: '3 à 4 minutes, sans préparation',
        instruction: "Choisissez un sujet. L'examinateur joue l'autre personne.",
        choices: [
          {
            title: 'Sujet A · Au magasin',
            text: "Vous avez acheté un téléphone dans un magasin il y a une semaine. Il ne fonctionne plus. Vous retournez au magasin pour l'échanger. Le vendeur refuse, car vous n'avez plus la boîte. Vous insistez et vous cherchez une solution. L'examinateur joue le rôle du vendeur.",
            examiner: [
              "Bonjour, je peux vous aider ?",
              "Je suis désolé, mais sans la boîte d'origine, je ne peux pas faire d'échange.",
              "Vous avez le ticket de caisse, au moins ?",
              "Écoutez, je peux peut-être l'envoyer en réparation. Mais cela prendra trois semaines.",
            ],
            model: [
              "Bonjour monsieur. J'ai acheté ce téléphone ici il y a une semaine et il ne s'allume plus. Je voudrais l'échanger, s'il vous plaît.",
              "Je comprends, mais j'ai jeté la boîte parce que je ne pensais pas avoir de problème. Le téléphone est neuf, il n'est pas abîmé, regardez.",
              "Oui, bien sûr, voici le ticket de caisse. Vous voyez la date : c'était mardi dernier. Le téléphone est encore sous garantie, non ?",
              "Trois semaines, c'est très long. J'ai besoin de mon téléphone pour le travail. Est-ce que vous pourriez me prêter un téléphone pendant la réparation ? Sinon, je préfère un remboursement. Je peux parler au responsable du magasin ?",
            ],
          },
          {
            title: 'Sujet B · Convaincre un ami',
            text: "Votre ami ou votre amie veut arrêter ses cours de français : il ou elle trouve que c'est trop difficile et n'a pas le temps. Vous essayez de le ou la convaincre de continuer. L'examinateur joue le rôle de l'ami ou de l'amie.",
            examiner: [
              "Tu sais, j'ai décidé d'arrêter les cours de français.",
              "C'est trop difficile, je ne comprends rien à la grammaire.",
              "Et puis avec le travail, je n'ai vraiment pas le temps.",
              "Franchement, je me débrouille déjà comme ça. À quoi ça sert ?",
            ],
            model: [
              "Ah bon ? Pourquoi ? Tu fais beaucoup de progrès pourtant, je t'entends parler beaucoup mieux qu'avant.",
              "Je te comprends, la grammaire, c'est difficile pour tout le monde. Mais tu peux demander au professeur de répéter. Et si tu veux, on peut faire les exercices ensemble le samedi.",
              "C'est vrai que tu travailles beaucoup. Mais il existe des cours le soir ou le samedi matin. Même une heure par semaine, c'est mieux que rien.",
              "Tu te débrouilles, d'accord, mais pour trouver un meilleur travail ou pour parler avec l'école de tes enfants, il faut un bon niveau. Et puis, avec un diplôme, tu pourras demander la nationalité plus tard. Réfléchis encore un peu avant d'arrêter !",
            ],
          },
        ],
      },
      {
        id: 'po3',
        title: "Partie 3 · Expression d'un point de vue",
        duration: '5 à 7 minutes, après 10 minutes de préparation',
        instruction:
          "Choisissez un document. Présentez le thème, puis donnez votre opinion de façon organisée, avec des exemples. L'examinateur peut ensuite vous poser des questions.",
        choices: [
          {
            title: 'Document 1 · La semaine de quatre jours',
            text: "Dans plusieurs entreprises, les salariés travaillent désormais quatre jours par semaine au lieu de cinq, avec des journées plus longues. Certains y voient un vrai progrès pour la vie de famille. D'autres pensent que ces longues journées sont trop fatigantes et que tous les métiers ne peuvent pas s'organiser ainsi.",
            examiner: ['Et dans votre métier, ce serait possible ?', 'Que feriez-vous de ce jour libre ?'],
            model: [
              "Ce document parle de la semaine de quatre jours. Dans certaines entreprises, les salariés travaillent un jour de moins, mais leurs journées sont plus longues. La question est donc : est-ce une bonne idée pour tout le monde ?",
              "À mon avis, c'est plutôt une bonne idée. D'abord, un jour libre en plus, c'est du temps pour la famille, le sport ou les démarches administratives. Ensuite, on prend moins souvent les transports, donc on économise de l'argent et de la fatigue.",
              "Cependant, je pense que ce n'est pas possible partout. Par exemple, dans un hôpital ou dans une école, il faut des gens présents tous les jours. Et des journées de dix heures, c'est très fatigant, surtout pour les métiers physiques.",
              "Pour conclure, je suis pour la semaine de quatre jours, mais seulement si les salariés peuvent choisir. Chaque métier doit trouver son organisation.",
              "Réponses aux questions : dans mon métier, à la cantine, ce serait difficile, parce que les enfants mangent tous les jours. Avec un jour libre, je ferais mes courses et je suivrais un cours de français en plus.",
            ],
          },
          {
            title: 'Document 2 · Apprendre une langue avec son téléphone',
            text: "Les applications pour apprendre une langue sont de plus en plus nombreuses. Elles sont souvent gratuites et on peut les utiliser partout, dans le bus ou pendant une pause. Mais peut-on vraiment apprendre à parler une langue sans professeur et sans parler avec d'autres personnes ?",
            examiner: ["Vous utilisez ce type d'application ?", "Qu'est-ce qu'un professeur apporte de plus ?"],
            model: [
              "Ce document parle des applications pour apprendre une langue sur son téléphone. Elles sont pratiques et souvent gratuites, mais on peut se demander si elles suffisent pour apprendre à parler.",
              "Je pense que ces applications sont utiles. On peut apprendre du vocabulaire partout, par exemple dans le bus, et on avance à son rythme. Pour les personnes qui travaillent beaucoup, c'est une bonne solution.",
              "Par contre, je ne crois pas qu'on puisse apprendre à parler seulement avec un téléphone. Pour parler, il faut des vraies conversations, avec des erreurs et des corrections. Une application ne comprend pas toujours ce qu'on veut dire.",
              "En conclusion, l'application est un bon complément, mais elle ne remplace pas un cours avec un professeur et d'autres élèves.",
              "Réponses aux questions : oui, j'utilise une application dix minutes par jour pour le vocabulaire. Un professeur, lui, explique quand on ne comprend pas, corrige la prononciation et donne confiance.",
            ],
          },
        ],
      },
    ],
    grid: [
      c('p1', 'Partie 1 : parler de soi', 4, "Ai-je répondu avec des détails et des exemples, sans réciter ?"),
      c('p2', 'Partie 2 : interagir', 5, 'Ai-je expliqué le problème, réagi aux réponses, proposé une solution, été poli(e) ?'),
      c('p3', 'Partie 3 : défendre un point de vue', 7, 'Ai-je présenté le thème, donné une opinion claire, deux ou trois arguments et des exemples, puis conclu ?'),
      c('lexique', 'Vocabulaire', 3, 'Ai-je trouvé les mots, sans trop chercher ni répéter ?'),
      c('grammaire', 'Grammaire', 4, 'Ai-je utilisé les bons temps (passé, futur, conditionnel) et des phrases liées ?'),
      c('phono', 'Prononciation et fluidité', 2, "Est-ce qu'on me comprend facilement, sans longues pauses ?"),
    ],
  },
};
