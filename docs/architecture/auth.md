# Authentification et session

L'authentification est déléguée à l'identity server via `oidc-client-ts` (Authorization Code + PKCE S256). Ce
fichier décrit le flux, la session côté front et les rôles.

## Fichiers clés

- `src/auth/config.ts` : `identityConfig`, construit depuis les variables `VITE_IDENTITY_*` (erreur si absente).
- `src/auth/client.ts` : `UserManager` OIDC, `login`, `logout`, callbacks, renouvellement, fin de session sur refus,
  révocation.
- `src/auth/renewal.ts` : règles pures du renouvellement (refus ou panne, échéance, espacement des essais).
- `src/auth/retryTimer.ts` : programme, annule et espace les nouveaux essais.
- `src/auth/http.ts` : bearer sur les appels API, un renouvellement et un seul retry après 401.
- `src/auth/returnTo.ts` : n'accepte comme URL de retour qu'un chemin interne (`/…`, pas `//…`).
- `src/auth/types.ts` : `AuthState = 'initializing' | 'authenticated' | 'anonymous' | 'error'`.
- `src/context/UserContext.tsx` : utilisateur applicatif (`/me`), état d'authentification et nouveaux essais.
- `src/hooks/api/useMe.ts` : `GET /me`.
- `src/AppContent.tsx` et `src/modules/auth/*CallbackPage.tsx` : traitement des retours de l'identity server.

## Flux de connexion

1. `login(returnTo)` est appelé depuis le bouton « Se connecter » du `Header`, du `Sider`, de `WithProtectionRoute` ou
   de la page « Nouveau match ». Il assainit l'URL de retour (même origine uniquement), génère un **nonce** et redirige avec
   `prompt: 'login'`.
2. Le `state` et le PKCE S256 sont générés par `oidc-client-ts`. Le provider exige un `nonce` que le flux code de la
   librairie n'ajoute pas : l'adaptateur le génère avec Web Crypto et le fournit.
3. Au retour sur `/?code=…`, `AppContent` détecte le paramètre `code`, appelle `handleCallback()`, affiche une
   notification de progression, puis navigue vers le `returnTo` contenu dans le `state`.
4. `UserContext` reçoit l'événement `userLoaded`, appelle `GET /me` et passe en `authenticated`.

`handleCallback` partage une seule promesse : le code d'autorisation est à usage unique, et `StrictMode` monte le
composant deux fois en développement.

## Session

- **Stockage** : le user OIDC est stocké en `localStorage` (`WebStorageStateStore`), ce qui conserve la session entre
  onglets et après réouverture du navigateur. Les autres onglets sont synchronisés via l'événement `storage`.
- **Tokens** : seul l'`access_token` est envoyé à l'API (`Authorization: Bearer`). L'`id_token` n'est jamais envoyé
  à Hubscore.
- **Renouvellement** : silencieux, 60 s avant expiration, toujours par `refreshSession()`. L'app le lance elle-même
  (`automaticSilentRenew: false`) ; la librairie échange le jeton. Le refresh token est à usage unique : les appels d'un
  onglet partagent une promesse, et un verrou `navigator.locks` ne laisse qu'un onglet renouveler à la fois. L'onglet
  qui attendait reprend la session déjà renouvelée.
- **Panne** (réseau, délai dépassé, 5xx, réponse illisible) : la session et l'affichage ne changent pas, même si
  le jeton expire. `UserContext` réessaie après 5, 10, 20, 40 puis 60 s, sans abandon, et dès le retour du réseau ou de
  l'onglet. Délais : 10 s par requête, 30 s pour un renouvellement entier, car celui de la librairie s'arrête aux
  en-têtes de la réponse.
- **Refus** (400 du renouvellement, ou 401 de `GET /me` avec un jeton neuf) : `endRefusedSession()` efface la session et
  prévient les autres onglets par la clé `localStorage` `kicker.session-refused`. L'utilisateur devient `anonymous` à la
  même adresse, sans redirection. S'il était connecté, une notification l'en informe une fois ; elle se ferme
  quand il est de nouveau connecté.

Pourquoi : [../decisions/0010-echec-du-renouvellement-de-session.md](../decisions/0010-echec-du-renouvellement-de-session.md).

## Déconnexion

`logout()` :

- efface la session locale ;
- révoque le refresh token (`POST /oauth2/revoke`, appelé explicitement car cet endpoint n'est pas dans le document
  de découverte) ;
- ferme la session de l'identity server en arrière-plan (`GET /connect/logout`), sans quoi « Se connecter » rouvrirait le
  même compte sans mot de passe.

La page se recharge ensuite sur place, sans redirection, même si l'identity server ne répond pas (3 s au plus).
La fermeture en arrière-plan demande que l'app et l'identity server partagent le même domaine (cookie `SameSite=Lax`).

> Deux mécanismes coexistent pour les callbacks : `AppContent.tsx` (utilisé, car les redirect URI pointent sur `/`) et
> les routes `/auth/callback` / `/auth/logout-callback`. Voir [../tech-debt.md](../tech-debt.md).

## `UserContext`

- **Valeur** : `{ user?: UserType, authState, setUser, clearSession, retrySession }`, consommée par le hook `useUser()`.
- **`syncSession()`** : récupère l'utilisateur OIDC, renouvelle la session si elle arrive à échéance, puis charge
  `GET /me`. Appelée au montage, à l'échéance du jeton, sur `userLoaded`, quand un autre onglet change la session et par
  `retrySession()`. Les événements d'échéance sont ignorés tant qu'un essai est programmé.
- **Panne à l'ouverture** : `authState` reste `initializing` jusqu'à ce qu'un essai aboutisse.
- **Retour de connexion** : sur `/?code=…`, `authState` reste `initializing` jusqu'à la fin de l'échange du code
  (promesse partagée de `handleCallback()`). « Se connecter » n'apparaît donc pas entre-temps. Si l'échange échoue, le
  visiteur est `anonymous`.
- **Appels simultanés** : ils partagent la même promesse (`syncPromise`).

## Rôles et permissions

- `UserType.role` vaut `'ADMIN' | 'MODERATOR' | 'USER'` (objet `UserRole` dans `src/types/User.type.ts`).
- Les helpers de `src/utils/roles.ts` acceptent un utilisateur `null | undefined` :
    - `hasRole`, `hasAnyRole` ;
    - `isAdmin`, `isModeratorOrAdmin`.
- **Où les rôles agissent** :
    - routes : `WithProtectionRoute isAdminRestricted` (modérateur ou admin) ;
    - menu : `useMenuItems.tsx` ;
    - actions : entrées du menu du compte (`AccountMenu.tsx`), suppression de match (`MatchCard.tsx`).
- **Les permissions affichées par le frontend sont indicatives** : l'autorisation réelle est vérifiée par l'API.
  Un bouton masqué n'est jamais une sécurité.

## Configuration côté identity server

- Le client `kicker-client` doit correspondre à `VITE_IDENTITY_CLIENT_ID`.
- Il doit autoriser exactement les redirect URI de connexion et de déconnexion de chaque environnement
  (`http://localhost:5173/` en local).
- L'origine de l'application doit être autorisée en CORS.
- Le backend expose la découverte, les endpoints authorize, token et logout, et les clés JWKS.

Décision et alternatives : [../decisions/0002-authentification-oidc.md](../decisions/0002-authentification-oidc.md).
