# Rapport de vérification : nouvelle identité visuelle

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...b1c7f36` (dont 7 corrections et 1 ajout de tests faits pendant la vérification, 2 d'entre elles après la validation)

## Verdict

Prêt pour la PR. Validé par l'utilisateur le 22/12/2026 ; les constats non traités sont reportés en dette.

## Preuves automatiques

Lancées le 22/12/2026, après la dernière correction :

| Commande        | Résultat                                                                                                                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`  | exit 0, 0 erreur, 35 avertissements. Comparés fichier par fichier à `origin/dev` : 5 nouveaux, tous `quotes` dans `src/components/matchLine/` (dette déjà listée, conflit ESLint / Prettier) |
| `npm run build` | exit 0 (`tsc -b` + `vite build`). Seul avertissement : bundle de plus de 500 Ko, déjà présent                                                                                                |
| `npm test`      | 28 fichiers, 446 tests passés, 2 ignorés, 0 échec                                                                                                                                            |

## Critères d'acceptation

Contrôlés contre la version finale du brief (amendements du 21 et du 22/12/2026). « Navigateur » = navigateur intégré
d'Orca (Chromium, Windows), sur `make dev` port 5173 : en anonyme, puis connecté avec les comptes de développement du
seeding de l'identity server (`admin@gmail.com` et `user@gmail.com`, voir son README), avec l'accord de l'utilisateur.

| Critère du brief                                         | Preuve                                                                                                                                                                                                                                                                                                                                                                                                         | Statut                                                                                  |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Lint, build et tests                                     | Section précédente                                                                                                                                                                                                                                                                                                                                                                                             | ok                                                                                      |
| Contrastes AA, deux thèmes                               | `theme.test.ts` (paires texte ≥ 4,5, graphiques ≥ 3) ; ajout pendant la vérification : texte sur les fonds `info`, `warning`, `success`, `error` d'antd (échouait en clair à 2,75:1, corrigé)                                                                                                                                                                                                                  | ok (constat 4 de la revue corrigé)                                                      |
| Nouveau visiteur en sombre, choix mémorisé respecté      | `parseThemeMode` testé (`undefined`, `''`, `'blue'`…) ; navigateur : sans clé, avec `blue` et avec `""` → fond `#0d0e0e` ; `light` conservé au rechargement                                                                                                                                                                                                                                                    | ok                                                                                      |
| Graphiques et tags sur les couleurs du thème             | `chart.test.ts` ; `git grep` : aucun `'green'`, `'red'`, `hsla` ni hexadécimal hors `theme.ts` dans `src/`                                                                                                                                                                                                                                                                                                     | ok                                                                                      |
| Plus de couleur de médaille ni de rareté antd            | `git grep` : aucun `--ant-green/blue/purple/magenta/red/gold`                                                                                                                                                                                                                                                                                                                                                  | ok                                                                                      |
| Podium distinguable sans couleur, ex æquo au même rendu  | Classement en niveaux de gris, clair 375 px et sombre 1440 px : aplat, contour plein, tireté, chiffre seul ; deux 14e au même rendu                                                                                                                                                                                                                                                                            | ok                                                                                      |
| Rareté relative                                          | Table de cas de `getRarity` (1 à 11 niveaux), `getRarityColor` ; `AchievementCard.test.tsx` complété (sommet `✦`, avant-dernier `❖`, groupe bas `◈`, niveau 0 `◇`) ; navigateur en niveaux de gris : avant-dernier (5 / 6), niveau 0, niveaux de l'échelle ; sommet vu en clair et en sombre en forçant, dans la page seulement, la réponse de l'API à 6 / 6 (dégradé or, `✦`, liseré épais, tous les crans)   | ok                                                                                      |
| Symboles auto-hébergés, chiffres alignés                 | « Kicker Symbols » chargée (`unicode-range` des 7 symboles), `kicker-symbols.woff2` servi par l'app ; premier chiffre à 109,39 px sur les lignes ▲, ▼ et « = 0 » (écart 0 px)                                                                                                                                                                                                                                  | ok sous Windows (Chromium d'Orca, pas Chrome) ; Android et iOS : checklist              |
| Victoire, défaite, gain, perte sans couleur              | Niveaux de gris : ▲ / ▼ pleins, pastilles « V » / « D »                                                                                                                                                                                                                                                                                                                                                        | ok                                                                                      |
| Cartes de l'accueil au clavier                           | `DashboardCard.test.tsx` ; navigateur : Tab atteint « Enregistrer un nouveau match », contour 2 px jaune, Entrée ouvre `/public-new-match`                                                                                                                                                                                                                                                                     | ok                                                                                      |
| Plus rien d'antd par défaut                              | Audit DOM de chaque route (sombre et clair, 375 et 1440 px, anonyme, admin et joueur) : aucun `rgb(22, 119, 255)`, aucun texte hors JetBrains Mono / Unbounded / Kicker Symbols, aucune ombre floue. Les illustrations SVG d'antd du 403 et du 404 (dont `#1677ff`) étaient passées à travers l'audit : corrigées, testées                                                                                     | ok                                                                                      |
| Graphique par saison 1 à 8 saisons                       | `chart.test.ts` (8 combinaisons uniques, rebouclage) ; navigateur : 1 saison (en cours, framboise), puis 2 saisons ensemble (framboise plein, encre tireté), distinctes                                                                                                                                                                                                                                        | ok ; 3 saisons et plus : test unitaire seul                                             |
| 14 routes en clair, sombre, 375 px                       | Les 14 routes vues (connecté pour `/new-match`, `/admin/*`, `/invite`) : aucun débordement de page. Le sélecteur de score défile à 375 px, comme sur `origin/dev`                                                                                                                                                                                                                                              | ok ; modérateur non vu (pas de compte de seeding)                                       |
| États chargement, vide, erreur                           | Vide : historique ; erreur : `/auth/callback` (fond local, alerte corrigée), « Connexion requise », 403, 404 ; chargement non provoqué                                                                                                                                                                                                                                                                         | partiel ; bug préexistant : l'historique affiche « vide » quand l'API échoue (dette P1) |
| Aucune requête tierce                                    | Ressources de chaque route visitée, `/invite` compris : seulement `localhost:5173` et l'API locale                                                                                                                                                                                                                                                                                                             | ok                                                                                      |
| Fichier de symboles servi, licence et source versionnées | Onglet réseau ; `src/assets/fonts/kicker-symbols/` (`OFL.txt`, `README.md` avec version 2.008, source, commande)                                                                                                                                                                                                                                                                                               | ok                                                                                      |
| `subset-font` en dev, polices OFL du registre public     | `package.json` (`devDependencies`, aucun script d'install ou de build) ; `package-lock.json` : `registry.npmjs.org`, `OFL-1.1`                                                                                                                                                                                                                                                                                 | ok                                                                                      |
| Éléments admin absents pour joueur et anonyme            | Anonyme : menu sans Admin, aucun bouton de suppression, routes admin → « Connexion requise ». Joueur : menu sans « Codes matchs » ni « Créer joueur », bulle du compte avec « Se déconnecter » seul, aucun bouton de suppression, routes admin → 403. Admin : les deux entrées de menu, « Recalculer les ELOs » et « Inviter » dans la bulle, 20 boutons de suppression. `WithProtectionRoute.test.tsx` ajouté | ok                                                                                      |
| Rendu validé par le demandeur                            | Captures PC et mobile faites pendant la vérification ; serveur `make dev` laissé ouvert sur 5173                                                                                                                                                                                                                                                                                                               | checklist                                                                               |

## Revue de code

Sous-agent indépendant sur `origin/dev...509215a`. Les cinq points de vigilance du plan sont tenus (`Panel` sur une
racine antd, `--kicker-*` sur `:root`, teintes de rareté jamais sur la page, thème corrompu → sombre, `Progress
steps` borné). Droits, routes et requêtes inchangés.

- **Corrigés** :
    - _Revue 1_ : cases de `StatHelper` teintées jusqu'à 84 % (encre claire sur lime à 1,55:1 en sombre) → plafond à
      40 % (≥ 4,78:1 dans les quatre cas, mesuré). Vu dans le navigateur. `d7d25bb`.
    - _Revue 3_ : saison en cours lue en UTC, mais sa progression en heure locale (courbe écrasée à gauche entre 0 h et
      2 h, le 1er jour d'un trimestre) → `getSeasonProgress` en UTC dans `src/utils/currentSeason.ts`, testé sous
      `Europe/Paris` (le cas du 31/03 22 h 30 UTC échouait avec l'ancienne fonction). `158bd78`.
    - _Revue 5_ : `style={{}}` restant dans `Footer.tsx`, fichier touché → `FooterWrapper` dans `Footer.style.tsx`
      (qui n'est plus vide). `bfcd27c`.
    - _Vérification en conditions réelles_ : alerte `warning` de `/auth/callback` illisible en clair (fond `#626964`
      dérivé de l'encre, 2,75:1) → fonds `info` et `warning` teintés depuis le conteneur, test sur les quatre fonds de
      statut. `b484b79`.
    - _Vérification en conditions réelles_ : illustrations par défaut d'antd sur le 403 et le 404 (bleu `#1677ff`,
      violet) → icône `warning` à l'encre, comme « Connexion requise ». Tests `NotFound.test.tsx` et
      `WithProtectionRoute.test.tsx`, qui échouent avec l'ancien `status`. `dd030f2`.
- **Corrigés après la validation** (demande de l'utilisateur, preuves relancées : lint 0 erreur, build ok, 457 tests passés) :
    - _Revue 4_ : la pastille de niveau prend 14 % de la teinte (au lieu de 15 %), comme la carte la plus teintée ; le repère 1 clair repasse à 3,02:1. La part est exportée par `RarityBadge.utils.tsx` et testée sur chaque repère des deux modes (le test échouait à 15 %). `b1c7f36`.
    - _Vérification_ : titres de `Result` en Unbounded par les styles sémantiques du `ConfigProvider` ; test dans `NotFound.test.tsx`, vu dans le navigateur. `189ddb8`.
- **Tests ajoutés** : cas avant-dernier et groupe bas de `AchievementCard` (`92ceb5e`), refus et accès de
  `WithProtectionRoute` (anonyme, joueur, admin).
- **Non traités** (reportés dans `docs/tech-debt.md` à la validation) :
    - _Revue 2_ : le ton `ink` du `Panel` n'est plus utilisé depuis l'amendement des cartes de l'accueil (seulement dans
      les tests et `conventions/styling.md`). Proposition : le supprimer avec `INVERSE_MODE` et ses tests.
    - _Revue 6_ : niveau 0 en sombre `#3c423f` dans le code, `#3a5243` dans le brief, sans décision au journal.
      Proposition : aligner le brief sur le code (cohérent avec le fond quasi-noir neutre).
    - _Revue 7_ : `DeltaTone` exporté sans être importé ailleurs.

## Vérification en conditions réelles

| Vérification                   | Résultat                                                                                                                                                                                                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thème clair et sombre          | Les 14 routes, en anonyme, en admin et en joueur, sans couleur antd ni police système ; alerte de connexion et pages 403 / 404 corrigées                                                                                                                               |
| Largeur mobile (375 px)        | Aucun débordement de page. Défilement horizontal voulu : tableaux, sélecteur de score (déjà sur `origin/dev`). Bulle du compte sur l'en-tête mobile forêt lisible. Pages plein écran : le fond garde une colonne de ≈ 72 px (préexistant, dette P3)                    |
| États chargement, vide, erreur | Vide et erreur vus ; chargement non provoqué ; historique sans état d'erreur (dette P1)                                                                                                                                                                                |
| Navigation                     | Breadcrumb et item actif du menu cohérents sur chaque route ; rechargement sur l'URL ok ; connexion et déconnexion ok                                                                                                                                                  |
| Connexion et rôles             | Admin et joueur vus (comptes du seeding local). Pour se connecter, le frontend de l'identity server a été lancé (`npm run dev` sur 5180) et son `.env` créé depuis `.env.example` (ignoré par git, sinon le formulaire part vers `undefined/login`). Modérateur non vu |
| Données                        | Aucune écriture : ni match, ni code, ni joueur, ni suppression. Le sommet d'un succès a été simulé en modifiant la réponse dans la page seulement                                                                                                                      |

## À faire par l'utilisateur

- [ ] **Modérateur** : écrans d'administration ouverts par URL, lisibles dans les deux thèmes (pas de compte
      modérateur dans le seeding).
- [ ] **Symboles sur Android et iOS** : `◇ ◈ ◆ ❖ ✦ ▲ ▼` jamais en emoji, chiffres alignés dans le classement.
- [ ] **Validation du rendu** : session `make dev` ouverte sur le port 5173 (navigateur d'Orca, connecté en
      `user@gmail.com`).
- [ ] **Hors périmètre, à signaler** : la page de maintenance (`middleware.ts`) garde la palette antd par défaut
      (dette P3).

## Dette et documentation

- **Ajouté à `docs/tech-debt.md`** : les constats non traités de la revue (ton `ink`, niveau 0 sombre et export `DeltaTone`, en P3) ; historique qui affiche « vide » quand l'API échoue (P1) ; « Bonjour undefined »
  pour un compte sans joueur lié (P1, préexistant) ; page de maintenance aux couleurs antd (P3) ; colonne du fond des
  pages plein écran sous `md` (P3). Aucun commentaire `shortcut:` dans la branche. Les dettes repérées pendant
  l'implémentation (carte d'historique en `role="button"`, test `SeasonStats` lent, avertissements `quotes`) y sont
  déjà.
- **Retiré de `docs/tech-debt.md`** : `Footer` de la ligne des `.style.tsx` vides (2 restants) ; décompte des
  `style={{}}` ramené à ~29 dans ~12 fichiers.
- **Doc mise à jour** : contrôlée contre le diff (`conventions/styling.md`, `architecture/styling.md`, ADR 0009 et
  sommaire, glossaire « Rareté » et « Part des joueurs »), rien ne manque. Tous les fichiers de doc du diff font moins
  de 200 lignes. Si le ton `ink` est supprimé (revue 2), `conventions/styling.md` est à mettre à jour.
