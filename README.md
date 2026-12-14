# Le français en partage

Site React + TypeScript qui reproduit le livret « Le français en partage » (28 pages, une route par page)
et met à disposition les PDF des cahiers : consulter, imprimer, télécharger. Cinq pages ajoutées hors livret présentent
les documents pour les bénévoles et les formateurs occasionnels.

Le site est **100 % statique** (aucun serveur, aucune base de données). Il est hébergé sur
**Cloudflare Pages** et déployé automatiquement par **GitHub Actions** à chaque push.

## Prérequis

- Node.js 22 (voir `.nvmrc` ; 20.11 minimum)

## Développement

```bash
npm ci
npm run dev        # http://localhost:5173
```

## Vérifications

```bash
npm run typecheck
npm test           # vérifie aussi les 82 PDF : présents, valides, noms sûrs, ≤ 25 Mo
npm run build      # produit dist/
npm run preview    # sert dist/ en local
```

## Données

- `src/data/documents.json` : les 89 documents (69 du livret, 20 des pages bénévoles et formateurs) (titre, pages, fichier, source de la couverture).
  `file: null` = document annoncé dans le livret dont le PDF n'existe pas encore ; le site l'affiche sans lien.
- `src/data/booklet.ts` : les 28 pages et leurs adresses.
- `scripts/extract_assets.py` : régénère couvertures, mosaïque, miniatures, logo et Qualiopi depuis les PDF
  (`python3 -I scripts/extract_assets.py public/docs public/img`, nécessite poppler-utils, pypdfium2 et Pillow).
- `maquette/` : le livret PDF d'origine, source des couvertures. Il n'est pas publié sur le site.

## Documents PDF

Les 82 PDF sont dans `public/docs/`, un dossier par série, et sont publiés tels quels à l'adresse `/docs/…`.
Ils sont versionnés dans Git (≈ 268 Mo, aucun fichier au-dessus de 25 Mo). Ils doivent rester sur le même
domaine que le site : l'impression et l'affichage dans la page ne fonctionnent pas avec des PDF hébergés ailleurs.

| Dossier | Contenu |
| --- | --- |
| `01-pre-diagnostic` | Pré-diagnostic oral, écrit, lecture |
| `02-repertoire-idf` | Où apprendre le français en Île-de-France ? |
| `03-illettrisme` | Mon année pour lire et écrire, cahiers 1 à 4 |
| `04-fle-a1-1` à `08-fle-b2` | Livrets d'autonomie FLE A1.1, A1, A2, B1, B2 |
| `09-dilf`, `10-delf-a1`, `11-delf-a2` | Préparation au DILF et au DELF |
| `12-test-civique` | Test civique et fiche « Exigences de langue » |
| `13-frello`, `14-numerique`, `15-intelligence-artificielle` | Numérique et IA |
| `16-comprendre-l-ecole` | Comprendre l'école |
| `17-emploi-a1`, `18-emploi-a2`, `19-lexiques-metiers` | FLE et emploi |
| `20-idees-pedagogiques` | Idées pédagogiques |
| `21-formateur-occasionnel` | Devenir formateur occasionnel (livret et FAQ) |
| `22-autour-de-la-table` | Autour de la table : guide, FAQ du bénévole, Le participant devient formateur |
| `23-atelier-francais` à `25-atelier-emploi` | Ateliers Français, Numérique, Emploi : clés en main, boîte à outils, classeur de suivi, carnet, affiche |

**Ajouter ou remplacer un PDF** : déposez-le dans le bon dossier avec un nom sans espace ni accent
(lettres, chiffres, `.`, `_`, `-`), mettez à jour `file` dans `documents.json`, puis lancez `npm test`.
Chaque remplacement alourdit l'historique Git : évitez les allers-retours sur les gros fichiers.

## Pages bénévoles et formateurs (hors livret)

Ces documents ne figurent pas dans le livret : leurs pages reprennent la mise en page des pages séries, sans numéro et
hors de la suite « page précédente / page suivante ». Les textes viennent mot pour mot des couvertures, 4es de couverture
et affiches des PDF ; seules les aides d'impression (format A5, champs de l'affiche) sont propres au site.

| Adresse | Contenu |
| --- | --- |
| `/devenir-formateur-occasionnel` | Livret (68 p.) et FAQ (8 p.) |
| `/autour-de-la-table` | Guide (36 p.), FAQ du bénévole (8 p.), Le participant devient formateur (16 p.) |
| `/autour-de-la-table/francais`, `/numerique`, `/emploi` | 5 documents par atelier |

- Pages et textes : `src/data/extraPages.ts`, `src/data/volunteers.ts`, `src/pages/VolunteerPages.tsx`.
- Accès : menu « Bénévoles » et bloc ajouté sous la page 18 « Pour former et accompagner ».
- Couvertures : rendues depuis la page 1 de chaque PDF (`"cover": { "pdf": true }`).

## Examens blancs B1 et B2 (`/examen-blanc`)

Entraînement au format du DELF (4 épreuves sur 25). Contenu original rédigé pour le site, personnes et lieux fictifs ; ce n'est pas un sujet officiel et le site l'affiche à chaque étape. Tout reste dans le navigateur (réponses gardées dans l'onglet, enregistrement de la voix jamais envoyé).

- Sujets : `src/exam/b1.ts`, `src/exam/b2.ts` (questions, scripts audio, grilles, copies modèles).
- Barème et repère de réussite (50/100, au moins 5/25 par épreuve) : `src/exam/scoring.ts` (tests : `tests/examen-blanc.test.ts`).
- Compréhension orale et écrite corrigées automatiquement ; production écrite et orale en auto-évaluation avec grille.

### Remplacer la voix de synthèse par de vrais enregistrements

1. Faire lire chaque script (`audio.segments` dans `src/exam/b1.ts` et `b2.ts`) par de vraies voix, une par personne, à débit normal, en MP3.
2. Déposer les fichiers dans `public/audio/examen/` sous le nom de l'`id` (`b1-co1.mp3`, `b1-co2.mp3`, `b1-co3.mp3`, `b2-co1.mp3`, `b2-co2.mp3`, `b2-co3a.mp3`, `b2-co3b.mp3`, `b2-co3c.mp3`).
3. Ajouter ces `id` dans `RECORDED_EXAM_AUDIO`, dans `src/exam/audio.ts`.

## Test de niveau en ligne (`/test-de-niveau`)

D'après le « Pré-diagnostic oral, écrit, lecture » (`public/docs/01-pre-diagnostic/`). Tout se passe dans le navigateur : aucune réponse n'est envoyée ni conservée.

- Questions, textes, niveaux et cahiers conseillés : `src/test/content.ts`.
- Barème et correction de la phrase écrite : `src/test/scoring.ts` (tests : `tests/test-niveau.test.ts`).

### Remplacer la voix de l'appareil par de vrais enregistrements

Tant qu'un audio n'est pas enregistré, le site lit le texte avec la voix française de l'appareil.

1. Enregistrer chaque phrase ci-dessous (voix calme, débit lent), en MP3.
2. Déposer les fichiers dans `public/audio/test/` avec le nom indiqué.
3. Ajouter leur nom (sans `.mp3`) dans `RECORDED_AUDIO`, dans `src/test/content.ts`.

| Fichier | Texte à lire |
|---|---|
| `accueil.mp3` | Bonjour. Ce test dure environ dix minutes. Il donne un niveau estimé. Écoutez, puis touchez la bonne réponse. Si vous ne savez pas, touchez : je ne sais pas. |
| `oral-consigne.mp3` | Écoutez la question. Touchez la bonne réponse. |
| `oral-ou.mp3` | Où habitez-vous ? |
| `oral-depuis.mp3` | Depuis quand êtes-vous ici ? |
| `oral-travail.mp3` | Le travail. |
| `oral-rendez-vous.mp3` | Un rendez-vous. |
| `oral-nom.mp3` | Écrivez votre nom. |
| `oral-vert.mp3` | Touchez le bouton vert. |
| `parler-consigne.mp3` | Présentez-vous à voix haute. Dites votre nom, où vous habitez, depuis quand vous êtes ici. Ensuite, écoutez les exemples et choisissez celui qui vous ressemble. |
| `parler-a11.mp3` | Hacène… Nanterre… |
| `parler-a1.mp3` | Je m'appelle… Hacène… je… Nanterre… |
| `parler-a2.mp3` | Je m'appelle Hacène, je vis à Nanterre depuis un an. |
| `parler-b1.mp3` | Je m'appelle Hacène, je vis à Nanterre depuis un an et je cherche une formation. |
| `parler-b2.mp3` | Je m'appelle Hacène, je vis à Nanterre, une ville que j'apprécie beaucoup… |
| `ecrire-consigne.mp3` | Écrivez la phrase avec vos informations : Je m'appelle, puis votre prénom. Je vis à, puis votre ville. Je suis ici pour, puis la raison. |
| `lire-consigne.mp3` | Lisez. Touchez la bonne réponse. |
| `lire-travail.mp3` | Travail. |
| `lire-ville.mp3` | Ville. |

## Sécurité et cache

`public/_headers` est appliqué par Cloudflare Pages : politique de sécurité du contenu (CSP), HSTS,
protection contre l'intégration dans un autre site, cache d'un an pour `/assets/*` (fichiers hachés)
et d'un jour pour `/docs/*`. Les adresses inconnues renvoient `index.html` (routes de l'application).

---

## Mise en ligne : guide pas à pas

### 1. GitHub

1. Créez un dépôt **privé** et **vide** `le-francais-en-partage` sur https://github.com/new.
2. Poussez le projet :

   ```bash
   git init -b main
   git add .
   git commit -m "Site Le français en partage"
   git remote add origin git@github.com:<compte>/le-francais-en-partage.git
   git push -u origin main
   ```

   Le premier push envoie environ 240 Mo : comptez quelques minutes.

### 2. Cloudflare

1. Créez un compte gratuit sur https://dash.cloudflare.com.
2. **Workers & Pages → Create → Pages → Upload assets** (« Direct Upload », pas « Connect to Git ») :
   nommez le projet `le-francais-en-partage` et envoyez n'importe quel fichier pour le créer.
   Dans **Settings**, vérifiez que la branche de production est `main`.
   En ligne de commande : `npx wrangler pages project create le-francais-en-partage --production-branch main`.
3. **Identifiant de compte** : affiché dans la colonne de droite de la page d'accueil du tableau de bord
   (« Account ID »).
4. **Jeton d'API** : *My Profile → API Tokens → Create Token → Custom token*, permission
   **Account → Cloudflare Pages → Edit**, limitée à votre compte. Copiez le jeton : il ne s'affiche qu'une fois.

### 3. Secrets GitHub

Dans le dépôt : **Settings → Secrets and variables → Actions → New repository secret**

| Secret | Valeur |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | le jeton créé à l'étape 2.4 |
| `CLOUDFLARE_ACCOUNT_ID` | l'identifiant de l'étape 2.3 |

Aucun secret n'est écrit dans le code. Si le projet Pages porte un autre nom, ajoutez une
**variable** (onglet *Variables*) `CLOUDFLARE_PROJECT_NAME`.

### 4. Premier déploiement

Onglet **Actions → CI/CD → Run workflow** (ou un nouveau push). Le site est en ligne sur
`https://le-francais-en-partage.pages.dev`.

### 5. Nom de domaine (facultatif)

Projet Pages → **Custom domains → Set up a custom domain**, puis suivez les instructions DNS.
Le certificat HTTPS est automatique.

### Au quotidien

| Action | Résultat |
| --- | --- |
| Push sur `main` | Vérifications, puis mise en ligne en production (2 à 3 min) |
| Push sur une autre branche | Vérifications, puis URL d'aperçu `https://<branche>.le-francais-en-partage.pages.dev` |
| Pull request | Vérifications seulement |

Si une vérification échoue (typecheck, tests, build), rien n'est déployé et la version en ligne reste inchangée.
Pour revenir à une version précédente : projet Pages → **Deployments** → version voulue → **Rollback**.

Conseil : protégez `main` (**Settings → Branches → Add rule** → *Require status checks to pass*) et
travaillez par branche et pull request.

## Aperçu statique local (sans serveur)

```bash
VITE_STATIC_PREVIEW=1 npx vite build --base ./ --outDir dist-preview
```

Adresses en `#/…`, fichiers relatifs : le site s'ouvre directement depuis le disque.
