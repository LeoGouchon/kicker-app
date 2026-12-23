# Journal d'exécution : ergonomie de l'enregistrement d'un match

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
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

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code :

## Bilan

À remplir quand toutes les tâches sont faites.
