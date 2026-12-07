![udata-front-kit](banner.png)

# udata front kit

[![GitHub Actions](https://img.shields.io/github/actions/workflow/status/opendatateam/udata-front-kit/tests.yml?branch=main)](https://github.com/opendatateam/udata-front-kit/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Kit de développement frontend Vue.js permettant de créer des sites thématiques ("verticales") spécialisés basés sur l'écosystème [data.gouv.fr](https://www.data.gouv.fr/). Ce framework fournit les composants, la configuration et l'architecture nécessaires pour déployer rapidement des verticales dédiées à des domaines spécifiques (écologie, météo, défis, etc.).

> [!NOTE]
> Pour une présentation détaillée de l'architecture (arborescence, univers, filtres, composants), voir [doc/architecture.md](doc/architecture.md).

## ⚙️ Configuration

Chaque verticale est configurée dans un fichier `config.yaml` stocké sous [`configs/{site}`](configs).

La variable d'environnement `VITE_SITE_ID` permet de définir la configuration utilisée au lancement de l'application.
Cette variable peut être définie dans le fichier [`.env`](.env) ou ses dérivés.

Les valeurs propres à un environnement de déploiement (`demo`, `preprod`, `prod`) sont surchargées dans `configs/{site}/env/{env}.yaml` : voir [Configuration par environnement](#configuration-par-environnement).

## 🚀 Développement

### Environnement recommandé

[VSCode](https://code.visualstudio.com/)
\+ [Vue - Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar)
\+ [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)

### Installation de pnpm

Ce projet utilise pnpm au lieu de npm. Si vous ne l'avez pas déjà installé :

```sh
# Enable pnpm via Corepack (inclus avec Node.js 20+)
corepack enable pnpm
```

Il existe [d'autres méthodes d'installation si besoin](https://pnpm.io/installation).

### Initialisation du projet

```sh
pnpm install
# vous pouvez ignorer ici les éventuels warnings de type "pnpm approve-builds"

# installe les pre-commit hooks Husky
pnpm run prepare
```

### Commandes de référence

#### Compilation et hot-reload pour le développement

```sh
pnpm run dev
```

#### Compilation et minification pour la production

```sh
pnpm run build
```

#### Tests unitaires via [Vitest](https://vitest.dev/)

```sh
pnpm run test
```

#### Tests end-to-end via [Cypress](https://cypress.io/)

**En environnement de dev** :

Pour lancer les tests _génériques_ communs à tous les sites, qui se trouvent dans `/cypress/e2e/` :

```sh
# Pour lancer la version ligne de commande de cypress :
pnpm run test:e2e

# Pour lancer la version visuelle de cypress :
pnpm run test:e2e:open
```

Pour lancer les tests génériques + les tests spécifiques à site particulier qui se trouvent dans `/cypress/e2e/monsite/` :

```sh
# Pour lancer la version ligne de commande de cypress :
VITE_SITE_ID=monsite pnpm run test:e2e

# Pour lancer un seul test en ligne de commande :
VITE_SITE_ID=monsite pnpm run test:e2e -- --spec cypress/e2e/my/file.cy.js

# Pour lancer la version visuelle de cypress :
VITE_SITE_ID=monsite pnpm run test:e2e:open
```

**Tester un build** :

Dans la CI, on veut lancer les tests sur un build, plutôt que sur un serveur de dev.

```sh
# Build pour monsite
VITE_SITE_ID=monsite pnpm run build
# Run les tests sur le build de monsite
VITE_SITE_ID=monsite pnpm run test:e2e:for_production_build
```

#### Factories pour les tests

Afin de ne pas dépendre de données extérieures pour faire tourner les tests, il est recommandé de "mocker" ou "bouchonner" vos appels APIs.

On utilise la librairie [mimicry-js](https://github.com/Stivooo/mimicry-js) comme factory pour créer des données pour ces mocks.

#### Linting via [ESLint](https://eslint.org/)

```sh
pnpm run lint
```

#### Typage via [tsc](https://www.typescriptlang.org/docs/handbook/compiler-options.html)

```sh
pnpm run hint
```

#### Code formatting with [Prettier](https://prettier.io/)

```sh
pnpm run format
```

### Développement avec agent-vm

[agent-vm](https://github.com/sylvinus/agent-vm) permet de lancer un agent IA dans une VM Lima isolée avec le serveur de développement prêt à l'emploi.

**Installation (une seule fois) :**

```sh
git clone https://github.com/sylvinus/agent-vm.git
cd agent-vm
echo "source $(pwd)/agent-vm.sh" >> ~/.zshrc   # zsh
echo "source $(pwd)/agent-vm.sh" >> ~/.bashrc  # bash
agent-vm setup  # creates a base VM
```

**Configuration du site (optionnel) :**

Créer un fichier `.env.local` à la racine du projet (non versionné) :

```sh
VITE_SITE_ID=ecospheres
```

**Lancement :**

```sh
agent-vm claude
agent-vm opencode
agent-vm codex
```

:warning: Par défaut, `agent-vm` lance l'agent avec toutes les permissions possibles (e.g. `--dangerously-skip-permissions`).

Au démarrage, la VM installe les dépendances puis lance le serveur de développement via [pm2](https://pm2.keymetrics.io/) (redémarrage automatique en cas de crash) sur le port 5173. Le site est accessible sur <http://localhost:5173> et redémarre automatiquement avec les changements dans le code.

Pour aller plus loin (authentification github, clé ssh...), voir [la documentation du runtime.sh de agent-vm](https://github.com/sylvinus/agent-vm#per-user-runtime-agent-vmruntimesh).

## 🚢 Déploiement

### 🔍 Déploiement en preview

Une **review app** est un environnement de prévisualisation temporaire qui permet de tester les changements d'une Pull Request dans un environnement similaire à la production. Un workflow CI/CD dédié ([`.github/workflows/review-app.yml`](.github/workflows/review-app.yml)) gère automatiquement la création, mise à jour et suppression de ces environnements.

Les **review apps** ne sont **pas créées automatiquement** lors de l'ouverture d'une Pull Request. L'auteur de la PR doit **déployer manuellement** les PR qu'il souhaite tester, via l'interface de GitHub Actions.

> **💡 Info** : Une fois qu'une review app est créée pour une PR, elle sera **automatiquement mise à jour** à chaque nouveau commit sur la PR.

**URLs générées** : `https://deploy-preview-{PR_NUMBER}--{SITE}.sandbox.data.developpement-durable.gouv.fr`

#### Comment créer une review app

## Solution 1 - par commentaire sur une PR

1. Ecrire un commentaire du type `/deploy {SITE}` dans la PR (e.g. `/deploy ecospheres`)
2. Une emoji 🚀 apparaîtra sous le commentaire pour indiquer que le déploiement est lancé.
3. Une notification du type `@github-actions github-actions bot deployed to ecospheres-preview ` sur le fil de la PR indiquera que le déploiement est terminé, avec un lien vers le déploiement.

## Solution 2 — sur l'interface web de GitHub Actions

1. **Aller dans l'onglet "Actions"** du dépôt GitHub
2. **Sélectionner "Deploy review app"** dans la liste des workflows
3. **Cliquer sur "Run workflow"**
4. **Choisir** :
   - **Branch** : Le nom de la branche à déployer, correspondant à votre PR
   - **Site** : Le site à déployer (dropdown)
   - **Pull Request number** : Le numéro de votre PR
5. **Cliquer sur "Run workflow"**

### 🏭 Déploiement en preprod et en production

#### Comment déployer en préproduction et en production

##### Solution 1 : Script de déploiement local (recommandé)

Un script bash `scripts/deploy.sh` simplifie le processus de déploiement en deux étapes. Ce processus repose sur des branches par environnement (`{site}-{env}`) et sur des Pull Requests entre ces branches. Il ne s'applique donc qu'aux sites qui suivent ce modèle (voir [Sites déployés directement depuis `main`](#sites-déployés-directement-depuis-main) sinon).

**Prérequis :** [GitHub CLI (`gh`)](https://cli.github.com/) et `jq` installés, `gh` authentifié.

###### Étape 1 : Préparer le déploiement

Crée une branche de merge temporaire, fusionne les changements (avec résolution de conflits si nécessaire), et crée une PR draft :

```bash
# Pour demo/preprod (source = main par défaut)
./scripts/deploy.sh prepare <site> <env>

# Pour prod (--source obligatoire)
./scripts/deploy.sh prepare <site> prod --source <site>-preprod
```

**Exemples :**

```bash
./scripts/deploy.sh prepare ecospheres demo
./scripts/deploy.sh prepare ecospheres prod --source ecospheres-demo
```

Le script :

- Crée une branche `{site}-{env}-merge` depuis `{site}-{env}`
- Fusionne la branche source dans cette branche
- En cas de conflits, vous les résolvez localement puis relancez la commande
- Pousse la branche et crée une PR draft
- Poste un commentaire `/deploy {site}` pour créer une review app

###### Étape 2 : Déployer

Après validation et approbation de la PR, lancez le déploiement avec l'URL ou le numéro de la PR :

```bash
./scripts/deploy.sh deploy <pr>

# Exemples
./scripts/deploy.sh deploy 123
./scripts/deploy.sh deploy https://github.com/opendatateam/udata-front-kit/pull/123
```

Le script :

- Vérifie que la PR est ouverte et approuvée
- Merge la PR et supprime la branche de merge
- Déclenche le workflow de déploiement, qui crée le tag et construit l'image
- Pour les déploiements **prod** : demande au workflow de créer une release GitHub avec changelog auto-généré

**Arguments :**

| Argument | Valeurs possibles                                      |
| -------- | ------------------------------------------------------ |
| `<site>` | Déterminé dynamiquement depuis les dossiers `configs/` |
| `<env>`  | `demo`, `preprod`, `prod`                              |

**Options :**

| Option               | Description                                                               |
| -------------------- | ------------------------------------------------------------------------- |
| `--source <branch>`  | Branche source (obligatoire pour prod, défaut : `main` pour demo/preprod) |
| `--ignore-git-clean` | Ignore la vérification de l'état git (utile pour les tests)               |
| `--skip-release`     | Ne pas créer de release GitHub (prod uniquement)                          |

##### Solution 2 : Interface GitHub Actions

Le déploiement peut aussi être déclenché manuellement via l'interface GitHub Actions :

1. **Aller dans l'onglet "Actions"** du dépôt GitHub
2. **Sélectionner "Deployment of a given site on a given env"** dans la liste des workflows
3. **Cliquer sur "Run workflow"**
4. **Choisir** :
   - **Site** : Le site à déployer (dropdown avec les sites disponibles)
   - **Environment** : L'environnement cible (`demo`, `preprod`, ou `prod`)
   - **Ref** : Optionnel, la branche à déployer (défaut : `{site}-{env}`). Si cette branche n'existe pas, le workflow se rabat automatiquement sur `main`. C'est le cas des sites sans branche `{site}-{env}` dédiée (voir plus bas).
   - **Create release** : Créer une release GitHub (désactivé par défaut)
5. **Cliquer sur "Run workflow"**

#### Architecture de déploiement en preprod et en production

Le déploiement s'articule autour d'un tag `{site}-{env}-{YYYYMMDD}-{N}`, et repose sur un unique workflow, **`deploy-site.yml`**, composé de trois jobs :

1. **`tag`** : calcule le prochain tag pour le jour courant, le crée sur la branche `{site}-{env}` (ou `main`, voir plus bas) et le pousse.
2. **`build`** : construit l'image à partir du tag et la pousse sur le registre en `{site}-{env}:{YYYYMMDD}-{N}` et `{site}-{env}:latest`.
3. **`release`** : crée la release GitHub si `create_release` est activé.

Le workflow est déclenché exclusivement par `workflow_dispatch` : pousser un tag à la main ne construit rien. L'infrastructure récupère ensuite l'image depuis le registre et la déploie automatiquement dans l'environnement cible.

#### Workflow de déploiement recommandé

:warning: Cette section est une recommandation, chaque verticale/site est libre de définir ses propres processus.

##### Déploiement régulier

- La branche `main` recueille les fonctionnalités au fur et à mesure de leur développement.
- La branche `{site}-preprod` est utilisée pour les déploiements sur <https://{site}.preprod.data.gouv.fr>.
  - On commence par créer une Pull Request depuis `main` vers `{site}-preprod` ;
  - Une fois cette PR validée, on déploie via `scripts/deploy.sh` ou via l'UI GitHub Actions (cf plus haut).
- La branche `{site}-prod` est utilisée pour les déploiements sur <https://{site}.data.gouv.fr>.
  - Même processus que pour la preprod, mais en créant une PR depuis `{site}-preprod` vers `{site}-prod`.

##### Correctif urgent (hotfix)

Un correctif urgent (code ou configuration) est d'abord mergé sur `main`, puis reporté sur `{site}-{env}` par cherry-pick. `main` reste ainsi la référence : un changement est toujours fait sur `main` avant d'arriver sur une branche `{site}-{env}`.

1. Créer une PR vers `main` avec le correctif, et la merger (squash).
2. Reporter le commit dans une branche créée depuis la branche cible :

   ```shell
   git fetch origin
   git switch -c hotfix/<mon-correctif> origin/<site>-<env>
   git cherry-pick -x <commit-sur-main>
   git push -u origin hotfix/<mon-correctif>
   ```

3. Créer une PR vers `{site}-{env}`. Commenter `/deploy {site}` pour obtenir une review app avec la configuration de cet environnement.
4. Une fois la PR validée, déployer avec `./scripts/deploy.sh deploy <pr>` (ou merger et utiliser l'UI github pour déployer `{env}`).

Le prochain déploiement régulier intègre le même changement depuis `main`. Un conflit n'est possible que si ces lignes ont encore été modifiées sur `main` entre-temps : garder alors la version de `main`.

#### Sites déployés directement depuis `main`

Certains sites (peu déployés, sans distinction demo/preprod) n'ont pas de branche `{site}-{env}` et sont déployés directement depuis `main`, par exemple `defis` ou `hackathon`.

Pour ces sites, `scripts/deploy.sh` ne s'applique pas car il n'y a pas de branche `{site}-{env}` à préparer, ni de PR à créer. Le déploiement se fait uniquement via l'**interface GitHub Actions** (cf plus haut). Choisir le site, l'environnement `prod`, et laisser **Ref** vide. Le workflow détecte l'absence de branche `{site}-prod` et se rabat automatiquement sur `main`.

### Configuration par environnement

Les valeurs propres à un environnement de déploiement (`demo`, `preprod`, `prod`) sont définies dans `configs/{site}/env/{env}.yaml`, sur `main`. Ce fichier ne contient que les clés qui diffèrent de `config.yaml` (URL de data.gouv.fr, client OAuth, `canonical_url`, meta `robots`, Sentry, identifiants de topics/organisations, etc.).

La variable `VITE_DEPLOY_ENV` (positionnée automatiquement par le workflow de déploiement, et par les review apps et la CI pour une PR vers une branche `{site}-{env}`) sélectionne l'environnement. Sans elle, seul `config.yaml` est utilisé : c'est le cas en développement local, et sur les review apps et dans la CI pour les autres PR.

Le fichier d'environnement est appliqué comme un [JSON Merge Patch (RFC 7396)](https://www.rfc-editor.org/rfc/rfc7396) :

- les objets sont fusionnés clé par clé ;
- les scalaires et les listes sont remplacés en entier ;
- `null` supprime la clé (ex : `networks: null` pour désactiver une fonctionnalité).

La configuration résolue est publiée par le build sous `/site-config.json` (ex : <https://ecologie.data.gouv.fr/site-config.json>), notamment à destination des outils externes (ex : `udata-front-kit-seo`). En local, `/site-config.json` n'est pas disponible mais `VITE_DEPLOY_ENV=<env> pnpm build` génère `dist/site-config.json`, et `VITE_DEPLOY_ENV=<env> pnpm dev` lance un site avec sa configuration pour `{env}`.

Un test ([`scripts/__tests__/configs.test.ts`](scripts/__tests__/configs.test.ts)) vérifie que chaque fichier d'environnement porte le nom d'un environnement de déploiement, ne surcharge que des clés existant dans `config.yaml` (fautes de frappe, clés renommées), conserve le type de chaque valeur (objet, liste ou scalaire), et ne réutilise pas un client OAuth de `config.yaml` sur une autre instance.

Toute la configuration, quel que soit l'environnement, est maintenue sur `main` : une modification de `configs/` n'arrive sur une branche `{site}-{env}` que depuis `main` (déploiement régulier ou [correctif urgent](#correctif-urgent-hotfix)).

## 📚 Bibliothèques et plugins utilisés

### 📦 Bibliothèques

- `@datagouv/components` - Composants officiels de data.gouv.fr
- `@gouvminint/vue-dsfr` - Intégration Vue.js du Design System de l'État
- `@gouvfr/dsfr` - Design System de l'État Français
- `@vueuse/core` - Utilitaires Vue.js (useTitle, etc.)
  - `@vueuse/integrations` - Intégrations supplémentaires de VueUse (focustrap)
- `unplugin-auto-import` - Auto-import d'API Vue.js et vue-dsfr
- `@unhead/vue` - Gestion du SEO et des métadonnées

### 🧹 Formatage et validation du code

- `eslint` - `eslint.config.mjs`
  - `typescript-eslint`
  - `eslint-plugin-json`
  - `eslint-plugin-vue`
- `prettier` - `.prettierrc.mjs`
  - `prettier-plugin-organize-imports` // organise et/ou supprime les imports des fichiers

À chaque `git commit`, `husky` lance `lint-staged` qui formate les fichiers "staged" avec `prettier`.

## Configuration SEO

### sitemap.xml et robots.txt

Le référencement des verticales est géré via la section `website.seo` du fichier de configuration. Cette configuration pilote la génération de `robots.txt` et `sitemap.xml` par le package [`udata-front-kit-seo`](https://github.com/opendatateam/udata-front-kit-seo), qui lit la configuration résolue publiée par chaque site (`/site-config.json`, cf [Configuration par environnement](#configuration-par-environnement)) et génère les fichiers pour chaque couple site/environnement.

Les clés dans `sitemap_xml` (`topics_pages`, `datasets_pages`, `dataservices_pages`) doivent correspondre aux identifiants définis dans la section `pages:` du fichier de configuration.

Le sitemap ne doit lister que des pages dont l'URL canonique est sur le site lui-même. Les pages de détail génériques des jeux de données et des API ayant leur URL canonique sur data.gouv.fr ne doivent pas y figurer. Les topics et les pages ayant une URL canonique propre (ex : `indicators` sur ecospheres) peuvent y figurer.

Exemple :

```yaml
website:
  seo:
    canonical_url: https://site.data.gouv.fr
    meta:
      keywords: 'mots-clés, séparés, par, virgules'
      description: 'Description du site'
      robots: 'index, follow' # 'noindex, nofollow' pour demo/preprod
    robots_txt:
      disallow:
        - /admin
    sitemap_xml:
      topics_pages:
        - bouquets
      datasets_pages:
        - indicators
      dataservices_pages: []
```

### Gestion des meta tags dans l'application

- Les meta `robots` sont injectés au niveau du template HTML (`index.html`) lors du build via `vite.config.mts`
- Les meta `keywords` et `description` globaux peuvent être définis dans `website.seo.meta`
- Pour les meta tags dynamiques par page (Open Graph, descriptions spécifiques, etc.), utilisez le composable `useHead` de [`@unhead/vue`](https://unhead.unjs.io/) directement dans vos composants Vue (voir exemples dans `src/custom/*/views/`)
- Le `canonical_url` est utilisé comme base pour les liens canoniques

## Configurer Sentry pour surveiller les erreurs

Après avoir créé votre projet (VueJs) sur sentry, voici la configuration à ajouter à votre fichier de config pour activer Sentry dans votre projet :

```
sentry:
  domain_url: 'https://errors.data.gouv.fr/' # Ou tout autre domaine où vous hébergez votre sentry
  dsn: 'https://c8268303ac0799edda45ced7faa7e0a0@errors.data.gouv.fr/38' # Vous trouverez ce DSN lors de l'initialisation de votre projet dans Sentry
  environment: 'preprod' # Ou autre (par exemple 'production'), selon l'environnement de déploiement
  tracesSampleRate: 0.1 # Optionnel, active le suivi des performances (chargements de page, navigations, requêtes) sur 10 % des navigations
```

D'autres éléments de configuration sont disponibles dans le fichier [src/model/config.ts](./src/model/config.ts)

## Configurer l'authentification OAuth

OAuth permet aux utilisateurs de se connecter à une verticale avec leur compte data.gouv.fr. Le site utilise le flux _Authorization Code_ avec PKCE, via un client OAuth public (sans secret). Le jeton obtenu est ensuite joint aux appels à l'API data.gouv.fr pour les actions authentifiées.

### Paramètres

```yaml
datagouvfr:
  base_url: https://demo.data.gouv.fr # instance data.gouv.fr utilisée pour la connexion
  oauth_client_id: 6ae2255fc8f9fa6f88af573f # client OAuth enregistré sur cette instance

website:
  oauth_option: true # active les routes /login, /login/callback et /logout, et le bouton de connexion
```

L'URL de callback n'est pas configurable : elle vaut toujours `{origine du site}/login/callback`.

### Configuration par environnement

Un client OAuth n'existe que sur l'instance où il a été créé : `base_url` et `oauth_client_id` doivent donc toujours être modifiés ensemble. Ces valeurs sont définies dans `config.yaml`, et surchargées si besoin dans `env/{env}.yaml` (voir [Configuration par environnement](#configuration-par-environnement)).

Exemple pour `ecospheres` :

| Branche           | `base_url`                  | `oauth_client_id`          |
| ----------------- | --------------------------- | -------------------------- |
| `ecospheres-demo` | `https://demo.data.gouv.fr` | `6ae2255fc8f9fa6f88af573f` |
| `ecospheres-prod` | `https://www.data.gouv.fr`  | `66fa76d405b98d06ca73854a` |

Une preprod peut viser `demo.data.gouv.fr` ou `www.data.gouv.fr` selon les sites : son client doit être enregistré sur l'instance choisie.

:warning: Sur les review apps, la connexion ne fonctionne que si `base_url` vise `demo.data.gouv.fr`, seule instance acceptant les URLs de callback avec wildcard.

### Demander un client OAuth à data.gouv.fr

Il faut un client par instance. La demande se fait auprès de l'équipe data.gouv.fr, en précisant :

- le nom du site ;
- l'instance visée (`demo.data.gouv.fr` ou `www.data.gouv.fr`) ;
- le type de client : public (sans secret), flux _Authorization Code_ avec PKCE (`S256`), scope `default` ;
- les URLs de callback, listées ci-dessous.

| Environnement       | Instance                  | URL de callback                                                                              |
| ------------------- | ------------------------- | -------------------------------------------------------------------------------------------- |
| Développement local | `demo.data.gouv.fr` seule | `http://localhost:5173/login/callback`                                                       |
| Review apps         | `demo.data.gouv.fr` seule | `https://deploy-preview-*--{site}.sandbox.data.developpement-durable.gouv.fr/login/callback` |
| Preprod             | Celle de `base_url`       | `https://{domaine de preprod}/login/callback`                                                |
| Production          | `www.data.gouv.fr`        | `https://{domaine de production}/login/callback`                                             |

`{site}` est l'identifiant du site dans [`configs/`](configs) (par exemple `ecospheres`). Il peut différer du domaine public (par exemple `ecologie.data.gouv.fr`).

## 👥 Auteurs

- data.gouv.fr, Direction interministérielle du numérique.
- Ecolab, Commissariat général au développement durable, Ministère en charge de l&rsquo;environnement.

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE.md) pour plus de détails.

## 🆘 Support

- **Issues** : [GitHub Issues](https://github.com/opendatateam/udata-front-kit/issues)
- **Formulaire de contact** : [Formulaire de support](https://support.data.gouv.fr/)
