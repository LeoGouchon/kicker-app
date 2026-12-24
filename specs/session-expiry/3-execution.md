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
- **Tâche 5** : faite. Commit `fix(auth): keep the session and retry during an outage`. Vérification : lint 0 erreur,
  build exit 0, `npm test` → `57 passed (57)`, `766 passed | 2 skipped (768)`. Les 2 tests de la tâche 1 passent, avec
  les mêmes assertions (critère 1, après le correctif).
- **Tâche 6** : faite. Commit `feat(auth): tell when the server is unreachable on protected pages`. Vérification : lint 0
  erreur, build exit 0, `npm test -- --pool=vmForks` → `57 passed (57)`, `770 passed | 2 skipped (772)`.

## Décisions

- **Tâche 3** : `signinSilent` reçoit le délai de 10 s en argument, en plus de l'option du `UserManager` ; appelé sans
  argument, `oidc-client-ts` 3.5.0 remplace l'option par `undefined` et la requête n'a plus de limite ; coût si c'est
  faux : un argument redondant.
- **Tâche 3** : si le stockage est vide après un refus, `SessionRefusedError` part sans `endRefusedSession` ; un autre
  onglet a fermé la session, comme à l'étape 4.2, et une notification serait fausse (point de vigilance 3) ; coût si
  c'est faux : une notification manquante. Un test ajouté couvre ce cas.
- **Tâche 5** : `useFetchMe` utilise `queryClient.query` et `gcTime: 0`, pas `fetchQuery` ; c'est ce que fait le modèle cité,
  `useFetchLatestMatches`, et le profil vit déjà dans le contexte ; coût si c'est faux : une ligne à changer.
- **Tâche 5** : la promesse partagée vit dans un `useRef` du provider, plus dans une variable de module ; `StrictMode`
  garde la même instance, et rien ne passe d'un test à l'autre ; coût si c'est faux : un `GET /me` en double en
  développement.
- **Tâche 5** : `api-hooks.md` et `data-fetching.md` mis à jour en plus des fichiers prévus ; ils décrivaient l'appel direct
  à `api` dans `UserContext` et la liste des fabriques de clés ; coût : aucun.
- **Tâche 6** : suite lancée avec `--pool=vmForks` (99 s au lieu de 165 à 240 s) ; mêmes tests, contexte neuf par fichier,
  config inchangée ; coût si c'est faux : un écart que la phase Vérifier verra en lançant `npm test` tel quel.

## Raccourcis

- Aucun.

## Bilan

À remplir quand toutes les tâches sont faites.
