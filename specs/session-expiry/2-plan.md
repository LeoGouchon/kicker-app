# Plan : garder la session pendant une coupure réseau

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md)
- **Exécution** : dans la conversation

**Objectif** : une panne garde la session et réessaie ; seul un refus du serveur rend l'utilisateur anonyme, sur place.

**Approche** : `src/auth/client.ts` devient le seul endroit qui renouvelle la session et qui décide « panne » ou
« refus ». `UserContext` synchronise session et profil par une fonction unique, relancée par un minuteur d'essais
espacés. On réutilise `oidc-client-ts` (échange du jeton, minuteurs d'expiration), `useDelayedFlag` et le `Result` antd.

## Contraintes globales

- **Refus** : 400 du renouvellement, ou 401 de `GET /me` avec un jeton neuf. **Tout le reste est une panne.**
- `logout()` (redirection) n'est plus appelé que par `useLogout`.
- Textes imposés : « Votre session a expiré. Reconnectez-vous pour continuer. », « Serveur injoignable, nouvel essai en
  cours », « Réessayer ».
- Message des pages protégées après **5 s**, pas avant.
- Logique pure : test colocalisé, imports explicites depuis `vitest`. Code et commentaires en anglais.
- Pas de `style={{}}`, couleur en dur, `export default`, `enum`, `interface`, `React.*`.
- Dépendances absentes du worktree : lancer `make install` avant la tâche 1.

## Décisions du plan

- **Refus reconnu par le champ `error` du corps** (`Bad Request` ou `invalid_grant`) ; `oidc-client-ts` ne transmet pas
  le statut HTTP, et l'identity server met dans ce champ le libellé du statut. Toute autre valeur est une panne, donc une
  erreur inconnue ne déconnecte jamais.
- **`automaticSilentRenew: false`, renouvellement lancé par l'app** 60 s avant l'expiration ; celui de la librairie
  s'arrête après une erreur réseau et ne passe pas par notre verrou.
- **Verrou entre onglets (`navigator.locks`)** ; tous les onglets renouvellent à la même seconde avec un jeton à usage
  unique. Sans verrou, le perdant serait refusé et effacerait la session du gagnant. Navigateur sans cette API : on
  renouvelle sans verrou, et seule la relecture du stockage après un refus protège.
- **Espacement des essais** : 5, 10, 20, 40, puis 60 s ; trois essais tiennent avant l'expiration du jeton.
- **Délai de 10 s** sur les requêtes à l'identity server et sur `GET /me` ; sans limite, une requête muette bloquerait le
  verrou de tous les onglets. Il s'applique aussi à l'échange du code lors de la connexion.
- **Notification sans fermeture automatique** ; le refus arrive souvent quand l'onglet n'est pas regardé.
- **`GET /me` passe par un hook** `src/hooks/api/useMe.ts` ; la convention interdit `api` dans un contexte. Il remplace
  `useLazyMe`, jamais utilisé.
- **`useDelayedFlag` déplacé dans `src/hooks/`** ; il sert désormais hors de `mainStats`.
- **5 s comptées depuis l'affichage de la page protégée**, même si le premier essai est encore en cours ; plus simple
  qu'un minuteur global, et conforme au « chargement habituel pendant 5 s ».
- **« Nouveau match » ouvert pendant une panne** : « Enregistrer » reste en chargement, comme aujourd'hui, jusqu'à ce qu'un
  essai aboutisse ; on ne sait pas encore s'il faut demander un code d'accès.

## Points de vigilance

1. Deux onglets renouvellent en même temps → un seul appel réseau, les deux restent connectés (tâche 3).
2. Des requêtes pendant une panne réarment le minuteur de la librairie à 1 s → elles ne court-circuitent pas
   l'espacement (tâche 5).
3. Déconnexion volontaire dans un autre onglet → anonyme sans notification (tâche 5).
4. Plusieurs 401 simultanés suivis d'un refus → une seule notification (tâches 3 et 5).
5. Déconnexion pendant qu'un essai est programmé → l'essai est annulé (tâche 5).

## Carte des fichiers

| Fichier                                                                    | Action    | Responsabilité                                              |
| -------------------------------------------------------------------------- | --------- | ----------------------------------------------------------- |
| `src/auth/renewal.ts` + `.test.ts`                                         | créer     | Règles pures : refus ou panne, échéance, espacement         |
| `src/auth/retryTimer.ts` + `.test.ts`                                      | créer     | Programmer, annuler et espacer les essais                   |
| `src/auth/client.ts`                                                       | modifier  | Renouvellement verrouillé, fin de session sur refus         |
| `src/auth/client.test.ts`                                                  | créer     | Renouvellement avec la vraie librairie et `fetch` simulé    |
| `src/auth/http.ts`                                                         | modifier  | 401 : un renouvellement, un essai, jamais de logout         |
| `src/auth/http.test.ts`                                                    | créer     | Reproduction du bug côté API                                |
| `src/utils/api.ts`                                                         | modifier  | Retirer le ré-export de `refreshAccessToken`                |
| `src/utils/apiError.ts` + `.test.ts`                                       | modifier  | `isUnauthorizedError`                                       |
| `src/hooks/api/useMe.ts`                                                   | créer     | `GET /me`                                                   |
| `src/hooks/useApiEndPoint/useMe.ts`                                        | supprimer | `useLazyMe`, inutilisé                                      |
| `src/context/UserContext.tsx` + `.test.tsx`                                | modifier  | Synchronisation, nouveaux essais, notification              |
| `src/modules/mainStats/hooks/useDelayedFlag.ts` + `.test.ts`               | supprimer | Déplacés dans `src/hooks/`                                  |
| `src/hooks/useDelayedFlag.ts` + `.test.ts`                                 | créer     | Fichiers déplacés, contenu inchangé                         |
| `SeasonChoice.tsx`, `SeasonStats.tsx` (`src/modules/mainStats/components/`) | modifier  | Import de `useDelayedFlag`                                  |
| `src/components/withProtectionRoute/WithProtectionRoute.tsx` + `.test.tsx` | modifier  | Message après 5 s et « Réessayer »                          |
| 7 tests qui fournissent `UserContext` (liste en tâche 5)                   | modifier  | Ajouter `retrySession` à la valeur                          |
| `docs/architecture/{auth,data-fetching,routing}.md`                        | modifier  | Nouveau comportement                                        |
| `docs/decisions/0010-…md`, `docs/decisions/README.md`                      | modifier  | Précision sur le champ `error`, statut `Accepté`            |
| `docs/tech-debt.md`                                                        | modifier  | Retirer les dettes résolues                                 |

---

### Tâche 1 : reproduire le bug

**Fichiers** :

- Créer : `src/auth/http.test.ts`
- Modifier : `src/context/UserContext.test.tsx`

**Interfaces** :

- Fournit : deux tests rouges, que les tâches 4 et 5 font passer sans changer leurs assertions.

- [ ] **Étape 1** : `http.test.ts`, avec `./client.ts` et `./config.ts` simulés et un `adapter` axios passé dans la
  requête, qui répond 401. Test `keeps the session when the renewal after a 401 hits a network failure` :
  `refreshSession` rejette `new TypeError('Failed to fetch')` → la requête est rejetée et `logout` n'est pas appelé.
- [ ] **Étape 2** : dans `UserContext.test.tsx`, rendre par `renderWithProviders` (le `QueryClient` et `App.useApp()`
  serviront en tâche 5).
- [ ] **Étape 3** : test `stays authenticated when the token expires after a failed renewal` : profil chargé, puis
  `getCurrentUser` renvoie `{ expired: true, expires_in: 0 }` et `refreshSession` rejette `TypeError` ; déclencher le
  callback passé à `addAccessTokenExpired` → `authenticated` affiché, `logout` non appelé.
- [ ] **Étape 4** : vérifier : `npm test` → exactement ces 2 tests échouent, parce que `logout` est appelé. Noter la sortie
  dans le journal (critère 1).
- [ ] **Étape 5** : commit `test(auth): reproduce the logout caused by a network failure`. La suite reste rouge
  jusqu'à la tâche 5.

### Tâche 2 : règles pures et minuteur d'essais

**Fichiers** :

- Créer : `src/auth/renewal.ts`, `src/auth/renewal.test.ts`, `src/auth/retryTimer.ts`, `src/auth/retryTimer.test.ts`
- Modifier : `src/utils/apiError.ts`, `src/utils/apiError.test.ts`

**Interfaces** :

- Fournit :
    - `RENEWAL_LEAD_SECONDS = 60`
    - `isRenewalRefusal(error: unknown): boolean`
    - `isRenewalDue(user: Pick<User, 'expires_in'>): boolean`
    - `getRetryDelayMs(attempt: number): number` (premier essai : `0`)
    - `type RetryTimer = { schedule: () => void; cancel: () => void; reset: () => void; isPending: () => boolean }`
    - `createRetryTimer(onRetry: () => void): RetryTimer`
    - `isUnauthorizedError(error: unknown): boolean`

- [ ] **Étape 1** : `isRenewalRefusal` : `ErrorResponse` d'`oidc-client-ts` dont `error` vaut `Bad Request` ou
  `invalid_grant`. Test par table : ces deux valeurs → `true` ; `Internal Server Error`, `Service Unavailable`,
  `ErrorTimeout`, `TypeError`, `SyntaxError`, `null` → `false`.
- [ ] **Étape 2** : `isRenewalDue` : `expires_in` défini et ≤ 60. Test : 61 → `false` ; 60, 0, -5 → `true` ;
  `undefined` → `false`.
- [ ] **Étape 3** : `getRetryDelayMs`. Test : essais 0 à 5 → 5 000, 10 000, 20 000, 40 000, 60 000, 60 000.
- [ ] **Étape 4** : `createRetryTimer` : `schedule` remplace l'essai déjà programmé et avance d'un cran ; `cancel` annule
  en gardant le cran ; `reset` annule et revient au premier. Tests avec `vi.useFakeTimers()` : deuxième essai après
  10 s, un seul appel après deux `schedule`, aucun appel après `cancel`, retour à 5 s après `reset`, `isPending` faux une
  fois l'essai lancé.
- [ ] **Étape 5** : `isUnauthorizedError` : erreur axios de statut 401. Test : 401 → `true` ; 404, 500, erreur réseau,
  `null` → `false`.
- [ ] **Étape 6** : vérifier : `npx vitest run src/auth/renewal.test.ts src/auth/retryTimer.test.ts src/utils/apiError.test.ts`
  → 0 échec ; `npm run lint` → 0 erreur.
- [ ] **Étape 7** : commit `feat(auth): add the renewal rules and the retry timer`.

### Tâche 3 : renouvellement partagé et fin de session sur refus

**Fichiers** :

- Modifier : `src/auth/client.ts`, `docs/decisions/0010-echec-du-renouvellement-de-session.md`
- Créer : `src/auth/client.test.ts`

**Interfaces** :

- Utilise : `RENEWAL_LEAD_SECONDS`, `isRenewalRefusal`, `isRenewalDue` (tâche 2).
- Fournit :
    - `class SessionRefusedError extends Error`
    - `refreshSession(): Promise<User>` : rejette `SessionRefusedError` sur un refus, l'erreur d'origine sur une panne
    - `endRefusedSession(): Promise<void>`
    - `onSessionRefused(listener: () => void): () => void` (renvoie la fonction de désabonnement)

- [ ] **Étape 1** : options du `UserManager` : `automaticSilentRenew: false`,
  `accessTokenExpiringNotificationTimeInSeconds: RENEWAL_LEAD_SECONDS`, `requestTimeoutInSeconds: 10`,
  `silentRequestTimeoutInSeconds: 10`.
- [ ] **Étape 2** : `endRefusedSession` : écrit `Date.now()` dans la clé `localStorage` `kicker.session-refused`,
  **puis** appelle `removeUser()`, puis prévient les abonnés de l'onglet. L'ordre compte : les autres onglets doivent
  recevoir le signal avant la disparition de la session.
- [ ] **Étape 3** : `onSessionRefused` : abonne aux refus de l'onglet et, par l'événement `storage` sur cette clé, à ceux
  des autres onglets.
- [ ] **Étape 4** : `refreshSession` : les appels simultanés partagent une promesse. Algorithme imposé :
    1. lire l'utilisateur stocké (`before`), puis prendre le verrou `kicker.session-renewal` (`navigator.locks`, sinon
       sans verrou) ;
    2. relire le stockage : vide → `SessionRefusedError`, sans `endRefusedSession` (session fermée ailleurs) ; jeton de
       renouvellement différent de `before` et `isRenewalDue` faux → renvoyer cet utilisateur, sans appel réseau ;
    3. pas de jeton de renouvellement → `endRefusedSession()`, puis `SessionRefusedError` ;
    4. `signinSilent()` ; si l'erreur n'est pas un refus, la relancer telle quelle ;
    5. refus : relire le stockage ; si le jeton de renouvellement a changé, renvoyer cet utilisateur ; sinon
       `endRefusedSession()`, puis `SessionRefusedError`.
- [ ] **Étape 5** : `client.test.ts` avec le vrai `UserManager`, `./config.ts` simulé, un utilisateur dans `localStorage`
  (`oidc.user:<issuer>:<clientId>`) et `fetch` simulé (découverte et `/oauth2/token`). Tests :
    - `renews the session` : 200 → nouvel `access_token` stocké ;
    - `keeps the session on %s` : erreur réseau, délai dépassé (10 s), 500 JSON `Internal Server Error`, 502 HTML, 200 au
      JSON illisible → l'erreur n'est pas `SessionRefusedError`, session toujours stockée, abonné non appelé ;
    - `ends the session on a 400` : corps `{"error":"Bad Request"}` → `SessionRefusedError`, session effacée, abonné
      appelé une fois, `location.href` inchangé ;
    - `takes over the session renewed by another tab` : le stockage change pendant le 400 → utilisateur du stockage
      renvoyé, abonné non appelé ;
    - `does not call the server when another tab renewed while waiting for the lock` : `navigator.locks` simulé, stockage
      changé avant l'exécution du callback → aucun appel à `/oauth2/token` ;
    - `shares one renewal between simultaneous calls` : deux appels et un 400 → un seul `POST`, abonné appelé une fois ;
    - `reports a refusal coming from another tab` : `StorageEvent` sur `kicker.session-refused` → abonné appelé.
- [ ] **Étape 6** : ADR 0010 : préciser que la librairie ne transmet pas le statut, donc que le refus est reconnu par le
  libellé du statut dans `error` (`Bad Request`) ou par `invalid_grant`, et ajouter le verrou entre onglets.
- [ ] **Étape 7** : vérifier : `npx vitest run src/auth/client.test.ts` → 0 échec ; `npm run lint` → 0 erreur.
- [ ] **Étape 8** : commit `fix(auth): end the session only when the server refuses it`.

### Tâche 4 : 401 de l'API sans logout

**Fichiers** :

- Modifier : `src/auth/http.ts`, `src/utils/api.ts`, `src/auth/http.test.ts`, `docs/architecture/data-fetching.md`,
  `docs/tech-debt.md`

**Interfaces** :

- Utilise : `refreshSession()` (tâche 3).

- [ ] **Étape 1** : supprimer `refreshPromise` et `refreshAccessToken` (le partage est dans `refreshSession`), ainsi que
  le ré-export de `src/utils/api.ts`. Dans l'intercepteur, tout échec du renouvellement relance l'erreur 401 d'origine,
  sans `logout`.
- [ ] **Étape 2** : tests ajoutés à `http.test.ts` :
    - `retries the request once with the renewed token` : 401 puis 200 → 2 appels, le second avec le nouveau bearer ;
    - `does not retry twice` : 401 puis 401 → 2 appels, un seul `refreshSession`, requête rejetée ;
    - `rejects with the original 401 when the session is refused` : `logout` non appelé.
- [ ] **Étape 3** : `data-fetching.md` : section « Réponse 401 » (renouvellement partagé, panne, refus). `tech-debt.md` :
  retirer la ligne « Un 401 non rafraîchissable déclenche un logout complet ».
- [ ] **Étape 4** : vérifier : `npx vitest run src/auth/http.test.ts` → 0 échec, test de la tâche 1 compris.
- [ ] **Étape 5** : commit `fix(auth): stop logging out after a failed renewal on a 401`.

### Tâche 5 : `UserContext` garde la session et réessaie

**Fichiers** :

- Créer : `src/hooks/api/useMe.ts`
- Supprimer : `src/hooks/useApiEndPoint/useMe.ts`
- Modifier : `src/context/UserContext.tsx`, `src/context/UserContext.test.tsx`, `docs/architecture/auth.md`,
  `docs/decisions/0010-echec-du-renouvellement-de-session.md`, `docs/decisions/README.md`, `docs/tech-debt.md`
- Modifier (valeur du contexte) : `Header.test.tsx`, `SiderAccount.test.tsx`, `WithProtectionRoute.test.tsx`,
  `useSubmitMatch.test.tsx`, `NewMatch.test.tsx`, `NewMatch.saving.test.tsx`, `src/routes/index.test.tsx`

**Interfaces** :

- Utilise : `createRetryTimer`, `isRenewalDue`, `isUnauthorizedError` (tâche 2) ; `refreshSession`, `endRefusedSession`,
  `onSessionRefused`, `SessionRefusedError` (tâche 3).
- Fournit : `retrySession: () => void` dans la valeur de `UserContext` ; `useFetchMe(): () => Promise<UserType>`.

- [ ] **Étape 1** : `useMe.ts` : fabrique `meKeys = { all: ['me'] as const }` et `useFetchMe`, sur le modèle de
  `useFetchLatestMatches` : `fetchQuery` avec `staleTime: 0`, `retry: false`, `networkMode: 'always'` (hors ligne, échouer
  au lieu de rester en pause), et `GET /me` avec `{ skipAuthRefresh: true, timeout: 10_000 }`.
- [ ] **Étape 2** : remplacer `loadCurrentProfile` par `syncSession(): Promise<void>`, toujours à promesse partagée :
    1. pas d'utilisateur OIDC : échange du code si `?code=`, comme aujourd'hui (échec → `anonymous`), sinon `anonymous` ;
    2. `isRenewalDue` ou `expired` → `refreshSession()` ;
    3. `fetchMe()` ; sur un 401, `refreshSession()` puis un second `fetchMe()` ; encore un 401 → `endRefusedSession()` ;
    4. succès → utilisateur, `authenticated`, `reset()` du minuteur ;
    5. `SessionRefusedError` → `anonymous`, `reset()` ;
    6. toute autre erreur → ni `user` ni `authState` ne changent, `schedule()`.
- [ ] **Étape 3** : déclencheurs de `syncSession` :
    - montage, `userLoaded`, `storage` sur `oidc.user:` (inchangés) ;
    - `accessTokenExpiring` et `accessTokenExpired`, ignorés si un essai est déjà programmé ;
    - `online`, et `visibilitychange` vers `visible`, seulement si un essai est programmé ;
    - `retrySession`, toujours.
- [ ] **Étape 4** : abonnement `onSessionRefused` : `anonymous`, `reset()`, et notification `warning` d'`App.useApp()` avec
  `key: 'session-refused'`, `duration: 0` et le texte imposé en `title`. Elle ne s'affiche que si un `useRef` l'autorise :
  vrai après un profil chargé, faux après la notification ou après `clearSession`. L'étape 2.5 ne le change pas : le
  signal d'un autre onglet peut arriver juste après.
- [ ] **Étape 5** : `clearSession` appelle aussi `reset()`. Le démontage annule l'essai programmé et retire les écouteurs.
- [ ] **Étape 6** : ajouter `retrySession: () => undefined` à la valeur par défaut et aux tests listés.
- [ ] **Étape 7** : tests de `UserContext.test.tsx`. `becomes anonymous when the profile fails to load` contredit le brief :
  le remplacer par le premier.
    - `stays initializing and retries when the profile is unavailable` : échec, puis succès après 5 s → `authenticated`,
      jamais `anonymous` ;
    - `renews the session before the token expires` : `accessTokenExpiring` avec `expires_in: 60` → `refreshSession` appelé ;
    - `retries as soon as %s` : `online`, retour de l'onglet, `retrySession` → essai immédiat après une panne ;
    - `ignores expiry events while a retry is scheduled` → pas de second appel ;
    - `treats a 401 from /me with a renewed token as a refusal` → `endRefusedSession` appelé ;
    - `keeps the session when /me answers 401 and the renewal fails` → `endRefusedSession` non appelé ;
    - `notifies once when the session is refused during use` : abonné déclenché deux fois → un seul texte à l'écran,
      `anonymous`, `logout` non appelé ;
    - `stays silent when the session is refused at opening` ;
    - `stays silent after a logout in another tab` : `storage` sans session → `anonymous`, aucune notification ;
    - `cancels the scheduled retry on clearSession`.
- [ ] **Étape 8** : doc : `auth.md` (« Session », « UserContext », fichiers clés) ; ADR 0010 `Accepté`, dans le fichier et le
  sommaire ; `tech-debt.md` : retirer la ligne « `GET /me` sans réponse », et les mentions de `api.get('/me')` et de
  `useLazyMe`.
- [ ] **Étape 9** : vérifier : `npm run lint` → 0 erreur ; `npm run build` → exit 0 ; `npm test` → 0 échec, les 2 tests de
  la tâche 1 compris. Noter la sortie dans le journal (critère 1).
- [ ] **Étape 10** : commit `fix(auth): keep the session and retry during an outage`.

### Tâche 6 : message des pages protégées

**Fichiers** :

- Déplacer (`git mv`) : `useDelayedFlag.ts` et `useDelayedFlag.test.ts`, de `src/modules/mainStats/hooks/` vers `src/hooks/`
- Modifier : `SeasonChoice.tsx`, `SeasonStats.tsx` (imports), `src/components/withProtectionRoute/WithProtectionRoute.tsx`
  et son test, `docs/architecture/routing.md`

**Interfaces** :

- Utilise : `retrySession` (tâche 5), `useDelayedFlag(isActive: boolean, delayMs?: number): boolean`.

- [ ] **Étape 1** : déplacer le hook et corriger les deux imports.
- [ ] **Étape 2** : `WithProtectionRoute` : `const UNREACHABLE_DELAY_MS = 5000`. Pendant `initializing`, garder le `Spin`
  actuel, puis après ce délai `Result status="error"`, `title="Serveur injoignable, nouvel essai en cours"`, avec un
  bouton principal « Réessayer » qui appelle `retrySession`. Au passage : `useUser()`, et `type WithProtectionRouteProps`.
- [ ] **Étape 3** : tests :
    - `keeps the loader for the first 5 seconds` : à 4 999 ms, message absent ;
    - `tells that the server is unreachable after 5 seconds` : à 5 000 ms, message et bouton présents ;
    - `retries on demand` : clic → `retrySession` appelé une fois ;
    - `shows the page once the session is loaded` : passage à `authenticated` après le message → contenu affiché.
- [ ] **Étape 4** : `routing.md` : tableau `authState` → rendu, ligne `initializing`.
- [ ] **Étape 5** : vérifier : `npm run lint` → 0 erreur ; `npm run build` → exit 0 ; `npm test` → 0 échec.
- [ ] **Étape 6** : commit `feat(auth): tell when the server is unreachable on protected pages`.

## Vérification dans le navigateur

Critères 2, 5, 8 et 10, menés à la phase Vérifier avec les moyens notés dans le brief : mode hors ligne, jeton de
renouvellement révoqué, API bloquée, déconnexion volontaire. Ajouter deux onglets ouverts au moment du renouvellement :
le verrou n'existe pas dans jsdom, où il est simulé.
