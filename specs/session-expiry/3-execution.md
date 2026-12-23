# Journal d'exécution : garder la session pendant une coupure réseau

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

- **Tâche 1** : faite. Commit `test(auth): reproduce the logout caused by a network failure`. Vérification : lint 0 erreur,
  build exit 0, `npm test` → `2 failed | 708 passed | 2 skipped (712)`, rouge attendu jusqu'à la tâche 5. Les deux
  échecs (critère 1, avant le correctif) ont la même cause,
  `AssertionError: expected "vi.fn()" to not be called at all, but actually been called 1 times` sur `logout` :
    - `http.test.ts` > `keeps the session when the renewal after a 401 hits a network failure` ;
    - `UserContext.test.tsx` > `stays authenticated when the token expires after a failed renewal`.
- **Tâche 2** : faite. Commit `feat(auth): add the renewal rules and the retry timer`. Vérification : tests de la tâche
  42 ok, lint 0 erreur, build exit 0, `npm test` → seuls les 2 échecs attendus de la tâche 1.

## Décisions

- Aucune pour l'instant.

## Raccourcis

- Aucun.

## Bilan

À remplir quand toutes les tâches sont faites.
