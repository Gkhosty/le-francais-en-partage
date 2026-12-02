# Espace d'administration (/admin)

L'administration est une application distincte du site public, ajoutée sans modifier ce dernier.

| Élément | Emplacement |
| --- | --- |
| Interface (React + TypeScript, Vite) | `admin/`, construite dans `dist/admin/` |
| API sécurisée (Cloudflare Pages Functions) | `functions/api/admin/` |
| Service de l'interface sous `/admin/…` | `functions/admin/[[path]].ts` |
| Schéma de la base (Cloudflare D1) | `migrations/0001_init.sql` |
| Script de secours (mot de passe) | `admin/scripts/reset-password.mjs` |

Les fonctions ne s'exécutent que sur `/admin/*` et `/api/admin/*` : toutes les autres adresses (pages du livret, `/docs/…`)
restent servies en statique, exactement comme avant.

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
npx wrangler@4 d1 execute lfp-admin-preview --remote --file migrations/0001_init.sql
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
- **Statistiques de fréquentation** : non collectées à ce stade (lot 2). Aucun chiffre n'est estimé.
- **Gestion des PDF** : lecture seule à ce stade (lot 3).
