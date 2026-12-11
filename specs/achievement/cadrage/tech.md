# Persona Tech : Succès

## Ce que je retiens

À jour des réponses des tours 1 à 4 (Q1 à Q32, Q15 bis, Q24 bis) et de la révision du backend (top 2 / top 3). Mon
angle est entièrement tranché.

### Solution retenue (vue technique)

- **Où** :
    - les succès ne s'affichent que sur la **fiche joueur**, pareil pour tous les rôles (Q2 a) ;
    - ils forment une section « Succès » dans la colonne principale, entre les cartes « % Victoire / ELO actuel » et la
      courbe d'ELO (Q7 a).
- **Forme** :
    - une carte compacte par succès, avec le nom ludique en titre et le libellé du glossaire en sous-titre (Q22 a) ;
    - noms et icônes, toutes présentes dans FontAwesome gratuit 6.7.2 (paquet `solid`) :

        | Code                | Nom             | Icône                            |
        | ------------------- | --------------- | -------------------------------- |
        | `MATCHES_PLAYED`    | Habitué         | ballon                           |
        | `WINS`              | Cible à abattre | cible (Q31 a)                    |
        | `DISTINCT_PARTNERS` | Libertin        | poignée de main                  |
        | `ELO_PEAK`          | Vers l'infini…  | fusée (Q31 a)                    |
        | `SEASON_CHAMPION`   | Sur le trône    | couronne, en or                  |
        | `SEASON_TOP_TWO`    | Famille royale  | dame d'échecs, en argent (Q30 c) |
        | `SEASON_TOP_THREE`  | À la cour       | tour d'échecs, en bronze (Q30 c) |

        L'or, l'argent et le bronze viennent des couleurs de médaille du thème, en clair et en sombre ;

    - le détail des niveaux s'ouvre dans une fenêtre (Q8 a) ;
    - tout le catalogue est affiché dans l'ordre de la réponse, y compris les succès non obtenus (Q1 a).
- **Sommet d'ELO** :
    - sans valeur, il affiche « Non obtenu », sans valeur ni progression (Q23 a) ;
    - au niveau 0 avec une valeur, il n'a pas de barre, mais la valeur face au seuil reste écrite (Q26 a) ;
    - aucune explication de la règle (Q10).
- **Pas d'annonce** « succès obtenu » après un match (Q3 d).
- **États de la section** (Q18 a) :
    - `401` ou `404` sur la lecture : section masquée aussitôt, sans nouvelle tentative (endpoint absent avant le
      déploiement du backend, ou joueur inconnu) ;
    - tout autre échec : « Impossible de charger les succès » avec « Réessayer ».
- **Fiche joueur**, corrigée là où la feature la touche :
    - UUID entier exigé, aucun appel avant cette vérification, identifiant invalide → page introuvable (Q17 a) ;
    - si ses stats échouent, joueur inconnu compris (l'API répond `400`), la fiche affiche « Impossible de charger la
      fiche du joueur » avec « Réessayer » (Q19 a) ;
    - la fiche d'un joueur **sans match** s'affiche au lieu de planter, avec le catalogue à 0 (Q27 b). Ses deux
      pourcentages de « % Victoire » (Général et Saison) valent « — », et « ELO actuel » garde son « ??? » (Q28 b) ;
    - la valeur « Saison » des cartes « % Victoire » et « ELO actuel » lit la **saison en cours**, et non plus la
      dernière saison jouée. Elle reste vide si le joueur n'y a pas joué : « — » pour le pourcentage, « ??? » pour
      l'ELO (Q29 a). Le calcul de la saison en cours devient une fonction partagée et testée, et ses 6 copies
      existantes restent en dette P3 ;
    - les écarts P2 restent pour la PR de migration (Q19 a).
- **Textes existants modifiés** :
    - sous-titre de la carte « Partenaires » (Q6) ;
    - recalcul : « Recalcul de l'ELO effectué », et « Impossible de recalculer l'ELO » en cas d'échec, via le feedback
      de la convention (Q11 a, Q20 a) ;
    - création d'un joueur : « Joueur créé » (Q25 a).

### Données et contrats

- **Un seul échange hors du dépôt**, une lecture : `GET /api/v1/kicker/players/{playerId}/achievements` (API
  hubscore). Il est **existant** sur la branche hubscore `feat/achievement`, avec un **contrat confirmé tel quel**
  (Q12 a) : lecture par joueur, publique, sans pagination. L'endpoint n'est pas en production.
- **Réponse `200`** : tout le catalogue, dans l'ordre d'affichage. Chaque élément contient :
    - `code` ;
    - `level` (`0` si aucun niveau) ;
    - `currentValue` (nombre ou `null`) ;
    - `levels` : liste de `{ level, threshold, unlockedAt }`, où `unlockedAt` est un instant ISO 8601 UTC, ou `null`.
- **Erreurs** : `404` « Player not found » et `400` « Invalid value for parameter 'playerId' ».
- **Catalogue après la révision du backend** : les 7 codes sont `MATCHES_PLAYED`, `WINS`, `DISTINCT_PARTNERS`,
  `ELO_PEAK`, `SEASON_CHAMPION`, `SEASON_TOP_TWO` et `SEASON_TOP_THREE`. Les anciens codes `SEASON_RUNNER_UP` et
  `SEASON_THIRD` ne sont plus renvoyés, et le front ne les connaît pas. La forme du contrat est inchangée.
- **Déploiement** : le front peut partir en production avant le backend, puisque la section est alors masquée
  (Q13, Q18 a). `backend-contract.md` dit encore « le front ne part pas en production avant le backend » : c'est
  dépassé par ces décisions.
- **Le `401` d'un anonyme ne doit jamais déclencher de refresh**, sans quoi il serait envoyé vers la déconnexion. La
  lecture se fait donc sans refresh de session (convention des endpoints publics).
- **Côté front** : nom ludique, libellé du glossaire, icône FontAwesome (pas d'emoji) et unité sont définis par code.
  Un code inconnu est ignoré. Les seuils sont lus dans la réponse.
- **Rafraîchissement** (Q14 a) : les quatre mutations invalident les succès **et** les données dérivées, avec des
  fabriques de clés. Cela solde la dette P1 correspondante.
- **Stats de la fiche** : pour un joueur sans match, l'API renvoie une liste de saisons vide et des victoires et
  défaites à `null`, pas à `0`. Le type du front doit l'admettre, et le % de victoire sans match vaut « — » au lieu
  de diviser 0 par 0 (Q28 b).
- **Saison en cours** (Q32 a) : la fonction partagée la calcule en **UTC**, comme le découpage actuel du backend. La
  valeur « Saison » suit ainsi toujours les données de l'API, même pendant la première ou les deux premières heures
  du trimestre à Paris. Exemple : le 1er janvier à 0 h 30 à Paris, soit 23 h 30 UTC la veille, la saison en cours est
  encore T4. Une ligne de dette lie cette fonction à la dette de fuseau hubscore : quand le backend découpera en
  `Europe/Paris`, la fonction devra suivre. Les 6 copies existantes restent en dette P3 : 5 suivent le fuseau du
  navigateur, 1 suit UTC.
- **Aucune écriture.** Les contrats existants sont inchangés.

### Règles utiles à l'affichage (vue technique)

- Le **prochain seuil** est le premier niveau sans date. Si tous les niveaux sont datés, le niveau maximal est
  atteint.
- Plusieurs niveaux peuvent avoir la même date.
- `currentValue` à `null` est traité de façon générique.
- **Dates** : date seule, podiums compris (Q9 b), en `Europe/Paris` quel que soit le navigateur (Q15 bis a). On note
  en dette front seulement que les dates existantes restent au fuseau du navigateur (Q21 a).

### Tests

- Toute logique pure est testée dans un test colocalisé, avec les valeurs du contrat :
    - correspondance code → textes et icône, code inconnu ignoré, anciens codes absents ;
    - prochain seuil et niveau maximal ;
    - barre du Sommet d'ELO absente au niveau 0, et affichage d'une valeur vide ;
    - date en `Europe/Paris`, avec des tests en `TZ=UTC` (par exemple `2026-07-01T00:00:00Z` → `01/07/2026`) ;
    - validation stricte de l'identifiant ;
    - tri des erreurs de lecture (un cas par statut : `401` et `404` masquent, les autres affichent l'erreur) ;
    - % de victoire sans match (« — ») ;
    - saison en cours en UTC, avec une horloge figée aux instants de frontière (par exemple
      `2026-12-31T23:30:00Z`, soit 1er janvier 0 h 30 à Paris → T4 2026 ; `2027-01-01T00:00:00Z` → T1 2027) ;
    - choix des stats de la saison en cours, vide si le joueur n'y a pas joué.
- Les hooks de données ne sont pas testés. Un composant testé reçoit ses données en props.
- **Vérification en conditions réelles** contre l'API locale du worktree hubscore. Après `make rebuild` (Q16 a) :
    - Colin Dalaska n'a aucun match, avec un catalogue à 0 et la fiche sans match ;
    - Niki Lauda est à 9 matchs, et son 10e match par code d'accès sert de preuve ;
    - les podiums sont à comparer au classement affiché.
      Dans la base actuelle, Elise Belleplace n'a aucun match. Colin Dalaska en a 1 (match gardé par la vérification
      backend).
- Le cas « endpoint absent » se vérifie contre une API sans la route.

### Décisions

- **Tours 1 à 4** : Q12 a, Q13, Q14 a, Q15 bis a, Q17 a, Q18 a, Q19 a, Q20 a, Q21 a, Q27 b, Q28 b, Q29 a, Q30 c,
  Q31 a, Q32 a.
- **Dette à ajouter à la vérification** :
    - la saison en cours est calculée en UTC, liée à la dette de fuseau hubscore (Q32 a) ;
    - les dates existantes restent au fuseau du navigateur (Q21 a) ;
    - aucun filet d'erreur de rendu : une erreur de rendu démonte toute l'app (page blanche) ;
    - le type `PlayerStats` déclare un `rank` que l'API ne renvoie pas.
- **Principe de dette** retenu (Q14, Q19, Q20) : on solde les P1 portées par le code modifié, et les P2 attendent la
  PR de migration. Appliqué par analogie :
    - Q6 (carte « Partenaires ») et Q25 (création d'un joueur, qui garde `message.useMessage()`) ne changent qu'un
      texte ;
    - leurs P2 restent.
- **Conventions appliquées par défaut** :
    - nouveaux hooks et types dans la structure cible ;
    - icônes FontAwesome, couleurs de médaille existantes ;
    - fiche joueur legacy non déplacée ;
    - ni style inline ni couleur en dur dans le nouveau code.
- **Aucun ADR.**
- **En attente** : rien sur mon angle.

### Hors périmètre (vue technique)

- Toute modification du backend : notification, lecture groupée, saison du podium, `404` pour un joueur inconnu sur
  les stats.
- L'annonce d'un succès obtenu (Q3 d).
- Le bouton « Voir ma fiche » : il fait l'objet d'une issue GitHub avec un brief rapide, créée par le PO (Q24 bis a).
  Il est faisable sans backend, puisque le profil connecté porte l'identifiant du joueur lié.
- Le remplacement des 6 copies du calcul de la saison en cours (dette P3, Q29 a).
- La migration de la fiche joueur vers la structure cible ; un filet d'erreur de rendu global (voir les faits).

## Faits trouvés

- **Révision du backend vérifiée dans le code** (commit hubscore `2ce3e9e`) :
    - `SEASON_TOP_TWO` est en `@Order(60)`, avec la place 2 et les seuils 1, 3, 5, 8, 12 ;
    - `SEASON_TOP_THREE` est en `@Order(70)`, avec la place 3 et les seuils 1, 3, 5, 10, 15 ;
    - les classes `SeasonRunnerUp…` et `SeasonThird…` sont supprimées
      (`hubscore/.../service/achievement/SeasonTopTwoAchievementRule.java:12-16`, `SeasonTopThreeAchievementRule.java:12-16`) ;
    - DTO et contrôleur sont inchangés. L'API locale renvoie bien la nouvelle forme.
- `GET /api/v1/kicker/**` est public, sur la branche comme en production (`SecurityConfig.java:105-108`). En
  production, une route inconnue donne `401` à un anonyme : le `404` est renvoyé vers `/error`, qui n'est pas public
  (`SecurityConfig.java:109`). Un connecté reçoit `404`.
- **Joueur inconnu sur les stats** : `400` `{"message":"Player not found"}`, constaté sur l'API locale. Le service
  lève une `RuntimeException`, que le handler transforme en `400`
  (`hubscore/.../service/impl/KickerStatServiceDefault.java:193-197`).
- **Joueur sans match**, constaté sur l'API locale avec Elise Belleplace :
    - l'API renvoie `"seasonalStats":[]` et `"allTimeStats":{"wins":null,"losses":null,"eloHistory":[]}` ;
    - la somme sur zéro ligne vaut `NULL` (`hubscore/.../repository/KickerMatchRepository.java:229-233`) ;
    - aucune ligne de saison n'est produite (`KickerEloSeasonalRepository.java:296-306`).
- **Cause de la page blanche (Q27)** :
    - `Player.tsx` lit `data.seasonalStats[0].wins` et `data.seasonalStats[0].eloHistory`
      (`src/modules/player/Player.tsx:59-60`, `:82`). Avec une liste vide, le rendu lève une `TypeError` ;
    - aucun `ErrorBoundary` ni `errorElement` n'existe dans `src/` : toute l'app se démonte, d'où la page blanche ;
    - le % de victoire général calcule `null / (null + null)`, soit `NaN` (`Player.tsx:49`) ;
    - l'ELO actuel affiche `'???'` (`:76`) ;
    - les courbes d'ELO gèrent déjà les listes vides (`GlobalElo.tsx:207`, `SeasonedElo.tsx:360`).
- **Type `PlayerStats` faux** : il déclare `wins: number` et `losses: number` alors que l'API peut renvoyer `null`. Il
  déclare aussi un `rank` que la réponse ne contient pas (`src/types/PlayerStats.type.ts:28-41`).
- **Carte « Saison » de la fiche** :
    - elle affiche `seasonalStats[0]`, la dernière saison **jouée**, triée par année puis trimestre décroissants
      (`KickerEloSeasonalRepository.java:302-304`), et non la saison en cours ;
    - sur l'API locale, trois joueurs du seed ont T2 2026 comme première saison (de Saint-Croix, Miqloo, Padidé) :
      leur fiche affiche les % et l'ELO de T2 sous « Saison » en plein T4 ;
    - cet écart n'est pas listé en dette ;
    - le calcul de la « saison courante » est déjà réimplémenté 6 fois (dette P3 `docs/tech-debt.md:71`).
- **Message de création d'un joueur** : il est à
  `src/modules/newMatch/components/createPlayer/CreatePlayer.tsx:23`, qui a déjà un `onError` (`:26`) et utilise
  `message.useMessage()` (`:10`, dette P2 `docs/tech-debt.md:39`).
- **Recalcul de l'ELO** :
    - message à `Logged.tsx:32-35`, sans `onError` (`:29-37`), avec `message.useMessage()` (`:17`, `:62`) ;
    - le backend annule tout le recalcul si la réévaluation des succès échoue.
- **Client HTTP** : un `401` déclenche un refresh puis la déconnexion (`src/auth/http.ts:42-57`). D'où la nécessité
  de `skipAuthRefresh` (`docs/process/add-an-endpoint.md:69`).
- **TanStack Query** : 3 nouvelles tentatives par défaut, soit environ 7 s avant l'erreur
  (`docs/architecture/data-fetching.md:37`).
- **Mutations** :
    - la création connectée, la création par code et la suppression n'invalident que `['matches']`
      (`useMatch.ts:98-100`, `:118-120`, `:131-133`) ;
    - le recalcul n'invalide que `['global-stats']` (`useStats.ts:27-29`) ;
    - les clés sont écrites à la main.
- **Dates** : affichées au fuseau du navigateur (`MatchCard.tsx:36`, `HistoryColumns.tsx:147`, `GlobalElo.tsx:33`,
  `KickerMatchCodes.tsx:28`). Les tests tournent en `TZ=UTC` (`vite.config.ts:13`). La convention hubscore fait
  voyager les instants en UTC (`hubscore/docs/conventions/api-design.md:60`, `:69-70`).
- **Icônes et couleurs** :
    - FontAwesome uniquement (`docs/conventions/components.md:106`) ;
    - les icônes retenues existent toutes dans `@fortawesome/free-solid-svg-icons` 6.7.2 : `faFutbol` (ballon),
      `faBullseye` (cible), `faHandshake` (poignée de main), `faRocket` (fusée), `faCrown` (couronne),
      `faChessQueen` (dame) et `faChessRook` (tour) ;
    - `faChessQueen` et `faChessRook` existent aussi en version `regular` ;
    - la montée de FontAwesome en 7 est reportée en dette, avec « revoir les icônes renommées »
      (`docs/tech-debt.md:86`) : ces icônes seront à revérifier à ce moment-là ;
    - `--kicker-tag-{gold,silver,bronze}-{bg,color}` existent, en clair et en sombre (`ThemeProvider.tsx:42-47`).
- **Calcul de la saison en cours** :
    - 5 copies existantes utilisent l'heure du navigateur (`SeasonedElo.tsx:45`, `SeasonTag.tsx:17`,
      `RankingSummaryCard.tsx:22`, `SeasonStats.tsx:17-18`, `quarterChanges.ts:10`, `:21-22`) ;
    - 1 utilise UTC (`src/modules/mainStats/components/seasonChoice/components/SeasonCard.tsx:64-67`). Le backend groupe les saisons par
      `EXTRACT(QUARTER …)` sur la date des matchs, à 0 h UTC (`hubscore/docs/tech-debt.md:28`). La convention hubscore
      découpe une saison en `Europe/Paris` (`hubscore/docs/conventions/api-design.md:69`).
- **Glossaire** : il est aligné sur la révision (`docs/glossary.md:124`, `:128`, « Top 2 de saison, top 3 de
  saison »).
- Un nouveau fichier de hooks va dans `src/hooks/api/` (`docs/process/add-an-endpoint.md:25`).

## Questions ouvertes

- aucune
