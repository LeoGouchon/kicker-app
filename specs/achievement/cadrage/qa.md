# Persona QA : Succès

## Ce que je retiens

Dans ce fichier, **nominal** désigne le cas où tout marche, pour ne pas confondre avec le terme métier **succès** (la
section « États et erreurs » du gabarit de brief emploie « Succès » dans ce sens).

À jour des réponses des tours 1 à 4 (Q1 à Q32) et de la révision du backend (top 2 et top 3 de saison).

Cadre tranché :

- une section « Succès » sur la fiche joueur, la même pour tous les rôles, placée entre les cartes « % Victoire / ELO
  actuel » et la courbe d'ELO ;
- une carte compacte par succès, avec le détail dans une fenêtre ;
- pas d'annonce après un match (Q3) ;
- le mot « niveau » est toléré dans la section (Q5).

### États et erreurs

- **Nominal** :
    - les 7 succès connus du front, dans l'ordre de la réponse : Matchs joués, Victoires, Partenaires différents,
      Sommet d'ELO, Champion de saison, Top 2 de saison, Top 3 de saison ;
    - titre de carte : le nom ludique ; sous-titre : le libellé du glossaire, repris dans la fenêtre de détail (Q22) ;
      noms et icônes (Q22, Q30, Q31) : Habitué (ballon), Cible à abattre (cible), Libertin (poignée de main), Vers
      l'infini… (fusée), Sur le trône (couronne or), Famille royale (dame d'échecs argent), À la cour (tour d'échecs
      bronze). Les sous-titres « Top 2 de saison » et « Top 3 de saison » ne disent jamais « vice-champion » ni
      « troisième de saison » ;
    - pour chaque succès : niveau de succès, date d'obtention, valeur face au prochain seuil (« 37 / 50 ») ou niveau
      maximal atteint, et une barre de progression depuis le dernier seuil atteint ;
    - dans le détail : tous les niveaux de succès avec seuil et date, ou « Non obtenu » ;
    - seuils, niveaux, valeurs et dates viennent de la réponse. Le front ne calcule rien : une saison de champion
      avance trois succès (champion, top 2, top 3), et c'est l'API qui le dit ;
    - un code inconnu du front est ignoré, anciens codes du podium compris ; un succès connu du front mais absent de la
      réponse n'est pas affiché.
- **Dates** : date seule au format jj/mm/aaaa, dans le fuseau `Europe/Paris`, podiums compris (Q9, Q15 bis). Un
  instant UTC proche de minuit change de jour : `2026-03-31T22:30:00Z` → 01/04/2026, `2026-12-31T23:30:00Z` →
  01/01/2027 ; un podium daté `2026-07-01T00:00:00Z` → 01/07/2026.
- **Sommet d'ELO** :
    - sans valeur (moins de 10 matchs) : « Non obtenu », sans valeur ni progression, et sans explication (Q10, Q23) ;
    - au niveau 0 avec une valeur : « Non obtenu », « 1 464 / 1 550 » écrit, sans barre ; la barre apparaît dès le
      niveau 1 (Q26).
- **Vide** : ce n'est jamais une erreur.
    - Aucun succès obtenu : tout le catalogue, chaque carte atténuée avec « Non obtenu » écrit, et « Aucun succès
      obtenu pour l'instant » en tête de section (Q1).
    - Joueur sans match : la fiche s'affiche (Q27) avec le catalogue de succès à 0. « % Victoire » affiche « — » en
      Général et en Saison ; « ELO actuel » garde « ??? », comme pour tout joueur de moins de 10 matchs (Q28).
    - Réponse sans aucun succès connu (cas théorique) : état vide explicite.
- **Valeur « Saison » des cartes « % Victoire » et « ELO actuel »** (Q29) : elle lit la saison en cours, et non plus
  la dernière saison jouée. Si le joueur n'a pas joué cette saison : « — » pour le pourcentage, « ??? » pour l'ELO,
  comme pour un joueur sans match. La saison en cours se calcule par une fonction partagée et testée, **en UTC**,
  comme le découpage des saisons du backend (Q32) : la carte lit toujours la saison où l'API range les matchs. Une
  ligne de dette lie cette fonction à la dette de fuseau de hubscore : quand le backend passera à 0 h `Europe/Paris`,
  la fonction devra suivre. Pendant 1 à 2 h par trimestre, le classement et l'accueil (fuseau du navigateur) peuvent
  montrer une autre saison que la fiche ; c'est accepté.
- **Cas limites de données**, à couvrir par les tests :
    - valeur égale au seuil : niveau obtenu, la barre repart de zéro vers le seuil suivant ;
    - niveau maximal atteint : plus de prochain seuil, valeur au-delà du dernier seuil ;
    - plusieurs niveaux, ou plusieurs succès, obtenus le même jour ;
    - podium : valeur qui grandit sans nouveau niveau (top 2 à 2 pour un seuil suivant de 3), places ex æquo ;
    - grandes valeurs (seuils jusqu'à 5 000), nombres au format français ;
    - dates avec 0, 3 ou 6 décimales de secondes ;
    - niveau qui baisse après une correction admin : l'affichage suit la réponse, sans erreur.
- **Erreur de la lecture des succès** (Q18) :
    - `401` ou `404` (endpoint absent, déploiement avant le backend) : la section n'apparaît pas, aussitôt, sans
      nouvelle tentative ;
    - tout autre échec (erreur serveur, réseau, `400`) : « Impossible de charger les succès » avec « Réessayer », dans
      la section, après les nouvelles tentatives par défaut ;
    - dans tous les cas : pas de rafraîchissement de session ni de déconnexion sur cette lecture, et le reste de la
      fiche s'affiche normalement.
- **Erreur de la fiche** :
    - identifiant qui n'est pas un UUID entier : page introuvable, sans aucun appel à l'API (Q17) ; un UUID en
      majuscules reste refusé, comme aujourd'hui ;
    - échec des stats, joueur inconnu compris : « Impossible de charger la fiche du joueur » avec « Réessayer » au lieu
      du spinner (Q19). Avec les nouvelles tentatives par défaut, l'erreur apparaît après environ 7 s.
- **Chargement** : un squelette à la forme de la section, sans saut de mise en page.
- **Après une action** :
    - match enregistré (connecté ou par code) : succès, stats joueur, classements et duos rafraîchis (Q14) ; aucune
      annonce ;
    - suppression d'un match ou recalcul de l'ELO (admin) : tous les succès et les données dérivées sont rafraîchis ;
    - recalcul : « Recalcul de l'ELO effectué » (Q11), ou « Impossible de recalculer l'ELO » en cas d'échec (Q20) ;
    - création d'un joueur : « Joueur créé » (Q25).

### Tests

- **Preuves automatiques** : lint sans erreur, build sans erreur, tests sans échec. Aucun test ne dépend de l'API, du
  fuseau de la machine (suite en UTC) ni de la date du jour.
- **Logique pure** (test obligatoire), avec ces cas :
    - sélection et ordre : ordre de la réponse conservé ; code inconnu ignoré (dont `SEASON_RUNNER_UP` et
      `SEASON_THIRD`) ; code connu absent non affiché ; liste vide ;
    - catalogue du front : chacun des 7 codes a son nom ludique, son libellé du glossaire et son icône de la
      bibliothèque du projet, tels que tranchés (Q22, Q30, Q31) ;
    - prochain seuil et progression : premier niveau sans date ; aucun au niveau maximal ; valeur au seuil exact ;
      progression depuis le dernier seuil atteint (Sommet d'ELO 1562 entre 1550 et 1600 → 24 %) ;
    - Sommet d'ELO : valeur vide → « Non obtenu » sans valeur ni barre ; niveau 0 avec une valeur → valeur et seuil
      sans barre ; niveau 1 → barre ;
    - « aucun succès obtenu » : vrai seulement si tous les succès affichés sont au niveau 0 ;
    - dates : lecture avec 0, 3 et 6 décimales ; format jj/mm/aaaa en `Europe/Paris` avec les instants qui changent de
      jour (heure d'été et d'hiver) ;
    - seuils : les données de test utilisent des seuils différents du catalogue actuel (aucun seuil codé en dur) ;
    - tri des erreurs de la lecture (Q18) : `401` et `404` → masquer, sans nouvelle tentative ; `400`, `500`, `503`,
      erreur réseau sans réponse → état d'erreur, avec nouvelles tentatives ;
    - identifiant de la fiche : UUID valide accepté ; UUID entouré d'autres caractères (lien piégé de Q17), chaîne vide
      et UUID en majuscules refusés ;
    - stats de la fiche : joueur sans match → « — » en Général et en Saison pour le pourcentage, « ??? » pour l'ELO ;
      jamais « NaN » ;
    - saison en cours (fonction partagée, Q29, en UTC selon Q32) : milieu de trimestre (`2026-11-15T12:00:00Z` → T4 2026) ; premier instant d'un trimestre (`2027-01-01T00:00:00Z` → T1 2027) ; dernier instant
      (`2026-12-31T23:59:59.999Z` → T4 2026) ; instant où Paris est déjà au trimestre suivant
      (`2026-12-31T23:30:00Z`, 00 h 30 à Paris → T4 2026) ; idem en heure d'été (`2026-06-30T22:30:00Z`, 00 h 30 le
      1er juillet à Paris → T2 2026). La suite tourne en UTC : là, un calcul au fuseau local donnerait les mêmes
      résultats qu'un calcul en UTC. Ces cas tournent donc aussi sous un fuseau fixé dans le test, autre qu'UTC (par
      exemple `Europe/Paris`), puis restauré ; le test reste indépendant de la machine. Si la doc des tests doit le
      mentionner, elle est mise à jour dans la même PR ;
    - valeur « Saison » : joueur qui a joué cette saison → ses valeurs ; joueur absent cette saison mais présent avant
      → « — » et « ??? » ; liste des saisons dans un ordre quelconque (la saison est cherchée, pas prise en tête).
- **Composant**, à partir de données fournies au test, sans simuler l'API (pas de mock HTTP sans ADR) :
    - carte obtenue (nom ludique, libellé, niveau, date, progression), carte « Non obtenu » atténuée, niveau maximal ;
    - Sommet d'ELO sans valeur, et au niveau 0 avec une valeur ;
    - phrase « Aucun succès obtenu pour l'instant » ;
    - détail : ouverture au clic et au clavier, tous les niveaux avec seuil et date ou « Non obtenu » ;
    - chargement, état d'erreur avec « Réessayer », section absente ;
    - tout test qui dépend de la saison en cours fige l'horloge (convention des tests).
- **Hooks de données** : pas de test (convention). Clés, invalidations, absence de nouvelle tentative sur `401`/`404`
  et absence de rafraîchissement de session se prouvent par la relecture du diff. La fiche recharge ses données à
  l'ouverture : le parcours réel prouve « à jour à l'ouverture », une invalidation oubliée ne se voit qu'à la relecture.
- **Données de test** : réponses réelles de l'API locale réduites à l'essentiel. Comme le seed date ses matchs selon le
  jour de `make rebuild`, les tests ne copient aucune date du seed telle quelle : ils fixent leurs propres instants.

### Critères d'acceptation

Moyens communs aux vérifications réelles : l'API lancée depuis le worktree hubscore `feat-achievement` (Docker, port
8080), le front sur 5173 (`make dev`), un navigateur sans session, aucun compte sauf mention. Le seed dépend du jour de
sa construction : chaque vérification compare la fiche au `curl` de l'endpoint et au classement de saison affiché, pas
à des valeurs écrites ici.

- [ ] La fiche montre la section « Succès » entre les cartes et la courbe d'ELO : les 7 succès dans l'ordre de l'API,
      chacun avec son nom ludique, son libellé, son icône, son niveau, sa valeur et son seuil tels que l'API les donne ;
      prouvé par les tests de logique pure, puis en conditions réelles sur Lewis Hamilton (champion de saison à 1, top 2
      et top 3 à 2 dans la base actuelle) ; les icônes d'argent et de bronze restent lisibles en thème clair et sombre ;
      moyens : communs.
- [ ] Les dates s'affichent en jj/mm/aaaa à l'heure de Paris, podiums compris : prouvé par les tests de format, les
      seuls à couvrir un changement de jour (le seed n'en a pas), puis en conditions réelles. On y vérifie Hamilton :
      champion, top 2 et top 3 au même jour, et Sommet d'ELO 1550 et 1600 au même jour dans le détail. Moyens :
      communs.
- [ ] La progression s'affiche « valeur / prochain seuil » avec sa barre depuis le dernier seuil atteint, et le niveau
      maximal est dit : prouvé par tests (logique et composant ; aucun joueur du seed au niveau maximal), puis en
      conditions réelles (Nicolas Sarkozy : 22 / 25 victoires ; Hamilton : top 2 à 2 / 3) ; moyens : communs.
- [ ] Les places ex æquo d'un podium s'affichent comme l'API les donne : prouvé par test seulement (la base actuelle
      n'a pas d'ex æquo) ; moyens : aucun.
- [ ] Aucun seuil n'est codé en dur : prouvé par la relecture du diff et les tests à seuils fictifs ; moyens : aucun.
- [ ] Le Sommet d'ELO sans valeur affiche « Non obtenu » sans valeur ni barre, et celui au niveau 0 avec une valeur
      affiche valeur et seuil sans barre : prouvé par tests et en conditions réelles (Lou de Saint-Croix, 1 match ;
      John Doe, 1 464 / 1 550) ; moyens : communs.
- [ ] Un joueur sans succès voit « Aucun succès obtenu pour l'instant » et toutes les cartes « Non obtenu » : prouvé
      par test de composant et en conditions réelles sur Lou de Saint-Croix ; moyens : communs.
- [ ] La fiche d'un joueur sans match s'affiche sans plantage, avec le catalogue à 0, « — » pour les deux
      pourcentages et « ??? » pour l'ELO : prouvé par tests et en conditions réelles sur Elise Belleplace (0 match dans
      la base actuelle ; Colin Dalaska aussi après `make rebuild`) ; moyens : communs.
- [ ] La valeur « Saison » de « % Victoire » et « ELO actuel » est celle de la saison en cours, ou « — » et « ??? » si
      le joueur n'y a pas joué : prouvé par les tests de la saison en cours et de la sélection, puis en conditions
      réelles, comparé à `/kicker/stats/player/{id}`. Dans la base actuelle : Lou de Saint-Croix, Lahad Miqloo et
      Adiboo Padidé n'ont joué qu'au T2 2026, donc « — » ; Hamilton est à 77 % sur le T4 2026 (85 victoires,
      25 défaites). Moyens : communs.
- [ ] La saison en cours se calcule en UTC, comme le backend, y compris quand Paris est déjà au trimestre suivant
      (00 h 30 le 1er janvier à Paris → T4) : prouvé seulement par les tests de frontière, qui tournent aussi sous un
      fuseau autre qu'UTC. Une vérification réelle demanderait d'être à la frontière d'un trimestre. Moyens : aucun.
- [ ] Le détail d'un succès s'ouvre au clic et au clavier et liste tous ses niveaux (seuil, date ou « Non obtenu ») :
      prouvé par test de composant et en conditions réelles ; moyens : communs.
- [ ] Après un match enregistré par code d'accès qui franchit un seuil, la fiche est à jour. Prouvé par la relecture
      des invalidations et en conditions réelles, en trois temps :
    1. `make rebuild` dans le worktree hubscore, car Niki Lauda a déjà 10 matchs dans la base actuelle ;
    2. 10e match de Niki Lauda depuis l'app avec le code `PUBLIC` : Matchs joués au niveau 1, daté du jour, et Sommet
       d'ELO avec une valeur ;
    3. `make rebuild` pour remettre le seed (Q16).

    Moyens : code `PUBLIC` du seed, accord de l'utilisateur pour `make rebuild` (Q16).

- [ ] Après un match, une suppression ou un recalcul, les succès et les données dérivées (stats joueur, classements,
      duos) sont invalidés : prouvé par la relecture du diff ; moyens : aucun.
- [ ] Même parcours pour un match enregistré connecté : en conditions réelles avec la session ouverte, sinon checklist
      de l'utilisateur ; moyens : compte `USER` du seed, identity server local (8081).
- [ ] Suppression d'un match et recalcul de l'ELO : les fiches sont à jour, et le recalcul affiche « Recalcul de l'ELO
      effectué ». Prouvé en conditions réelles avec une session admin ouverte, sinon checklist de l'utilisateur.
      L'échec (« Impossible de recalculer l'ELO », via l'API de feedback de la convention) se prouve par la relecture du
      diff : il ne se provoque pas sans arrêter l'API. Moyens : compte admin du seed, identity server local.
- [ ] Lecture des succès en `401` ou `404` : section absente aussitôt, fiche utilisable, personne déconnecté. Prouvé par
      le test du tri des erreurs, un test de composant et la relecture (ni nouvelle tentative, ni rafraîchissement de
      session). Si le front part en production avant le backend : checklist de l'utilisateur, une fiche ouverte en
      anonyme puis connecté, sans section ni redirection. Moyens : accès à la production.
- [ ] Autre échec de la lecture des succès : « Impossible de charger les succès » et « Réessayer » dans la section, le
      reste de la fiche affiché : prouvé par le test du tri des erreurs et un test de composant ; non provocable seul en
      conditions réelles (arrêter l'API fait échouer toute la fiche) ; moyens : aucun.
- [ ] Un UUID bien formé mais inconnu (`00000000-0000-0000-0000-000000000000`) affiche « Impossible de charger la fiche
      du joueur » et « Réessayer », jamais un spinner infini : prouvé en conditions réelles ; moyens : communs.
- [ ] Un lien piégé (`/player/..%2F..%2Fadmin%2Fkicker-match-codes%23<uuid>`) ou un identifiant invalide mène à la page
      introuvable sans appel à l'API : prouvé par le test de la vérification, la relecture (aucun appel avant) et en
      conditions réelles ; moyens : communs.
- [ ] La carte « Partenaires » a pour sous-titre « Au moins 5 matchs ensemble, du + au - performant », en accord avec
      son filtre (5 matchs) : prouvé en conditions réelles et par relecture ; moyens : communs.
- [ ] Le message de création d'un joueur est « Joueur créé » : prouvé par la relecture du diff ; moyens : aucun.
- [ ] Un visiteur anonyme voit les succès : prouvé en conditions réelles sans session ; moyens : communs.
- [ ] La fiche passe la vérification du profil : thème clair et sombre, largeur mobile sous 768 px (section visible,
      rien de coupé), chargement, vide, navigation et rechargement sur l'URL ; prouvé en conditions réelles ; moyens :
      port 5173 libre.
- [ ] Dette et doc à jour, prouvé par la relecture du diff de `docs/` ; moyens : aucun.
    - Lignes P1 soldées retirées : invalidations, spinner et identifiant de la fiche, recalcul muet.
    - Lignes ajoutées : la dette front des dates (Q21) ; la fonction de saison en cours liée à la dette de fuseau de
      hubscore (Q32) ; les 6 copies du calcul de la saison en cours, en P3 (Q29).
- [ ] `npm run lint` → 0 erreur, `npm run build` → exit 0, `npm test` → 0 échec, CI de la PR verte ; moyens : aucun.

### Hors périmètre retenu côté preuves

- Annonce « succès obtenu » (Q3) : aucun test de comparaison avant et après.
- Raccourci vers sa propre fiche (Q2, Q24 bis) : issue GitHub créée par le PO, hors de cette feature.
- Les 6 copies existantes du calcul de la saison en cours (Q29) : elles restent en dette P3, sans test ajouté.

## Faits trouvés

- L'API locale du worktree hubscore `feat-achievement` tourne avec le code de la révision (projet Docker
  `hubscore-feat-achievement`, port 8080), ainsi que l'identity server (8081) ; le port 5173 est libre (`docker ps` et
  `curl`, 2026-12-11).
- L'API ne renvoie plus `SEASON_RUNNER_UP` ni `SEASON_THIRD` : les 7 codes sont `MATCHES_PLAYED`, `WINS`,
  `DISTINCT_PARTNERS`, `ELO_PEAK`, `SEASON_CHAMPION`, `SEASON_TOP_TWO`, `SEASON_TOP_THREE` (`curl` sur tous les joueurs
  du seed).
- Erreurs conformes au contrat : UUID inconnu → `404` `Player not found` ; `abc` → `400` au message générique ; UUID en
  majuscules → `200`.
- **Écart avec le contrat** : `unlockedAt` a souvent six décimales (`2026-04-04T00:00:00.000220Z`), pas seulement « avec
  ou sans millisecondes » (`specs/achievement/backend-contract.md:94`). Node 24 le lit correctement ; le format sort de
  la norme ECMAScript.
- **Le seed dépend du jour de `make rebuild`** (`specs/achievement/backend-contract.md:170`) : ses dates ont glissé
  d'un jour entre deux constructions (Sommet d'ELO 1550 de Hamilton au 2026-04-03, puis au 2026-04-04). Les podiums
  peuvent changer d'une construction à l'autre.
- Base locale actuelle (`curl`, 2026-12-11) :
    - Niki Lauda a **10 matchs** (Sommet d'ELO 1490, niveau 0) et Colin Dalaska **1 match** : la vérification du
      backend a gardé leur match (`specs/achievement/backend-contract.md:168`) ;
    - joueur sans match : Elise Belleplace (`32392a37-abc1-4cbb-b8e5-79cbf13f120c`), sans team kicker ; Colin Dalaska
      le redevient après `make rebuild` ;
    - podiums : Hamilton champion 1, top 2 2, top 3 2 ; Zidane pareil ; Rabiot et Sarkozy top 3 1 ; tous au niveau 1,
      aucun ex æquo ;
    - Hamilton : champion, top 2 et top 3 obtenus au même instant (`2026-07-01T00:00:00Z`) ; Sommet d'ELO 1550 et 1600
      au même instant ;
    - aucun joueur au niveau maximal d'un succès ; le plus avancé est Hamilton (Sommet d'ELO 2256, niveau 8 sur 11) ;
    - Nicolas Sarkozy : 22 victoires, prochain seuil 25 ; Cyril Gane : Sommet d'ELO 1562 entre 1550 et 1600 ;
    - Sommet d'ELO sans valeur : Corentin Odapre 7, Flash McQueen 4, Alexandre Lacazette 3, Marie Blachère, Lahad
      Miqloo et Adiboo Padidé 2, Lou de Saint-Croix et Colin Dalaska 1 ;
    - Sommet d'ELO au niveau 0 avec une valeur : 13 joueurs, de 1407 (John Cena) à 1541 (Aurélien Tchouaméni) ;
    - aucun succès obtenu : Lou de Saint-Croix et Colin Dalaska (1 match), Elise Belleplace (0 match).
- **Précision sur Q27** : Niki Lauda n'illustre pas « Aucun succès obtenu pour l'instant », car il a Partenaires
  différents au niveau 2 (5 partenaires). Les bons cas sont Lou de Saint-Croix, et Colin Dalaska ou Elise Belleplace.
- Fiche d'un joueur sans match : `seasonalStats` vide et `allTimeStats` à `wins: null`, `losses: null`,
  `eloHistory: []` (`/kicker/stats/player/{id}`). La page lit `data.seasonalStats[0]` (`src/modules/player/Player.tsx:59`,
  `:82`) et plante (page blanche, aucune error boundary, `src/AppContent.tsx:19`). Le « % Victoire Général » vaudrait
  `NaN`, et « ELO actuel » affiche « ??? » quand l'historique est vide (`src/modules/player/Player.tsx:76`, `:82`),
  comme pour tout joueur de moins de 10 matchs. La courbe et l'historique ont déjà leur état vide
  (`src/modules/player/components/Elo/GlobalElo.tsx:207`, `src/modules/player/components/GameHistory.tsx:61`).
- Saisons jouées (`/kicker/stats/player/{id}`, base actuelle, en plein T4 2026) : Lou de Saint-Croix (1-0), Lahad
  Miqloo et Adiboo Padidé (0-2) n'ont qu'une entrée, T2 2026 ; Hamilton a T4, T3, T2 et T1 2026, T4 en tête (85-25).
  La liste commence par la dernière saison jouée, que la fiche affiche aujourd'hui sous « Saison »
  (`src/modules/player/Player.tsx:59`).
- **Fuseau de la saison en cours** : le backend découpe les saisons à 0 h UTC (dette de fuseau hubscore,
  `specs/achievement/backend-contract.md:122`). Côté front, les copies du calcul de la saison en cours ne sont pas
  d'accord :
    - au fuseau du navigateur : `src/components/seasonTag/SeasonTag.tsx:16`,
      `src/modules/dashboard/components/RankingSummaryCard.tsx:21`,
      `src/modules/mainStats/components/seasonStats/SeasonStats.tsx:17`,
      `src/modules/player/components/Elo/SeasonedElo.tsx:44`, `src/utils/quarterChanges.ts:21` ;
    - en UTC : `src/modules/mainStats/components/seasonChoice/components/SeasonCard.tsx:64`.

    Exemple : à `2026-12-31T23:30:00Z` (00 h 30 le 1er janvier à Paris), l'API range un match dans le T4 2026, alors
    qu'un calcul à l'heure de Paris dit T1 2027.

- La carte « Partenaires » filtre à 5 matchs ensemble (`MINIMUM_GAME_WITH_PLAYER`, `src/constants.tsx:4`) ; son
  sous-titre actuel est « Du + performant au - performant » (`src/modules/player/components/PartnerList.tsx:25`).
- Pour un UUID inconnu, `/kicker/stats/player/{id}` répond `400` « Player not found » ; la fiche tourne sans fin
  (`src/modules/player/Player.tsx:28`, `docs/tech-debt.md:23`).
- Recalcul de l'ELO : `onSuccess` seulement, avec `message.useMessage()`
  (`src/components/header/components/logged/Logged.tsx:17`, `:30-37`).
- Mutations : création et suppression d'un match n'invalident que `['matches']`
  (`src/hooks/useApiEndPoint/useMatch.ts:98`, `:118`, `:131`) ; le recalcul seulement `['global-stats']`
  (`src/hooks/useApiEndPoint/useStats.ts:27`).
- `QueryClient` sans options (`src/main.tsx:23`) : `staleTime` 0, 3 nouvelles tentatives (environ 1 s, 2 s puis 4 s),
  rechargement au focus (`docs/architecture/data-fetching.md:35`). Les tests utilisent `retry: false`
  (`src/test/renderWithProviders.tsx:19`).
- Un `401` sans refresh possible déclenche `logout()` puis `signoutRedirect` (`src/auth/http.ts:42`,
  `src/auth/client.ts:94`), sauf avec `skipAuthRefresh` (`docs/tech-debt.md:25`).
- Endpoint absent : une route `GET` inexistante sous `/api/v1/kicker/` répond `401` sans corps à un anonyme (`curl`) ;
  `404` pour un connecté selon le PO (réponse Q13). Le cas ne se rejoue pas en local : aucun worktree hubscore sans la
  feature n'est monté.
- `make rebuild` fait `docker compose down -v` puis repart d'un seed neuf (`hubscore …/Makefile:29`). Le code `PUBLIC`
  du seed est actif et sans expiration (`hubscore …/db/dev-data/V9999__seed_dev_data.sql:2622`).
- Tests : fuseau `UTC` pour toute la suite (`vite.config.ts:13`) ; hooks de données non couverts en attendant un ADR
  sur le mock HTTP (`docs/conventions/testing.md:20`).
- Sous ce fuseau `UTC`, `getMonth()` et `getUTCMonth()` donnent le même résultat : un test de frontière ne distingue un
  calcul local d'un calcul UTC que sous un autre fuseau. Node 24 applique un changement de `process.env.TZ` en cours
  d'exécution : `2026-12-31T23:30:00Z` donne le mois 11 sous `UTC` et le mois 0 sous `Europe/Paris`, alors que
  `getUTCMonth()` donne 11 dans les deux cas (`node -e`, 2026-12-11). Le test de format des dates en `Europe/Paris`
  n'a pas ce problème : sous `UTC`, un formatage local donnerait le 31/03 au lieu du 01/04 et le test échouerait.

## Questions ouvertes

Aucune.
