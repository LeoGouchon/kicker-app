# Journal d'exécution : ergonomie de l'enregistrement d'un match

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

Une ligne par tâche, ajoutée quand la tâche est faite. Une tâche absente n'est pas faite.

- **Tâche 1** : faite. Commit `feat(new-match): add match entry rules`. Vérification : lint, build, tests ok (587 tests).

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

- **Tâche 1** : `getNextEmptySlot` examine la case en cours en dernier, donc la page lui passe les joueurs **après** le
  choix ; le plan dit « en revenant au début » sans préciser ; sinon le panneau resterait ouvert sur la dernière case.

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code :

## Bilan

À remplir quand toutes les tâches sont faites.
