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

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

- **Tâche 1** : `getNextEmptySlot` examine la case en cours en dernier, donc la page lui passe les joueurs **après** le
  choix ; le plan dit « en revenant au début » sans préciser ; sinon le panneau resterait ouvert sur la dernière case.
- **Tâche 2** : un joueur d'un des 5 derniers matchs absent de la liste chargée apparaît quand même dans « Derniers à avoir
  joué » ; l'API ne garantit pas l'ordre et peut oublier un joueur entre deux pages ; un joueur supprimé pourrait y rester
  proposé tant qu'il figure dans ces matchs.
- **Tâche 3** : la page Duo coupe 30 px de contenu à 800 px de large ; c'était déjà le cas avant, laissé tel quel ; la phase
  Vérifier décide de l'ajouter ou non à `docs/tech-debt.md`.

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code :

## Bilan

À remplir quand toutes les tâches sont faites.
