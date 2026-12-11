# Persona UX : Succès

## Ce que je retiens

À jour des réponses des tours 1 à 4 (`tours.md`, Q1 à Q32) et de la révision du backend du 2026-12-11 (top 2 et top 3
de saison).

### Solution retenue, vue de l'extérieur

- **Où** : sur la fiche joueur seulement, pareil pour tous les rôles (anonyme, user, modérateur, admin), sans élément
  masqué ni désactivé (Q2). Il n'y a ni nouvelle URL, ni item de menu, ni nouveau breadcrumb.
- **Emplacement** : une section « Succès » dans la colonne principale, entre les cartes « % Victoire / ELO actuel » et
  la courbe d'ELO (Q7). Sur mobile, elle garde ce rang, avant la courbe et l'historique.
- **Contenu** : tout le catalogue reçu, dans l'ordre du backend. Un code inconnu n'est pas affiché (Q1). Les anciens
  codes `SEASON_RUNNER_UP` et `SEASON_THIRD` ne sont plus renvoyés et ne sont pas utilisés.
- **Forme** : une carte compacte par succès, et le détail dans une fenêtre (Q8).
    - **Carte** :
        - icône ;
        - nom ludique en titre, libellé du glossaire en sous-titre (Q22) ;
        - niveau atteint, écrit « Niveau 2 / 7 » (Q5 : « niveau » seul est toléré dans l'affichage d'un succès) ;
        - date d'obtention de ce niveau ;
        - valeur actuelle face au prochain seuil (« 37 / 50 »), avec une barre de progression qui part du dernier
          seuil atteint (de 0 au niveau 0).
    - **Niveau maximal** : « Niveau maximal », avec la valeur actuelle, qui continue de croître.
    - **Niveau 0** : style atténué, icône comprise ; « Non obtenu » est écrit, et l'objectif reste visible
      (« 0 / 10 ») (Q1).
    - **Sommet d'ELO** :
        - au niveau 0 avec une valeur : pas de barre, mais « 1 464 / 1 550 » reste écrit ; la barre apparaît dès le
          niveau 1 (Q26) ;
        - tant que la valeur est vide (avant le 10e match) : « Non obtenu », sans valeur ni progression (Q23) ;
        - aucune explication ni mention de la règle du 10e match, nulle part (Q10).
    - **Fenêtre de détail** : nom ludique, libellé du glossaire, description d'une ligne, valeur actuelle, puis tous
      les niveaux (« Niveau 1 · 10 · 04/03/2025 », ou « Non obtenu »). Elle s'ouvre au clic ou au clavier.
- **Noms, libellés et icônes** (Q22, Q30, Q31). Les noms ludiques sont des textes d'interface : le glossaire ne les
  contient pas.

    | Code                | Nom ludique (titre) | Libellé du glossaire (sous-titre) | Icône                    |
    | ------------------- | ------------------- | --------------------------------- | ------------------------ |
    | `MATCHES_PLAYED`    | Habitué             | Matchs joués                      | ballon                   |
    | `WINS`              | Cible à abattre     | Victoires                         | cible                    |
    | `DISTINCT_PARTNERS` | Libertin            | Partenaires différents            | poignée de main          |
    | `ELO_PEAK`          | Vers l'infini…      | Sommet d'ELO                      | fusée                    |
    | `SEASON_CHAMPION`   | Sur le trône        | Champion de saison                | couronne, en or          |
    | `SEASON_TOP_TWO`    | Famille royale      | Top 2 de saison                   | dame d'échecs, en argent |
    | `SEASON_TOP_THREE`  | À la cour           | Top 3 de saison                   | tour d'échecs, en bronze |
    - Les icônes viennent de FontAwesome, la bibliothèque du projet, sans emoji (Q4).
    - Elles sont décoratives : le texte porte le sens, ce qui compense le fait que les pièces d'échecs se lisent moins
      bien en petit (Q30).
    - L'or, l'argent et le bronze sont les couleurs du thème déjà utilisées pour le podium des duos, en clair et en
      sombre. Les autres icônes prennent une couleur du thème.

- **Descriptions** (fenêtre de détail) :
    - Matchs joués : « Jouer des matchs, en 1 contre 1 ou en 2 contre 2 » ;
    - Victoires : « Gagner des matchs, en 1 contre 1 ou en 2 contre 2 » ;
    - Partenaires différents : « Jouer en 2 contre 2 avec des partenaires différents ; un match ensemble suffit,
      gagné ou perdu » ;
    - Sommet d'ELO : « Atteindre un ELO global élevé » (Q10) ;
    - Champion de saison : « Finir 1er du classement d'une saison terminée ; des ex æquo partagent la place » ;
    - Top 2 et top 3 de saison : « Finir dans les 2 (3) premiers du classement d'une saison terminée ; une place
      meilleure compte aussi ; des ex æquo partagent la place ».

    Pour nommer ces deux derniers succès, on évite « vice-champion » et « troisième de saison » (glossaire).

- **Dates** : date seule, `jj/mm/aaaa`, toujours dans le fuseau `Europe/Paris`, podiums compris (Q9, Q15 bis).
  Plusieurs niveaux peuvent porter la même date ; une même saison peut faire avancer jusqu'à trois succès de podium à
  la même date.
- **Cartes « % Victoire » et « ELO actuel » de la fiche** :
    - joueur sans match : « — » à la place des deux pourcentages (Général et Saison). « ELO actuel » garde son « ??? »,
      comme tout joueur de moins de 10 matchs (Q27, Q28) ;
    - la valeur « Saison » lit la **saison en cours**, et non plus la dernière saison jouée. Si le joueur n'y a pas
      joué, elle est vide, affichée de la même façon (« — » pour le pourcentage, « ??? » pour l'ELO) (Q29) ;
    - la saison en cours se calcule en UTC, comme le découpage du backend, pour ne jamais contredire l'historique du
      joueur (Q32). Le 1er jour d'un trimestre, entre 0 h et 1 h ou 2 h à Paris, la fiche peut encore montrer la
      saison précédente, alors que le classement et l'accueil montrent déjà la nouvelle. Cet écart est accepté et
      noté en dette.
- **Textes modifiés hors de la section** :
    - sous-titre de la carte « Partenaires » : « Au moins 5 matchs ensemble, du + au - performant » (Q6) ;
    - recalcul de l'ELO : « Recalcul de l'ELO effectué » en cas de réussite (Q11), « Impossible de recalculer l'ELO »
      en cas d'échec, par `App.useApp()` (Q20) ;
    - création d'un joueur : « Joueur créé » (Q25).
- **Lecture seule** : aucune action ni confirmation dans la section.

### Parcours

1. Le visiteur, connecté ou non, ouvre la fiche d'un joueur par un lien joueur (classement, accueil, historique,
   partenaires, adversaires). Le fil d'Ariane affiche « Accueil > Joueur ».
2. Sous le nom et les cartes « % Victoire / ELO actuel », il voit la section « Succès ».
3. Il ouvre le détail d'un succès par un clic, ou par Entrée ou Espace au clavier.
4. Il ferme la fenêtre par « Fermer », Échap ou un clic à côté. Le focus revient sur la carte d'origine.
5. **Retour et abandon** : rien à perdre ni à confirmer ; le bouton retour du navigateur ramène à la page précédente.
6. **Identifiant invalide dans l'URL** : page introuvable, sans aucun appel à l'API (Q17).
7. **Joueur sans match**, atteint par l'URL : la fiche s'affiche (Q27) avec :
    - « — » pour les pourcentages et « ??? » pour l'ELO ;
    - les états vides déjà existants de la courbe, de l'historique, des partenaires et des adversaires ;
    - le catalogue de succès à 0, avec « Aucun succès obtenu pour l'instant ».
8. **Après l'enregistrement d'un match** : aucune annonce (Q3), et le parcours d'enregistrement ne change pas. Les
   succès sont à jour quand on ouvre la fiche.

### États et erreurs côté interface

- **Fiche en chargement** : comme aujourd'hui.
- **Fiche en échec, joueur inconnu compris** : « Impossible de charger la fiche du joueur » et « Réessayer »
  remplacent le spinner (Q19).
- **Section en chargement** : un squelette à la forme de la grille de cartes.
- **Section en échec** :
    - endpoint absent (`401` ou `404`) : la section est masquée aussitôt, sans nouvelle tentative (Q18). Le squelette
      apparaît un instant, puis disparaît ;
    - tout autre échec : « Impossible de charger les succès » et « Réessayer », dans la section seule. Le reste de la
      fiche reste utilisable.
- **Aucun succès obtenu** : « Aucun succès obtenu pour l'instant » en tête de section, au-dessus du catalogue au
  niveau 0 (Q1).
- **Rien à afficher après filtrage des codes inconnus** (cas théorique) : « Aucun succès à afficher ».
- **Nombres** au format français (« 1 642 »).

### Accessibilité (exigences)

- Chaque carte est focalisable et ouvre son détail au clavier, avec un focus visible. La fenêtre garde le focus et se
  ferme par Échap.
- « Non obtenu » et « Niveau maximal » sont écrits. Le style atténué garde un contraste lisible en thème clair et
  sombre (tokens antd, variables `--kicker-*`).
- Une barre de progression a toujours sa valeur en texte. « Niveau 2 / 7 » se lit « niveau 2 sur 7 ».
- Le sous-titre (libellé du glossaire) dit toujours ce qui est mesuré, même quand le nom ludique et l'icône jouent sur
  les mots.
- Sous le breakpoint `md` (mobile) : ni débordement ni texte coupé, dans la grille comme dans la fenêtre.

### Hors périmètre (notés)

- Bouton « Voir ma fiche » en haut de l'écran : une issue GitHub portera un brief rapide (besoin, idée du bouton, lien
  vers ce brief). Le PO la crée à la validation du brief, et elle est citée dans le hors périmètre (Q2, Q24 bis).
- Annonce d'un niveau obtenu après un match (Q3).
- Explication du Sommet d'ELO, et repère sur la courbe d'ELO (Q10).
- Succès dans le classement ou l'historique : il faudrait une lecture transverse, que le backend n'a pas.
- « ??? » de l'ELO des joueurs de moins de 10 matchs : inchangé (Q28).

## Faits trouvés

- La fiche joueur est la route `${ROUTES.PLAYER}/:uuid`, avec le breadcrumb « Joueur » et sans item de menu
  (`src/routes/index.tsx:48-52`, `src/hooks/useMenuItems.tsx:48-103`).
- La fiche affiche un `Spin` tant que les stats ne sont pas là, sans état d'erreur
  (`src/modules/player/Player.tsx:28-30`). Un joueur inconnu à l'UUID valide reçoit des stats un `400`
  « Player not found » (hubscore `KickerStatServiceDefault.java:196-197`, `GlobalExceptionHandler.java:54-59`).
- Cartes « % Victoire » et « ELO actuel » (`src/modules/player/Player.tsx:41-87`) :
    - « Saison » lit `seasonalStats[0]` (`:59-60`, `:82`). Le premier élément est la dernière saison jouée : sur l'API
      locale, Corentin Odapre (7 matchs) reçoit T4, T3 puis T2 2026, la plus récente en tête ;
    - joueur sans match : la liste est vide et la fiche plante ; « Général » calcule 0 / 0 → « NaN % » (`:48-51`) ;
    - « ELO actuel » affiche « ??? » quand l'historique d'ELO est vide (`:76`, `:82`). L'API renvoie cet historique
      vide sous 10 matchs, au total comme par saison (API locale : Corentin Odapre, 7 matchs, `eloHistory` vide).
- La fiche a déjà ses textes vides :
    - « Aucun match dans l'historique » (`src/modules/player/components/GameHistory.tsx:61`) ;
    - « Nombre de matchs necessaires pour calculer l'Élo : 10 »
      (`src/modules/player/components/Elo/GlobalElo.tsx:207-211`).
- Le client HTTP traite un `401` par un rafraîchissement de session puis une déconnexion, sauf si la requête porte
  `skipAuthRefresh` (`src/auth/http.ts:42-56`). Masquer la section sur `401` suppose que la lecture n'enclenche pas ce
  mécanisme (Tech).
- Disposition de la fiche (`src/modules/player/Player.tsx:33-95`) :
    - sur ordinateur, deux colonnes : à gauche (flex 3) le nom, les cartes, la courbe d'ELO et l'historique ; à droite
      (flex 1) « Partenaires » et « Adversaires » ;
    - sur mobile, la colonne de droite passe sous l'historique, paginé par 10
      (`src/modules/player/components/GameHistory.tsx:10`).
- La courbe d'ELO global trace tous les matchs dès qu'il y en a 10, mais seulement le dernier ELO de chaque jour
  (`src/modules/player/components/Elo/GlobalElo.tsx:27-44`). Non expliqué, par décision (Q10).
- La carte « Partenaires » ne liste que les partenaires d'au moins 5 matchs
  (`src/modules/player/components/PartnerList.tsx:90-92`, `src/constants.tsx:4`). Son sous-titre est à `:101`.
- Messages à reformuler :
    - « Recalcul des ELOs effectué avec succès ! » (`src/components/header/components/logged/Logged.tsx:34`) ;
    - « Joueur créé avec succès ! » (`src/modules/newMatch/components/createPlayer/CreatePlayer.tsx:23`).
- Révision du backend (`specs/achievement/backend-contract.md:37-43,125-127`) :
    - `SEASON_TOP_TWO` (seuils 1, 3, 5, 8, 12) et `SEASON_TOP_THREE` (seuils 1, 3, 5, 10, 15) remplacent les anciens
      codes ;
    - un champion avance les trois succès de podium, un 2e le top 2 et le top 3, un 3e le top 3 seul ;
    - seed : Hamilton et Zidane ont champion 1, top 2 2 et top 3 2 ; Rabiot et Sarkozy ont top 3 1 (`:170-176`).
- Glossaire :
    - « Podium de saison » ne porte plus que `SEASON_CHAMPION` (`docs/glossary.md:124-126`) ;
    - « Top 2 de saison, top 3 de saison » évite « vice-champion » et « troisième de saison » pour ces succès
      (`:128-131`) ;
    - « niveau » seul est toléré dans l'affichage d'un succès (`:149-150`) ;
    - « trophée » et « badge » restent interdits (`:144`).
- Les couleurs or, argent et bronze existent en clair et en sombre (`src/context/ThemeProvider.tsx:42-47`). Elles
  colorent le podium des duos (`src/modules/duo/components/enhancedTable/EnhancedTable.utils.tsx:12-14`).
- Icônes FontAwesome 6 gratuit (`package.json:21-25`), toutes présentes dans
  `node_modules/@fortawesome/free-solid-svg-icons/` :
    - retenues : `faFutbol` (ballon), `faBullseye` (cible), `faHandshake` (poignée de main), `faRocket` (fusée),
      `faCrown` (couronne), `faChessQueen` (dame), `faChessRook` (tour) ;
    - déjà prises ailleurs : `faMedal` (menu « Classement ») et `faUserGroup` (« Duo ») (`src/hooks/useMenuItems.tsx:61,72`).
- Les dates de l'app s'affichent en `jj/mm/aaaa`, sans fuseau explicite
  (`src/modules/history/components/MatchCard.tsx:36`). Les tests tournent en `TZ=UTC`
  (`docs/conventions/testing.md:78`).
- États d'une donnée distante (`docs/conventions/ui-feedback.md`) :
    - erreur : `Result status="error"` avec « Réessayer » ;
    - chargement : `Skeleton` ;
    - vide : `Empty` avec un texte.
- Aucun attribut `aria-*` dans `src/`. `LinkPlayer` applique `style={{ all: 'unset' }}` au lien vers une fiche
  (`src/components/linkPlayer/LinkPlayer.tsx:25`), ce qui peut masquer le focus clavier (à vérifier).

## Questions ouvertes

- Aucune.
