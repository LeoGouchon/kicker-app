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
- **Tâche 3** : faite. Commit `fix(auth): end the session only when the server refuses it`. Vérification :
  `client.test.ts` 12 ok, lint 0 erreur, build exit 0, `npm test` → seuls les 2 échecs attendus de la tâche 1.
- **Tâche 4** : faite. Commit `fix(auth): stop logging out after a failed renewal on a 401`. Vérification : `http.test.ts`
  4 ok (test de la tâche 1 compris), lint 0 erreur, build exit 0, `npm test` → seul l'échec attendu de `UserContext`.

## Décisions

- **Tâche 3** : `signinSilent` reçoit le délai de 10 s en argument, en plus de l'option du `UserManager` ; appelé sans
  argument, `oidc-client-ts` 3.5.0 remplace l'option par `undefined` et la requête n'a plus de limite ; coût si c'est
  faux : un argument redondant.
- **Tâche 3** : si le stockage est vide après un refus, `SessionRefusedError` part sans `endRefusedSession` ; un autre
  onglet a fermé la session, comme à l'étape 4.2, et une notification serait fausse (point de vigilance 3) ; coût si
  c'est faux : une notification manquante. Un test ajouté couvre ce cas.

## Raccourcis

- Aucun.

## Bilan

À remplir quand toutes les tâches sont faites.
