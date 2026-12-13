# Persona Sécurité : Succès

## Ce que je retiens

### Rôles et accès (côté refus)

- **Lecture** : tout le monde, visiteur anonyme compris, voit les succès de n'importe quel joueur, avec ou sans
  compte, comme le reste de la fiche joueur. Personne n'est refusé en lecture. Le front n'ajoute aucune restriction :
  masquer les succès dans l'interface ne protégerait rien, puisque l'API les sert à tous.
- **Écriture** : aucune. Le front n'offre aucune action pour attribuer, retirer ou masquer un succès. Les seules
  actions qui font bouger les succès existent déjà et l'API les contrôle : enregistrer un match (connecté ou par code
  d'accès), supprimer un match ou recalculer l'ELO (admin).
- Cette lecture n'a pas besoin d'une route protégée ni d'une entrée de menu réservée à un rôle. Les succès
  s'affichent sur la fiche joueur seulement, de la même façon pour tous (Q2).
- Le raccourci « Voir ma fiche » en haut de l'écran est une évolution hors périmètre (Q2), suivie dans une issue
  GitHub qui porte un brief rapide (Q24 bis). Ce brief retient que le lien entre l'utilisateur connecté et son joueur
  vient de son profil, jamais d'un paramètre modifiable.

### Données exposées

- Par joueur : code du succès, niveau de succès, valeur actuelle, date d'obtention de chaque niveau. Tout se déduit de
  données déjà publiques (historique des matchs, ELO, classements de saison). Aucune donnée de compte (e-mail, rôle,
  identité) n'est lue ni affichée.
- Masquer ses succès : hors périmètre (décision du backend, les données sources sont déjà publiques).
- Les données sont identiques pour tous les visiteurs : rien de personnel en cache, rien à purger à la déconnexion.
- Pas d'annonce « succès obtenu » dans cette feature (Q3) : aucune lecture des succès autour de la saisie d'un match.

### Session et erreurs

- **La lecture des succès ne déconnecte jamais personne et ne redirige jamais vers l'identity server**, qu'on soit
  connecté ou non. Le front ne tente aucun renouvellement de session pour cet appel (convention des endpoints publics),
  ni à la première lecture ni sur « Réessayer ».
- Un `401` ou un `404` sur cette lecture masque aussitôt la section, sans nouvelle tentative (Q18). Tout autre échec
  affiche « Impossible de charger les succès » avec « Réessayer ».
- C'est indispensable avant la mise en production du backend. Tant que l'endpoint n'y existe pas, l'API répond `401` à
  **chaque visiteur anonyme** de la fiche joueur. Sans cette règle, chacun serait renvoyé vers la page de
  déconnexion de l'identity server.
- Le contrat backend annonce « aucun 401 ». C'est vrai sans jeton une fois l'endpoint en production, mais faux pour
  un utilisateur connecté dont l'API refuse le jeton, et faux pour tous avant le déploiement : la règle ci-dessus
  couvre ces cas.
- Les messages d'erreur de l'API (`400`, `404`) sont génériques, et le front n'affiche que ses propres textes :
  rien d'interne ni de personnel n'est exposé. Un `400` ne peut plus partir, puisque l'identifiant est vérifié avant
  l'appel (Q17). Un joueur inconnu affiche l'état d'erreur de la fiche (Q19), sans révéler autre chose.

### Entrées non fiables

- **Identifiant du joueur venu de l'URL** (Q17 : correction pour toute la fiche) : il n'est envoyé à l'API que s'il
  est, en entier, un UUID. Aucun appel de la fiche (stats comme succès) ne part avant cette vérification. Un
  identifiant invalide mène à la page introuvable. L'identifiant est toujours transmis comme un identifiant, jamais
  comme un morceau de chemin. Cela ferme la traversée de chemin décrite dans les faits.
- **Réponse de l'API** : un code inconnu est ignoré. Libellés et icônes viennent d'une table du front, jamais d'un
  texte reçu et interprété.
- Tout paramètre d'URL que la feature ajouterait (onglet, filtre) est comparé à une liste fermée de valeurs.

### Secrets

- Aucun nouveau secret ni nouvelle variable d'environnement : même URL d'API, aucun jeton requis pour la lecture.

## Faits trouvés

- La fiche joueur est publique : la route `/player/:uuid` n'est pas enveloppée dans `WithProtectionRoute`
  (`src/routes/index.tsx:41-45`). L'historique aussi (`src/routes/index.tsx:35`).
- Le backend ouvre en lecture tous les `GET /api/v1/kicker/**` (`hubscore …/common/config/SecurityConfig.java:105-108`)
  et marque l'endpoint des succès sans exigence de sécurité (`KickerAchievementController.java:54-58`). Son brief
  donne la même lecture à tous les rôles, interdit toute écriture et exclut le masquage
  (`hubscore specs/achievement/1-brief.md:39-49`, `:282`).
- **Écart avec le contrat** (« aucun 401 possible ») : le serveur de ressources JWT s'applique à toutes les requêtes
  (`SecurityConfig.java:111`), sans résolveur de jeton propre aux routes publiques. Comportement standard de Spring
  Security : un jeton présent mais refusé donne `401`, même sur une route ouverte à tous.
- Toute URL non déclarée publique exige une authentification, contrôlée avant le routage
  (`SecurityConfig.java:109`, `anyRequest().authenticated()`). Avant le déploiement du backend, un anonyme reçoit
  donc `401` sur l'endpoint des succès, et un utilisateur connecté `404` (fait apporté par le PO au tour 1, Q13).
- Une fois l'endpoint déployé, le front n'envoie pas de jeton expiré (`src/auth/client.ts:132-135`). Un `401` ne
  survient alors que si l'API refuse un jeton encore valide côté front (clés tournées, émetteur ou audience), ce qui
  est rare.
- Pour un anonyme, un `401` sans `skipAuthRefresh` lance un renouvellement voué à l'échec, puis `logout()`. Celui-ci
  appelle `signoutRedirect` même sans utilisateur et emmène le visiteur sur l'identity server
  (`src/auth/http.ts:49-55`, `src/auth/client.ts:94-111`).
- Tout appel part avec le jeton si l'utilisateur est connecté (`src/auth/http.ts:31-40`). Sur un `401`, le front
  renouvelle la session puis, en cas d'échec, déconnecte l'utilisateur (`src/auth/http.ts:42-57`), sauf avec
  `skipAuthRefresh` (`:44`). Seule la création de match publique s'en sert (`src/hooks/useApiEndPoint/useMatch.ts:111`).
  La convention l'exige pour tout endpoint public (`docs/process/add-an-endpoint.md:69`) ; dette P1
  `docs/tech-debt.md:25`.
- L'option `skipAuth` (aucun jeton) existe mais n'est jamais utilisée : la dette demande de la supprimer
  (`docs/tech-debt.md:69`). Seule, elle n'empêcherait pas un rejeu avec jeton après un `401` (`src/auth/http.ts:44-52`).
- **Traversée de chemin par l'identifiant de joueur** (vérifié par simulation) :
    - la vérification ne cherche qu'un UUID **dans** la chaîne, sans ancrage `^…$` (`src/routes/index.tsx:20`,
      `src/modules/player/Player.tsx:24`) ;
    - l'appel des stats part **avant** cette vérification, avec `uuid!` (`src/modules/player/Player.tsx:19`), et
      l'URL est construite par concaténation (`src/hooks/useApiEndPoint/useStats.ts:56`) ;
    - React Router 7.18.6 décode `%2F` en `/` dans les paramètres
      (`node_modules/react-router/dist/development/chunk-YDNE64FV.mjs:868`) ;
    - ainsi `/player/..%2F..%2Fadmin%2Fkicker-match-codes%23<uuid>` passe la vérification et le navigateur appelle
      `…/api/v1/admin/kicker-match-codes`, avec le jeton de la victime si elle est connectée. Un appel des succès sur
      le même modèle ouvrirait la même porte ;
    - impact actuel faible : les `GET` de hubscore n'ont pas d'effet de bord, et la réponse reste dans le navigateur
      de la victime (elle s'afficherait comme des succès aux codes inconnus, donc ignorés). Des `GET` réservés à
      l'admin existent pourtant (`KickerMatchAccessCodeController.java:19-22`, `UserController.java:40`) ;
    - la dette ne note que « `uuid!` utilisé avant validation » (`docs/tech-debt.md:23`), pas l'absence d'ancrage.
- Aucun `dangerouslySetInnerHTML` ni `innerHTML` dans `src/` : React échappe tout ce qui est affiché.

## Questions ouvertes

Aucune. (Tour 1 : Q17 tranchée en a, correction pour toute la fiche. Tour 2 : rien de neuf pour mon angle ; le
nouveau catalogue (`SEASON_TOP_TWO`, `SEASON_TOP_THREE`) garde le même endpoint public, les mêmes droits et les mêmes
erreurs. Tours 3 et 4 : rien de neuf pour mon angle.)
