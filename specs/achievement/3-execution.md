# Journal d'exécution : Succès sur la fiche joueur

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

Une ligne par tâche, ajoutée quand la tâche est faite. Une tâche absente n'est pas faite.

- **Tâche 1** : faite. Commit `feat(season): add shared UTC current season helper`. Vérification :
  `npx vitest run src/utils/currentSeason.test.ts` (11 tests, dont le contrôle du fuseau `Europe/Paris`), lint
  (0 erreur), build, `npm test` ok.
- **Tâche 2** : faite. Commit `feat(achievement): add player achievements query`. Vérification :
  `npx vitest run src/utils/apiError.test.ts` (8 tests), lint (0 erreur), build, `npm test` ok.
- **Tâche 3** : faite. Commit `fix(api): invalidate stats and achievements after match mutations`. Vérification :
  `grep "queryKey: \['"` sur `useStats.ts` et `useMatch.ts` sans résultat, lint (0 erreur), build, `npm test` ok
  (`SeasonStats.test.tsx` vert).

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code :

## Bilan

À remplir quand toutes les tâches sont faites : ce qui a été construit en trois lignes, et ce que la vérification doit
regarder en priorité.
