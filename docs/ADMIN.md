# Espace d'administration (/admin)

L'administration est une application distincte du site public, ajoutée sans modifier ce dernier.

| Élément | Emplacement |
| --- | --- |
| Interface (React + TypeScript, Vite) | `admin/`, construite dans `dist/admin/` |
| API sécurisée (Cloudflare Pages Functions) | `functions/api/admin/` |
| Service de l'interface sous `/admin/…` | `functions/admin/[[path]].ts` |
| Schéma de la base (Cloudflare D1) | `migrations/0001_init.sql`, `migrations/0002_statistics.sql` |
| Mesure des PDF servis | `functions/docs/[[path]].ts` |
| Réception des clics et pages vues | `functions/api/track.ts` (appelé par `src/lib/track.ts`) |
| Script de secours (mot de passe) | `admin/scripts/reset-password.mjs` |

Les fonctions ne s'exécutent que sur `/admin/*`, `/api/*` et `/docs/*`. Les pages du livret, les images et le code
du site restent servis en statique, exactement comme avant. Les PDF sont servis à l'identique (mêmes fichiers, mêmes
en-têtes de sécurité) : seul l'en-tête de cache change (voir « Statistiques »).

### Modifications du site public (autorisées pour le lot 2)

| Fichier | Changement | Effet visible |
| --- | --- | --- |
| `src/lib/track.ts` (nouveau) | Envoi d'un signal en arrière-plan (`navigator.sendBeacon`), sans cookie | Aucun |
| `src/components/DocActions.tsx` | Signal au clic sur Consulter, Ouvrir le PDF, Imprimer, Télécharger | Aucun : mêmes balises, mêmes classes |
| `src/components/Layout.tsx` | Signal à chaque page affichée | Aucun |

Le rendu a été comparé au pixel près avant et après, sur 9 pages, en version ordinateur, tablette et téléphone : identique.

## Statistiques

| Donnée | Nature | Source |
| --- | --- | --- |
| PDF servis, par type (impression ordinateur, téléchargement, onglet, lecture dans la fiche) | **Mesuré** | Le serveur, à chaque envoi d'un PDF ; type déduit de l'en-tête `Sec-Fetch-Dest` du navigateur |
| Clics sur Consulter, Ouvrir le PDF, Imprimer, Télécharger | **Demandé** | Signal du navigateur ; un clic sur Imprimer ne prouve pas l'impression |
| Pages du livret vues | Signal du navigateur | Un bloqueur de publicité peut l'empêcher |
| Demandes d'envoi par e-mail | Non mesurable | La fonction n'existe pas sur le site |

- **Cache des PDF** : `Cache-Control: no-cache` remplace le cache d'un jour. Le navigateur garde le fichier mais vérifie
  auprès du serveur à chaque ouverture (réponse 304, sans retéléchargement) : chaque ouverture est comptée et un PDF remplacé
  est visible immédiatement.
- **Robots** exclus (identifiés par leur navigateur déclaré). **Ouvertures depuis l'administration** non comptées (`?src=admin`).
- **Visiteurs uniques** : empreinte HMAC(poivre, jour, adresse, navigateur), différente chaque jour. Aucune adresse IP,
  aucun cookie : un visiteur n'est reconnaissable que le temps d'une journée. Les exports ne contiennent pas cette empreinte.
- **Protection contre le gonflage** : `/api/track` n'accepte que des documents et pages existants, venant du site lui-même,
  et au plus 300 signaux par visiteur et par jour.
- **Conservation** : même durée que l'historique (13 mois par défaut), purge automatique.
- Ces conditions correspondent à l'exemption de consentement de la CNIL pour la mesure d'audience : aucun bandeau n'est
  nécessaire. Une mention d'information dans une page « Données personnelles » reste recommandée (le site n'en a pas).

## Sécurité

- **Mots de passe** : PBKDF2-SHA256, 100 000 itérations, sel unique et « poivre » secret (`PASSWORD_PEPPER`).
  Règle CNIL : 14 caractères minimum, ou 12 avec majuscule, minuscule, chiffre et caractère spécial.
- **Sessions** : cookie `__Secure-lfp_admin` HttpOnly, Secure, SameSite=Strict, limité à `/api/admin`.
  Seule l'empreinte SHA-256 du jeton est en base. Expiration : 30 min d'inactivité, 8 h maximum.
- **Force brute** : 5 échecs sur un identifiant (ou 20 depuis une même adresse) → blocage 15 min, puis durée doublée
  (24 h maximum). Message d'erreur identique que l'identifiant existe ou non. Les adresses IP ne sont jamais stockées en clair.
- **Double authentification (TOTP)** : obligatoire pour le rôle administrateur, facultative pour les autres.
  10 codes de secours à usage unique. Un code déjà utilisé ne peut pas être rejoué.
- **CSRF** : toute écriture exige l'en-tête `Origin` du site et un corps JSON.
- **Rôles** : `admin` (tout), `editeur` (dossiers et PDF, statistiques, rapports), `lecteur` (statistiques, rapports).
  Contrôlés côté serveur à chaque requête. Impossible de supprimer, désactiver ou rétrograder le dernier administrateur.
- **Historique** : connexions, échecs, blocages, comptes, paramètres et exports. Purge automatique après la durée
  de conservation (13 mois par défaut, réglable de 1 à 36 mois).

## Mise en service (une seule fois)

Toutes les commandes se lancent à la racine du dépôt. `wrangler` demande de se connecter à Cloudflare la première fois.

### 1. Bases de données

Une base pour la production et une autre pour les URL d'aperçu : un compte de production ne doit jamais
pouvoir se connecter sur une version de test.

```bash
npx wrangler@4 d1 create lfp-admin
npx wrangler@4 d1 create lfp-admin-preview
npx wrangler@4 d1 execute lfp-admin --remote --file migrations/0001_init.sql
npx wrangler@4 d1 execute lfp-admin --remote --file migrations/0002_statistics.sql
npx wrangler@4 d1 execute lfp-admin-preview --remote --file migrations/0001_init.sql
npx wrangler@4 d1 execute lfp-admin-preview --remote --file migrations/0002_statistics.sql
```

Tableau de bord Cloudflare → **Workers & Pages** → projet `le-francais-en-partage` → **Settings** → **Bindings** →
**Add** → **D1 database** :

| Environnement | Nom de variable | Base |
| --- | --- | --- |
| Production | `DB` | `lfp-admin` |
| Preview | `DB` | `lfp-admin-preview` |

### 2. Secrets

Générez deux valeurs différentes par environnement :

```bash
openssl rand -hex 32   # PASSWORD_PEPPER
openssl rand -hex 24   # ADMIN_SETUP_TOKEN
```

Projet Pages → **Settings** → **Variables and Secrets** → **Add** → type **Secret**, pour **Production** puis **Preview** :
`PASSWORD_PEPPER` et `ADMIN_SETUP_TOKEN`.

**Conservez `PASSWORD_PEPPER` dans un gestionnaire de mots de passe.** S'il est perdu ou modifié, plus aucun mot de passe
ne fonctionne (voir « Secours » ci-dessous).

### 3. Limitation de débit (recommandée, nécessite un domaine personnalisé)

Les règles de pare-feu Cloudflare s'appliquent à un domaine géré par Cloudflare, pas à `*.pages.dev`.
Avec un domaine personnalisé : **Security** → **WAF** → **Rate limiting rules** → **Create rule** :
chemin égal à `/api/admin/auth/login`, méthode `POST`, 10 requêtes par minute et par adresse IP, action **Block** 10 min.
La protection intégrée (blocage après 5 échecs) fonctionne dans tous les cas.

### 4. Premier compte

1. Déployez (push sur `main`), puis ouvrez `https://<votre-site>/admin`.
2. La page **Installation** s'affiche : saisissez `ADMIN_SETUP_TOKEN`, votre identifiant, votre nom et votre mot de passe.
3. Activez la double authentification avec une application (Google Authenticator, Microsoft Authenticator, FreeOTP…)
   et conservez les codes de secours.
4. Supprimez ensuite le secret `ADMIN_SETUP_TOKEN` dans Cloudflare : la page d'installation est désactivée dès
   qu'un compte existe, mais le secret ne sert plus à rien.

## Au quotidien

- **Créer un compte** : *Utilisateurs et accès* → *Nouveau compte*. Un mot de passe provisoire s'affiche une seule fois :
  transmettez-le hors du site (en main propre, par téléphone). Il devra être changé à la première connexion.
- **Mot de passe oublié** : un administrateur clique sur *Mot de passe* sur la ligne du compte (nouveau mot de passe provisoire).
  Aucun e-mail n'est envoyé : le site n'a pas de service d'envoi.
- **Téléphone perdu** : utilisez un code de secours, ou un administrateur clique sur *2FA* sur la ligne du compte.

## Secours : le seul administrateur est bloqué

```bash
PASSWORD_PEPPER=<valeur enregistrée dans Cloudflare> node admin/scripts/reset-password.mjs <identifiant>
```

Le script affiche un mot de passe provisoire et la commande `wrangler d1 execute` à lancer. La double authentification
du compte est réinitialisée : elle sera reconfigurée à la connexion.

## Développement local

```bash
npm ci && npm run build                        # site public → dist/
npm ci --prefix admin && npm run build --prefix admin   # administration → dist/admin/
```

Pour servir le tout avec l'API, créez **hors du dépôt** un dossier contenant des liens vers `functions/`, `dist/` et
`migrations/`, un `wrangler.toml` (base D1 locale `DB`) et un fichier `.dev.vars` (`PASSWORD_PEPPER`, `ADMIN_SETUP_TOKEN`),
puis `npx wrangler@4 d1 migrations apply <base> --local` et `npx wrangler@4 pages dev`.
N'ajoutez pas de `wrangler.toml` au dépôt : il remplacerait la configuration du tableau de bord Cloudflare.

Vérifications : `npm run check --prefix admin` (types de l'interface et de l'API, tests de sécurité).
Les tests de l'administration portent le suffixe `.admin-test.ts` : le `npm test` du site public ne les exécute pas.

## Limites connues

- **Offre gratuite Workers** : 10 ms de calcul par requête. Le hachage du mot de passe (connexion, changement de mot de passe,
  création de compte) peut dépasser cette limite. Si la connexion échoue avec une erreur 1102 ou 503, passez à l'offre
  Workers Paid (5 $ par mois) : ne réduisez pas le nombre d'itérations.
- **Quotas de l'offre gratuite** : chaque PDF servi, chaque page vue et chaque clic déclenche une fonction (100 000 par jour
  inclus) et une écriture en base D1 (100 000 par jour incluses). Les PDF passant désormais par une fonction, **un dépassement
  du quota de fonctions pourrait bloquer l'accès aux PDF jusqu'au lendemain**. Surveillez l'usage dans le tableau de bord
  Cloudflare (Workers & Pages → Metrics) ; si l'audience approche de ce seuil, passez à l'offre Workers Paid (5 $ par mois,
  10 millions de requêtes incluses).
- **Statistiques** : elles commencent le jour de la mise en service ; aucune donnée antérieure n'existe ni n'est estimée.
- **Gestion des PDF** : lecture seule à ce stade (lot 3).
