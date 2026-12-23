# Journal d'exécution : ergonomie de l'enregistrement d'un match

- **Statut** : à valider (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

Une ligne par tâche, ajoutée quand la tâche est faite. Une tâche absente n'est pas faite.

- **Tâche 1** : faite. Commit `feat(new-match): add match entry rules`. Vérification : lint, build, tests ok (587 tests).
- **Tâche 2** : faite. Commit `feat(new-match): load every player for match entry`. Vérification : lint, build, tests ok
  (602 tests). `useGetAllPlayers` n'est pas encore exécuté : les tests du panneau (tâche 6) le couvrent.
- **Tâche 3** : faite. Commit `fix(layout): let page elements stick to the viewport`. Vérification : lint, build, tests ok
  (602 tests). Mesuré dans Edge avec une API simulée, à 360, 800, 1440 et 1920 px, sur Accueil, Classement, Historique, Duo
  et Mathématiques : aucun défilement horizontal, l'en-tête défile, le menu latéral reste collé, un élément `sticky` colle à
  la fenêtre. Non vérifié : Safari iOS, Firefox, affichage connecté.
- **Tâche 4** : faite. Commit `feat(new-match): add large score picker`. Vérification : lint, build, tests ok (611 tests).
  Mesuré dans Edge, composant monté seul, dans les deux thèmes : boutons de 48 × 48 px espacés de 8 px, 6 à 10 entiers à
  l'ouverture à 360 px, 0 atteignable, rangée fixe au choix, retour côté 10 quand le score est vidé, 11 boutons sans défiler
  à 1440 px. Non vérifié : Safari iOS, Firefox, un vrai lecteur d'écran.
- **Tâche 5** : faite. Commit `feat(new-match): add team card with player slots`. Vérification : lint, build, tests ok
  (617 tests). Mesuré dans Edge, cartes montées seules dans un `Form`, à 360 et 1440 px, dans les deux thèmes : pas de
  débordement, cases et croix de 44 px, 6 à 10 entiers à l'ouverture à 360 px, erreurs de score sans décalage. Non vérifié :
  Safari iOS, Firefox, un vrai lecteur d'écran.
- **Tâche 6** : faite. Commit `feat(new-match): add player panel`. Vérification : lint, build, tests ok (630 tests). Mesuré
  dans Edge, panneau monté seul, avec 60 joueurs simulés sur deux pages, à 360 et 1440 px, dans les deux thèmes : 85 % de la
  hauteur en bas ou colonne à droite, cibles de 44 px, pas de débordement, focus jamais sur la recherche. Non vérifié :
  Safari iOS, Firefox, un vrai clavier de téléphone, un vrai lecteur d'écran.
- **Tâche 7** : faite. Commit `feat(new-match): add save feedback and duplicate check`. Vérification : lint, build, tests ok
  (651 tests). Mesuré dans Edge avec une API simulée, à 360 et 1440 px, dans les deux thèmes : bandeau de 44 px collé en
  haut, texte défilant sans saut, « Historique » et la croix fixes, arrêt si les animations sont réduites, fenêtre de doublon
  sans erreur de routeur, vérification abandonnée après 5 s, un seul envoi hors ligne. Non vérifié : pause doigt appuyé,
  Safari iOS, Firefox, un vrai lecteur d'écran.
- **Tâche 8** : faite. Commit `feat(new-match): rebuild match entry on a single screen`. Vérification : lint, build, tests ok
  (676 tests). Mesuré dans Edge avec une API simulée (93 contrôles), à 360 px dans les deux thèmes, connecté et anonyme, puis
  à 1440 px : 2 contre 2 complet en 8 touchers et 1 défilement connecté (9 et le code en anonyme), « Enregistrer » toujours
  visible à 360 px, champ fautif jamais caché, code absent de la console, des stockages et de l'URL. Non vérifié : Safari
  iOS, Firefox, un vrai téléphone clavier ouvert, un vrai lecteur d'écran, la vraie API.
- **Tâche 9** : faite. Commit `feat(new-match): serve match entry from a single public page`. Vérification : lint, build, tests
  ok (681 tests). Mesuré dans Edge avec une API simulée, en anonyme et connecté : `/public-new-match` arrive sur `/new-match`,
  retour arrière sans boucle, menu et accueil vers `/new-match`, les trois autres routes protégées le restent ; les 93
  contrôles de la page passent sur la vraie route. Non vérifié : la vraie API, une vraie connexion OIDC, les rôles
  `MODERATOR` et `ADMIN`, Safari iOS, Firefox.
- **Retours de l'utilisateur** : faits. Commit `fix(new-match): apply feedback on banner, player panel and widths`. Vérification :
  lint, build, tests ok (683 tests), panneau et page remesurés dans Edge avec une API simulée, à 360 et 1440 px.
- **Retours de l'utilisateur, 2e série** : faits. Commit `feat(new-match): move alerts above the page and pair the teams`.
  Vérification : lint, build, tests ok (685 tests), page remesurée dans Edge avec une API simulée, à 360, 1280, 1440 et
  1920 px ; mise en page des autres pages inchangée à 360 et 1440 px.
- **Tâche 10** : faite. Commit `fix(new-match): refresh the matches after a failed save`. Vérification : test vu en échec avant
  la correction, lint, build, tests ok (691 tests).
- **Tâche 11** : faite. Commit `fix(new-match): lock the entry while saving`. Vérification : test vu en échec avant la
  correction, lint, build, tests ok (692 tests). Mesuré dans Edge avec une API simulée, à 360 px, dans les deux thèmes :
  les 35 éléments du formulaire gardent place et taille, un score touché pendant l'envoi ne change pas, tout redevient
  modifiable après une erreur 500, saisie gardée.
- **Tâche 12** : faite. Commit `fix(new-match): report the result after leaving the page`. Vérification : tests vus en échec
  avant la correction, lint, build, tests ok (697 tests). Dans Edge avec une API simulée, page quittée pour l'historique pendant
  l'envoi : le message s'affiche, pour une erreur 500 comme pour un succès.
- **Tâche 13** : faite. Commit `test(new-match): prove the code stays out of the console`. Vérification : avec un
  `console.error(error)` ajouté puis retiré dans l'envoi, les cinq cas échouent ; lint, build, tests ok (697 tests).
- **Tâche 14** : faite. Commit `fix(new-match): confirm the save without waiting for the lists`. Vérification : tests vus en
  échec avant la correction, lint, build, tests ok (699 tests). Exception notée dans `api-hooks.md` et `data-fetching.md`.
- **Tâche 15** : faite. Commit `fix(new-match): show an error when the players cannot load offline`. Vérification : tests vus en
  échec avant la correction, lint, build, tests ok (701 tests). Mesuré dans Edge, réseau coupé avant d'arriver sur la page : le
  message et « Réessayer » apparaissent après 8 s, la liste s'affiche au retour du réseau.
- **Tâche 16** : faite. Commit `fix(new-match): match the score scrollbar to the theme`. Vérification : lint, build, tests ok
  (701 tests). Mesuré dans Edge à 360 et 800 px, dans les deux thèmes : la barre prend la couleur des bordures sur fond
  transparent, 0 reste atteignable à la molette horizontale et aux flèches du clavier.
- **Tâche 17** : faite. Commit `fix(new-match): stop waiting for a frozen save`. Vérification : tests vus en échec avant la
  correction, lint, build, tests ok (701 tests).
- **Tâche 18** : faite. Commit `fix(new-match): show the players when the matches do not answer`. Vérification : test vu en
  échec avant la correction, lint, build, tests ok (701 tests).
- **Tâche 19** : faite. Commit `fix(new-match): keep the focus while saving`. Vérification : test vu en échec avant la
  correction, lint, build, tests ok (702 tests).
- **Tâches 17 à 19, dans Edge** avec une API simulée, à 360 px : envoi figé, « Pas de réponse » après 30 s et saisie rendue ;
  matchs muets, joueurs affichés en moins de 8 s ; Entrée dans le code, focus sur « Enregistrer » sans que la page défile.
- **Tâche 20** : faite. Commit `fix(new-match): show an error when the players do not answer`. Vérification : tests vus en échec
  avant la correction, lint, build, tests ok (708 tests). Mesuré dans Edge à 360 px : joueurs qui ne répondent jamais, message
  après 10,1 s et une seule requête, liste affichée par « Réessayer » (API locale) ; hors ligne, message après 7,4 s et quatre
  essais, liste revenue seule au retour du réseau.

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

- **Tâche 1** : `getNextEmptySlot` examine la case en cours en dernier, donc la page lui passe les joueurs **après** le
  choix ; le plan dit « en revenant au début » sans préciser ; sinon le panneau resterait ouvert sur la dernière case.
- **Tâche 2** : un joueur d'un des 5 derniers matchs absent de la liste chargée apparaît quand même dans « Derniers à avoir
  joué » ; l'API ne garantit pas l'ordre et peut oublier un joueur entre deux pages ; un joueur supprimé pourrait y rester
  proposé tant qu'il figure dans ces matchs.
- **Tâche 3** : la page Duo coupe 30 px de contenu à 800 px de large ; c'était déjà le cas avant, laissé tel quel ; la phase
  Vérifier décide de l'ajouter ou non à `docs/tech-debt.md`.
- **Tâche 4** : le radio natif couvre tout le bouton ; antd le réduit à un point, et toucher un score à moitié caché déplaçait
  la rangée de 169 px ; un style de plus à tenir si antd change sa structure.
- **Tâche 4** : au clavier (`:focus-visible`), le score atteint est ramené en entier à l'écran, sans animation ; le navigateur le
  laissait à moitié caché. `scrollIntoView` manque à jsdom : simulé dans `src/test/setup.ts`, documenté dans `testing.md`.
- **Tâche 4** : un avertissement de lint de plus (`no-unused-vars` sur le paramètre du type d'`onChange`), comme ailleurs dans
  le projet ; la règle se trompe sur les types de fonction.
- **Tâche 4** : si la page s'ouvre en paysage puis passe en portrait, la rangée reste côté 0 (déduit du code, non mesuré) ; le
  brief ne parle que de l'ouverture ; l'utilisateur devrait alors faire glisser la rangée.
- **Tâche 5** : un joueur manquant n'est signalé qu'à l'envoi (`validateTrigger={[]}`) ; sinon la croix affichait aussitôt une
  erreur, alors que le brief la montre à l'appui sur « Enregistrer ».
- **Tâche 5** : erreurs des cartes en 12 px ; à 360 px, l'erreur de score tient ainsi sur la ligne déjà réservée et ne décale
  pas la carte B ; texte plus petit que le reste de l'écran.
- **Tâche 5** : un joueur placé sans libellé connu s'affiche « Joueur 1 » ; la page (tâche 8) calcule donc ses libellés sur les
  joueurs **et** ceux des derniers matchs, sinon un joueur choisi dans le panneau perdrait son nom.
- **Tâche 5** : à 360 px, une case montre environ 11 caractères ; deux homonymes au long prénom peuvent se ressembler une fois
  coupés ; à regarder en phase Vérifier.
- **Tâche 6** : le test de score de la tâche 5 dépassait 5 s quand toutes les preuves tournaient ensemble ; découpé et allégé
  dans son propre commit (`test(new-match): split the slow team card score test`), mêmes vérifications.
- **Tâche 6** : le tiroir est recréé après chaque fermeture (`key`) ; `destroyOnHidden` d'antd oublie d'annoncer une fermeture
  faite pendant l'ouverture, et `onClosed` serait perdu.
- **Tâche 6** : joueurs sur deux colonnes, noms sur plusieurs lignes, au lieu des trois colonnes du croquis ; les noms
  complets des homonymes doivent rester lisibles ; un peu plus de défilement.
- **Tâche 6** : hors ligne dès l'ouverture, le squelette devrait rester affiché jusqu'au retour du réseau, sans message
  (déduit, non testé) ; à regarder en phase Vérifier.
- **Tâche 7** : `queryClient.query` au lieu de `fetchQuery`, déprécié dans la version installée ; mêmes options.
- **Tâche 7** : dans la fenêtre de doublon, le focus va sur « Annuler » ; antd le met sur la confirmation, et un double appui sur
  Entrée aurait confirmé le doublon.
- **Tâche 7** : `useSubmitMatch.style.tsx` ajouté, hors de la carte du plan ; les boutons de la fenêtre faisaient 32 px de
  haut, sous les 44 px demandés.
- **Tâche 7** : fond du bandeau de succès gris-vert en thème clair (token `colorSuccessBg` dérivé par antd) ; lisible (contraste
  de 6,6), mais peu « succès » ; le changer toucherait toute l'app, donc à montrer à l'utilisateur en phase Vérifier.
- **Tâche 7** : bandeau « Pas de réponse » sur 7 lignes (170 px) à 360 px ; le texte vient du brief, qui permet plusieurs lignes.
- **Tâche 7** : après l'envoi, le succès attend le rechargement des listes affichées (promesse renvoyée par `onSuccess`,
  convention du projet) ; sur un réseau lent, le bandeau peut tarder alors que le match est créé ; à regarder en phase
  Vérifier.
- **Tâche 8** : `onFinishFailed` et `scrollToField` au lieu de `scrollToFirstError` ; antd suit l'ordre d'apparition des champs
  et visait l'équipe B avant le joueur A2 après un aller-retour par 1 contre 1 ; l'ordre des champs est écrit dans la page.
- **Tâche 8** : le bandeau de succès reste après un envoi incomplet, seul celui d'erreur part à l'appui ; le brief le retire par
  la croix ou une nouvelle saisie, et un second appui aurait effacé la confirmation.
- **Tâche 8** : libellés calculés par `buildPlayerChoices` plutôt que `getPlayerLabels` seul ; mêmes noms que dans le panneau,
  joueurs des derniers matchs compris, sans doublon.
- **Tâche 8** : `ScorePicker` (tâche 4) corrigé ; il passait la `ref` de `Form.Item` au groupe, et le focus demandé par le
  formulaire n'arrivait jamais sur un score.
- **Tâche 8** : la page lit le formulaire, pas `useWatch`, au choix d'un joueur ; un double toucher rapide plaçait deux fois le
  même joueur.
- **Tâche 8** : tests en deux fichiers, saisie préparée avec `fireEvent` et animations d'antd coupées, par écart à
  `testing.md` ; ils dépassaient 5 s quand toutes les preuves tournaient ensemble.
- **Tâche 8** : à 1440 × 900 en anonyme, il faut défiler un peu pour voir « Enregistrer », collé seulement sous `md` comme prévu
  par le plan ; à regarder en phase Vérifier.
- **Tâche 9** : paramètre `date` de `useGetMatches` retiré ; seule l'ancienne page publique (matchs du jour) l'utilisait.
- **Tâche 9** : le test des routes couvre aussi les trois routes protégées, pour figer les droits au moment où `/new-match` devient
  publique.
- **Tâche 9** : `docs/architecture/auth.md` mis à jour, hors liste du plan ; la page « Nouveau match » appelle aussi `login`.
- **Tâche 9** : l'exemple « SUMMER123 » du champ du code n'est pas repris ; ni le brief ni le plan ne le demandent.
- **Tâche 9** : un passage des preuves a échoué, deux tests dépassant 5 s (`SeasonStats`, que la branche ne touche pas, et
  `TeamCard`), et la mesure des routes a dépassé son délai ; le poste était chargé. Relancés sans rien changer, tous passent
  (2,1 s pour ces deux tests lancés à part) ; des échecs restent possibles sur une machine chargée.
- **Retours de l'utilisateur** : bandeau de succès en vert lime dans les deux thèmes ; remplace le gris-vert de la tâche 7.
- **Retours de l'utilisateur** : à partir de `md`, le panneau de joueurs est une fenêtre centrée de 640 px, sur trois colonnes, au
  lieu du tiroir à droite du plan ; sous `md`, il reste un tiroir en bas.
- **Retours de l'utilisateur** : le texte jaune des cases survolées, illisible en thème clair, venait du thème ; corrigé dans
  `theme.ts`, donc pour tous les boutons ordinaires de l'app, menu et en-tête compris.
- **Retours de l'utilisateur** : une carte d'équipe fait au plus 640 px, juste assez pour les 11 scores sur une ligne. Règle
  ajoutée à `docs/conventions/styling.md` à la demande de l'utilisateur ; `CreatePlayer`, plus large, est noté en dette.
- **Retours de l'utilisateur** : les alertes de la page sont entre l'en-tête et le contenu, arrondies, sur toute la largeur ; un
  emplacement de la mise en page les reçoit (`PageAlert`), réutilisable par les autres pages.
- **Retours de l'utilisateur** : équipes côte à côte dès que le contenu fait 1112 px, menu compris dans le calcul (1440 px avec
  le menu ouvert, pas 1280) ; les boutons de score s'y resserrent, de 48 à 44 px au minimum.
- **Corrections (tâches 10 à 16)** : faites dans la conversation, pas un sous-agent par tâche ; elles sont petites et touchent
  les mêmes fichiers.
- **Tâche 10** : les listes sont redemandées après tout échec, pas seulement sans réponse ; une requête de plus au pire, et une
  erreur 500 ne prouve pas non plus que le match n'a pas été créé.
- **Tâche 11** : `Segmented` reçoit `disabled` directement ; celui d'antd ignore l'état du formulaire.
- **Tâche 11** : deux couleurs corrigées pendant l'envoi ; en thème sombre, le choix sélectionné devenait illisible sur le
  jaune, et les croix des cases gardaient l'air actives. Le reste garde le gris des champs désactivés d'antd.
- **Tâche 11** : « Se connecter » est bloqué aussi pendant l'envoi ; partir se connecter à ce moment ferait perdre le résultat.
- **Tâche 12** : texte du bandeau sorti dans `getSaveOutcomeText`, partagé avec le `message` ; un seul texte à tenir.
- **Tâche 12** : le `message` n'a pas le lien « Historique » et dure 3 s, la durée d'antd ; le texte « Pas de réponse », plus
  long, laisse peu de temps pour lire.
- **Tâche 13** : l'échauffement des deux fichiers de tests de la page a 30 s au lieu de 10 (`WARM_UP_TIMEOUT`), dans le même
  commit ; il a dépassé 10 s deux fois quand toute la suite tournait, dont une sans lint ni build à côté.
- **Tâche 15** : les trois nouveaux essais automatiques restent, donc le squelette dure environ 8 s avant le message ; les
  retirer rendrait visible la moindre coupure brève.
- **Tâche 15** : `refetchOnReconnect: true` ajouté ; `networkMode: 'always'` le coupe, et la liste ne reviendrait plus seule au
  retour du réseau.
- **Tâche 16** : barre gardée, fine et aux couleurs du thème, plutôt que cachée ; sans elle, une souris ordinaire
  n'atteindrait plus les petits scores.
- **Tâche 17** : 30 s, valeur choisie ici ; assez pour un réseau mobile lent, bien moins que l'abandon du navigateur.
- **Tâche 18** : limite donnée par la seule page de saisie, pas par `useGetMatches` pour tous ; ailleurs, les matchs sont le
  contenu de l'écran et une lecture lente vaut mieux qu'une erreur.
- **Tâche 19** : focus sur « Enregistrer » plutôt que rendu au champ du code ; le bouton n'est jamais désactivé, et la même
  règle vaut pour Entrée sur un score.
- **Tâche 20** : `isTimeoutError` ajouté à `src/utils/apiError.ts`, hors de la liste du plan ; même modèle que
  `isMissingResourceError`, déjà utilisé pour le `retry` des succès.
- **Tâche 20** : `retryDelay: 0` ajouté à `renderWithProviders` et noté dans `testing.md` ; le `retry` d'un hook l'emporte sur le
  `retry: false` des tests, et trois tests du panneau attendaient les vrais délais.
- **Tâche 20** : la limite vaut par page ; si la première page répond lentement et la seconde jamais, le message peut arriver
  après presque 20 s.

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code : aucun.

## À reporter dans hubscore

Hors de ce dépôt, à faire par l'utilisateur :

- glossaire : terme « Derniers à avoir joué » ;
- dette : la liste des joueurs n'a pas de tri stable, un joueur peut manquer entre deux pages ;
- dette : l'API accepte les scores 10 - 10 et 12 - 10.

## Bilan

- La saisie d'un match tient sur un seul écran, `/new-match`, ouvert à tous : cases de joueurs, panneau qui avance de case en
  case, scores en gros boutons, code d'accès demandé seulement à un visiteur non connecté.
- L'enregistrement prévient d'un doublon probable, confirme par un bandeau et garde la saisie en cas d'échec, avec un texte
  selon la cause.
- L'ancien formulaire et la page publique sont supprimés, `/public-new-match` redirige, la documentation est à jour.
- Les sept constats de la vérification sont corrigés (tâches 10 à 16) : historique à jour après un échec, saisie bloquée
  pendant l'envoi, résultat annoncé même si l'on quitte la page, bandeau de succès sans attente, message hors ligne, barre des
  scores aux couleurs du thème, et un test qui prouve que le code reste hors de la console.
- Trois constats de la seconde vérification sont corrigés (tâches 17 à 19) : envoi limité à 30 s, joueurs affichés même si les
  derniers matchs ne répondent pas, focus gardé quand on envoie avec Entrée.
- Le constat retenu de la troisième vérification est corrigé (tâche 20) : si les joueurs ne répondent pas, un message et
  « Réessayer » s'affichent après 10 s.

La vérification doit regarder d'abord :

- un vrai téléphone (Safari iOS surtout), clavier ouvert : barre « Enregistrer » collée, panneau, champ du code ;
- la hauteur du bandeau « Pas de réponse » (170 px à 360 px) ;
- le survol des boutons ordinaires sur les autres pages, dont la couleur a changé en thème clair ;
- un réseau lent ou coupé : saisie grisée pendant tout l'envoi, 8 s de squelette avant le message si la page s'ouvre hors
  ligne ;
- le `message` « Pas de réponse » affiché après avoir quitté la page : 3 s et sans lien, assez pour le lire ? ;
- les homonymes, coupés à environ 11 caractères dans les cases à 360 px ;
- « Enregistrer » sous le pli quand les équipes restent l'une sous l'autre (1280 × 900 par exemple).
