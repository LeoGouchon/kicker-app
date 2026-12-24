# Données serveur : HTTP et cache

Comment un composant obtient ou modifie des données de l'API : client axios, intercepteurs, TanStack Query et mode mock.

## Fichiers clés

- `src/auth/http.ts` : instance axios, intercepteurs bearer et 401, choix réel ou mock.
- `src/utils/api.ts` : ré-export de `api`, le point d'import pour tous les hooks.
- `src/main.tsx` : `new QueryClient()` (options par défaut).
- `src/hooks/useApiEndPoint/use<Resource>.ts` : un fichier de hooks par ressource (`useMatch`, `usePlayer`,
  `useStats`, `useKickerMatchAccessCode`…). Les nouveaux hooks vont dans `src/hooks/api/` (`usePlayerAchievement`, `useMe`).
- `src/types/<Name>.type.ts` : types des réponses et payloads.

## Client HTTP

Une seule instance axios, `realApi`, avec `baseURL: import.meta.env.VITE_API_URL` :

- **Requête** : ajoute `Authorization: Bearer <access_token>` si un utilisateur OIDC valide est stocké. L'en-tête
  n'est pas ajouté pour les URL de l'identity server ni avec l'option `skipAuth`.
- **Réponse 401** :
    - un seul retry, après `refreshSession()` (`src/auth/client.ts`) ;
    - ce renouvellement est partagé : des 401 simultanés attendent le même `signinSilent()` ;
    - si le renouvellement échoue, la requête échoue avec son 401 d'origine, sans redirection. Sur une **panne**, la
      session est gardée. Sur un **refus**, `refreshSession()` a déjà mis fin à la session (voir [auth.md](auth.md)).
    - L'option `skipAuthRefresh: true` désactive ce comportement, par exemple pour la création de match publique
      (`useCreatePublicMatch`) ou la lecture des succès d'un joueur (`useGetPlayerAchievements`). Cette lecture ne
      fait en plus aucune nouvelle tentative sur `401` / `404` (`isMissingResourceError`, `src/utils/apiError.ts`).
- Options personnalisées déclarées par augmentation de module :
  `declare module 'axios' { interface AxiosRequestConfig { skipAuthRefresh?; skipAuth?; _authRetry? } }`.

```ts
export const api = import.meta.env.VITE_MOCK_API === 'true' ? mockApi : realApi;
```

## TanStack Query

- **Configuration** : le `QueryClient` est créé sans options. Valeurs par défaut de la librairie :
    - `staleTime: 0` ;
    - 3 retries ;
    - refetch au focus de la fenêtre.
- **Ajustements par hook** :
    - les matchs ont `staleTime` 1 min et `placeholderData: keepPreviousData` (pagination fluide). La page
      de saisie leur donne aussi un `timeout` de 5 s, car le choix des joueurs se passe d'eux ;
    - le classement (`useGetGlobalStats`) a aussi `placeholderData: keepPreviousData` : l'ancien reste affiché pendant
      le chargement d'une autre saison ;
    - la matrice de score a `staleTime` 1 h ;
    - la liste complète des joueurs (`useGetAllPlayers`) a `networkMode: 'always'` : hors ligne, elle échoue avec une erreur
      à afficher au lieu de rester en pause. Ce mode coupe `refetchOnReconnect`, remis à `true` pour que la liste revienne
      seule au retour du réseau. Chaque page a un `timeout` de 10 s, sans nouvel essai après un dépassement
      (`isTimeoutError`, `src/utils/apiError.ts`) : la saisie ne peut pas se passer des joueurs, et avec les 3 retries
      l'erreur n'arriverait qu'après environ 47 s. Les autres erreurs gardent ces retries.
- **Enregistrement d'un match** (`useCreateMatch`, `useCreatePublicMatch`, `useFetchLatestMatches`) :
    - `networkMode: 'always'` : hors ligne, la requête échoue tout de suite. Avec la valeur par défaut, TanStack Query la
      mettrait en pause et enverrait le match seul au retour du réseau ;
    - l'envoi a un `timeout` de 30 s : au-delà, il compte comme une absence de réponse et la saisie est rendue ;
    - `useFetchLatestMatches` redemande toujours les 5 derniers matchs à l'API (`staleTime: 0`), sans nouvel essai et avec un
      `timeout` de 5 s. `useSubmitMatch` enregistre le match même si cette vérification échoue.
- **Hooks** : `useGet<X>` (lecture), `useCreate<X>` / `useDelete<X>` / `useRevoke<X>` (mutations), plus
  `useGetInfiniteMatches` (`useInfiniteQuery`).
- **Query keys** : cinq fabriques, préfixées par le nom de la ressource en kebab-case :
    - `statsKeys` (`useStats.ts`) : `['stats']`, puis `global`, `seasons`, `player` et `duo` ;
    - `matchKeys` (`useMatch.ts`) : `['matches']`, suivi des paramètres positionnels (`[...matchKeys.all, page, size, …]`), et
      `duplicateCheck` pour la recherche d'un match similaire avant un enregistrement ;
    - `playerKeys` (`usePlayer.ts`) : `['players']`, puis `fullList`, la liste complète réunie page par page
      (`useGetAllPlayers`) ;
    - `playerAchievementKeys` (`usePlayerAchievement.ts`) : `['player-achievements', playerId]` ;
    - `meKeys` (`useMe.ts`) : `['me']`, le profil chargé par `UserContext` (`useFetchMe`).

    Les autres hooks gardent des tableaux inline ; `useKickerMatchAccessCode.ts` partage une constante
    (`['admin', 'kicker-match-codes']`). La convention cible est décrite dans
    [../conventions/api-hooks.md](../conventions/api-hooks.md).

- **Invalidation** : dans le `onSuccess` du hook de mutation, qui renvoie sa promesse, sauf pour créer un match :
    - créer un match (connecté ou par code d'accès) invalide `matchKeys.all`, `statsKeys.all` et les succès des
      joueurs du match, sans renvoyer la promesse : le bandeau de succès n'attend pas les listes. Un échec invalide
      `matchKeys.all`, car sans réponse le match a pu être créé ;
    - créer un joueur invalide `playerKeys.all` ;
    - supprimer un match ou recalculer l'ELO invalide `statsKeys.all` et les succès de tous les joueurs
      (`playerAchievementKeys.all`), plus `matchKeys.all` pour la suppression.

    Le feedback utilisateur (message, reset du formulaire) se fait dans le composant via
    `mutate(vars, { onSuccess, onError })`.

### Parcours d'un GET (carte « Historique » du dashboard)

1. `HistorySummaryCard` appelle `useGetMatches({ page: 0, size: 3, dateOrder: 'descend' })`.
2. Clé `['matches', 0, 3, 'descend', undefined, undefined]`, requête
   `GET /kicker/matches?page=0&size=3&dateOrder=descend`.
3. L'intercepteur ajoute le bearer ; en cas de 401 il rafraîchit le token puis rejoue la requête une fois.
4. La query résout un `Pagination<Match>`. Le composant affiche `Skeleton` pendant le chargement, `Empty` si la liste
   est vide, sinon la liste de `MatchLine`.

### Parcours d'une mutation (codes d'accès admin)

1. `KickerMatchCodes` construit un `CreateKickerMatchAccessCodePayload` depuis le formulaire, avec des dates Dayjs
   converties en epoch ms.
2. `createCode.mutate(payload, { onSuccess: () => { form.resetFields(); message.success(…) }, onError: … })`.
3. Le hook fait `api.post('/admin/kicker-match-codes', payload)`, puis son `onSuccess` invalide la clé partagée.
4. `useGetKickerMatchAccessCodes` refetch et le tableau se met à jour. Le bouton affiche
   `loading={createCode.isPending}`.

## Mode mock (`VITE_MOCK_API=true`)

`src/utils/mockApi.ts` remplace l'instance axios par des réponses en dur, choisies par préfixe d'URL (fichiers dans
`src/utils/mockApiResponse/`). **Il n'est pas utilisable en l'état** :

- les réponses sont enveloppées deux fois dans `data` ;
- plusieurs endpoints n'ont pas de mock (toutes les stats, les invitations) ;
- l'identity server reste requis, car `config.ts` lève une erreur sans les variables OIDC et `/me` n'est appelé
  qu'avec un utilisateur OIDC réel.

Ajouter un mock pour un nouvel endpoint n'est donc pas exigé pour l'instant (voir [../tech-debt.md](../tech-debt.md)).
