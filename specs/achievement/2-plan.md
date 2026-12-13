# Plan : Succès sur la fiche joueur

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md)
- **Exécution** : dans la conversation (18 tâches)

**Objectif** : afficher sur la fiche joueur une section « Succès » en lecture seule (catalogue complet, niveau, date,
progression, détail), et fiabiliser la fiche là où la feature la touche.

**Approche** : une lecture TanStack Query publique, sans renouvellement de session, alimente une section testée par
props. Les règles d'affichage sont dans un `.utils.tsx` pur, et les seuils viennent toujours de la réponse. Les
mutations existantes passent par des fabriques de clés et invalident les succès et les données dérivées. La fiche
legacy reste dans `src/modules/player/`, et les nouveaux fichiers suivent la structure cible (dossiers kebab-case,
`src/hooks/api/`).

## Contraintes globales

- **Textes imposés** : « Succès », « Non obtenu », « Niveau 2 / 7 », « Niveau maximal », « Aucun succès obtenu pour
  l'instant », « Aucun succès à afficher », « Impossible de charger les succès », « Réessayer », « Fermer »,
  « Valeur actuelle : », « Impossible de charger la fiche du joueur », « Recalcul de l'ELO effectué »,
  « Impossible de recalculer l'ELO », « Joueur créé », « Au moins 5 matchs ensemble, du + au - performant », « — »
  (pourcentage vide), « ??? » (ELO vide).
- **Catalogue** : noms, libellés et descriptions du tableau du brief, au caractère près (« Vers l'infini… » avec le
  caractère `…`). Icônes de `@fortawesome/free-solid-svg-icons` : `faFutbol`, `faBullseye`, `faHandshake`,
  `faRocket`, `faCrown`, `faChessQueen`, `faChessRook`. Pas de couleur de médaille : depuis la tâche 10, la
  couleur vient du niveau atteint (échelle de rareté).
- **Aucun seuil, niveau ni nombre de niveaux codé en dur** : tout vient de la réponse.
- **Formats** : dates `jj/mm/aaaa` en `Europe/Paris` ; nombres `fr-FR` (séparateur U+202F, « 1 642 »).
- **Lecture des succès** : `skipAuthRefresh: true` ; aucune nouvelle tentative sur `401` / `404`, 3 sinon (défaut).
- **Rôles** : même affichage pour tous, aucune action dans la section.
- **Conventions** : `CLAUDE.md` et `docs/conventions/`. Pas de `style={{}}` ni de couleur en dur dans le nouveau code
  (tokens `var(--ant-*)`, `--kicker-tag-*`). Composants stylés `<Composant><Rôle>`, props de style filtrées par
  `shouldForwardProp`. Les écarts P2 des fichiers touchés restent en dette (styles inline de `Player.tsx`,
  `React.memo` de `PartnerList`, import interne de `useBreakpoint`, `useMessage` de `CreatePlayer`).
- **Tests** : règle du profil. Imports depuis `vitest`, suite en `TZ=UTC`, seuils fictifs (différents du catalogue
  réel), aucun mock HTTP : les composants reçoivent leurs données en props via `renderWithProviders`.
- **Preuves de chaque tâche** : `npm run lint` → 0 erreur, `npm run build` → exit 0, `npm test` → 0 échec.

## Décisions du plan

- **Une seule PR** (~650 lignes hors tests et `specs/`, au-delà des ~400 visées), en 8 commits relisibles un par un ;
  choix de l'utilisateur.
- **Échec du recalcul** : texte fixe sans message de l'API ; **écart accepté** à `ui-feedback.md` (messages hubscore en
  anglais), reporté dans les Décisions du brief.
- **La section reçoit l'état de la requête en props**, et `Player.tsx` appelle le hook : c'est ce qui permet le test de
  composant sans mock HTTP qu'impose le brief.
- **Icône dans un `Tag` antd stylé** : les variables `--kicker-tag-*` ne sont définies que sur les `Tag`
  (`ConfigProvider tag={{ style }}`), comme pour le podium des duos.
- **Une fabrique `statsKeys` sous `['stats']`** (classements, saisons, joueur, duos) : `statsKeys.all` invalide toutes
  les données dérivées. Côté matchs, seul `matchKeys.all` est créé : les paramètres positionnels restent en dette P2.
- **Le recalcul n'invalide pas les matchs** : ce n'est pas demandé par le brief, et cela éviterait un import circulaire
  `useStats` ↔ `useMatch`.
- **Après une création de match**, seuls les succès des joueurs du match sont invalidés, à partir des identifiants du
  payload.
- **`isMissingResourceError` vit dans `src/utils/`** : le hook (nouvelles tentatives) et la section (masquage) s'en
  servent, et un hook ne peut pas importer depuis une page.
- **L'unité s'accorde avec le nombre qu'elle qualifie** : « 1 / 2 saisons », « 0 / 1 saison », « 1 saison ». Il existe
  des seuils à 1.
- **Lignes de niveau du détail sans unité** (« Niveau 1 · 10 · 04/03/2025 »), comme dans l'exemple UX du cadrage.
- **Fenêtre `closable={false}`**, fermée seulement par « Fermer », Échap ou un clic à côté : la croix d'antd porte un
  libellé anglais, car l'app n'a pas de locale fr.
- **Section `<section aria-labelledby>`** (région « Succès ») avec `aria-busy` pendant le chargement : la sémantique
  est meilleure et l'état se teste.
- **Instant illisible** → pas de date, au lieu d'une erreur de rendu qui démonterait l'app.
- **Priorités des lignes de dette ajoutées** : P1 pour les dates au fuseau du navigateur, la saison calculée en UTC et
  l'absence de filet d'erreur de rendu ; P2 pour le `rank` déclaré à tort.

## Points de vigilance

1. Passer d'une fiche à une autre par un lien partenaire → la section montre le squelette puis les succès du nouveau
   joueur, et le détail ouvert se ferme (tâche 8 : `key={playerId}`).
2. L'API refuse le jeton d'un utilisateur connecté → `401` : la section disparaît, sans renouvellement de session ni
   déconnexion (tâche 2 : `skipAuthRefresh`, tâche 8 : test `401`).
3. Espace sur une carte focalisée → le détail s'ouvre et la page ne défile pas (tâche 7 : `preventDefault`, test).
4. La réponse ne contient que des codes inconnus → « Aucun succès à afficher », jamais « Aucun succès obtenu pour
   l'instant » (tâche 6 : `isNoneObtained([])`, tâche 8 : test).
5. `unlockedAt` mal formé → la carte s'affiche sans date au lieu de planter, puisque l'app n'a aucun filet d'erreur de
   rendu (tâche 6 : test).

## Carte des fichiers

`achievement-section/` désigne `src/modules/player/components/achievement-section/`.

| Fichier                                                                                             | Action   | Responsabilité                                                                |
| --------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------- |
| `src/utils/currentSeason.ts` (+ `.test.ts`)                                                         | créer    | saison en cours (année, trimestre) en UTC                                     |
| `src/types/PlayerAchievement.type.ts`                                                               | créer    | DTO de la lecture des succès                                                  |
| `src/utils/apiError.ts` (+ `.test.ts`)                                                              | créer    | reconnaître une ressource absente (`401`, `404`)                              |
| `src/hooks/api/usePlayerAchievement.ts`                                                             | créer    | fabrique de clés et lecture des succès d'un joueur                            |
| `src/hooks/useApiEndPoint/useStats.ts`                                                              | modifier | `statsKeys`, invalidations du recalcul, stats joueur conditionnées            |
| `src/hooks/useApiEndPoint/useMatch.ts`                                                              | modifier | `matchKeys.all`, invalidations après création et suppression                  |
| `src/components/header/components/logged/Logged.tsx`                                                | modifier | retours du recalcul via `App.useApp()`                                        |
| `src/modules/newMatch/components/createPlayer/CreatePlayer.tsx`                                     | modifier | texte « Joueur créé »                                                         |
| `src/modules/player/components/PartnerList.tsx`                                                     | modifier | sous-titre de la carte                                                        |
| `src/types/PlayerStats.type.ts`                                                                     | modifier | victoires et défaites nullables                                               |
| `src/modules/player/components/Elo/SeasonedElo.tsx`                                                 | modifier | même correction sur le type dupliqué `AllTimeStats`                           |
| `src/routes/index.tsx`                                                                              | modifier | retirer `uuidRegex`                                                           |
| `src/modules/player/Player.utils.tsx` (+ `.test.tsx`)                                               | créer    | identifiant, résumé des stats, stats de la saison en cours                    |
| `src/modules/player/Player.tsx`                                                                     | modifier | identifiant vérifié, état d'erreur, cartes, section                           |
| `achievement-section/AchievementSection.utils.tsx` (+ `.test.tsx`)                                  | créer    | catalogue et règles d'affichage                                               |
| `achievement-section/AchievementSection.tsx`, `.style.tsx` (+ `.test.tsx`)                          | créer    | états de la section, grille, détail                                           |
| `achievement-section/components/achievement-card/AchievementCard.tsx`, `.style.tsx` (+ `.test.tsx`) | créer    | carte compacte focalisable                                                    |
| `achievement-section/components/achievement-detail/AchievementDetail.tsx`                           | créer    | fenêtre de détail (`.style.tsx` seulement s'il y a du style)                  |
| `docs/tech-debt.md`                                                                                 | modifier | lignes soldées et ajoutées                                                    |
| `docs/conventions/api-hooks.md`, `docs/conventions/ui-feedback.md`                                  | modifier | mentions ⚠️ à jour                                                            |
| `docs/architecture/data-fetching.md`, `overview.md`, `routing.md`, `styling.md`                     | modifier | clés et invalidations, `hooks/api/`, identifiant, dates, couleurs de médaille |

---

### Tâche 1 : Saison en cours partagée

**Fichiers** :

- Créer : `src/utils/currentSeason.ts`
- Tester : `src/utils/currentSeason.test.ts`
- Modifier : `docs/tech-debt.md`, `docs/architecture/styling.md`

**Interfaces** :

- Fournit : `type Season = { year: number; quarter: number }` et `getCurrentSeason(now?: Date): Season`.

- [ ] **Étape 1** : dans `src/utils/currentSeason.ts`, `export const getCurrentSeason = (now: Date = new Date()): Season`.
      Année et trimestre (1 à 4) sont lus en UTC (`getUTCFullYear`, `getUTCMonth`), avec un commentaire : aligné sur le
      découpage des saisons de hubscore.
- [ ] **Étape 2** : test `describe('getCurrentSeason')`. L'horloge est figée (`vi.useFakeTimers({ toFake: ['Date'] })`,
      `vi.setSystemTime`), et la fonction est appelée sans argument. `it.each` :
      `2026-11-15T12:00:00Z` → 2026 T4 ; `2027-01-01T00:00:00Z` → 2027 T1 ; `2026-12-31T23:59:59.999Z` → 2026 T4 ;
      `2026-12-31T23:30:00Z` → 2026 T4 ; `2026-06-30T22:30:00Z` → 2026 T2.
- [ ] **Étape 3** : test `describe('getCurrentSeason under Europe/Paris')`, avec `vi.stubEnv('TZ', 'Europe/Paris')` en
      `beforeEach` et `vi.unstubAllEnvs()` en `afterEach`. Le premier `it` vérifie que le fuseau a bien changé :
      `new Date('2026-12-31T23:30:00Z').getFullYear()` vaut `2027`. S'il échoue, il faut trouver un autre moyen de
      changer le fuseau : on ne supprime pas ce test. Ensuite, la même table qu'à l'étape 2.
- [ ] **Étape 4** : doc. Dans `docs/tech-debt.md`, la ligne P3 « Calcul « saison courante » réimplémenté 6 fois » a
      pour action « Remplacer par `getCurrentSeason` (`src/utils/currentSeason.ts`) ». Ajouter une ligne P1 : saison en
      cours de la fiche calculée en UTC comme hubscore ; le 1er jour d'un trimestre, entre 0 h et 1 h ou 2 h à Paris,
      la fiche montre encore la saison précédente alors que le classement et l'accueil montrent la nouvelle ; passer
      en `Europe/Paris` quand hubscore y découpera ses saisons. Dans `styling.md`, section « Dates », la puce
      « Saisons » pointe vers le helper.
- [ ] **Étape 5** : vérifier : `npx vitest run src/utils/currentSeason.test.ts` → vert, puis les trois preuves.
- [ ] **Étape 6** : commit `feat(season): add shared UTC current season helper`.

### Tâche 2 : Lecture des succès

**Fichiers** :

- Créer : `src/types/PlayerAchievement.type.ts`, `src/utils/apiError.ts`, `src/hooks/api/usePlayerAchievement.ts`
- Tester : `src/utils/apiError.test.ts`
- Modifier : `docs/architecture/overview.md`, `docs/architecture/data-fetching.md`

**Interfaces** :

- Fournit :
    - `AchievementLevel = { level: number; threshold: number; unlockedAt: string | null }` ;
    - `PlayerAchievement = { code: string; level: number; currentValue: number | null; levels: AchievementLevel[] }` ;
    - `isMissingResourceError(error: unknown): boolean` ;
    - `playerAchievementKeys.all` (`['player-achievements']`) et `playerAchievementKeys.detail(playerId: string | undefined)` ;
    - `useGetPlayerAchievements(playerId: string | undefined)`.

- [ ] **Étape 1** : les types, tels que le contrat les donne. `code` reste un `string`, puisque des codes inconnus
      arriveront.
- [ ] **Étape 2** : `isMissingResourceError` renvoie `true` si `axios.isAxiosError(error)` et que le statut de la
      réponse est `401` ou `404`. Commentaire : avant le déploiement du backend, la route absente répond `401` à un
      anonyme et `404` à un connecté ; `404` couvre aussi un joueur inconnu.
- [ ] **Étape 3** : test `describe('isMissingResourceError')`, avec une fabrique `buildHttpError(status)` qui crée une
      `AxiosError` avec réponse. `it.each` : 401 → `true`, 404 → `true`, 400, 500 et 503 → `false`, erreur réseau
      (`AxiosError` sans réponse, code `ERR_NETWORK`) → `false`, `new Error('boom')` → `false`, `null` → `false`.
- [ ] **Étape 4** : le hook `useGetPlayerAchievements`.
    - `queryFn` : `api.get(\`/kicker/players/${playerId}/achievements\`, { skipAuthRefresh: true })`, qui renvoie
`Promise<PlayerAchievement[]>`.
    - `enabled: Boolean(playerId)`.
    - `retry: (failureCount, error) => !isMissingResourceError(error) && failureCount < 3`.
    - Pas de `staleTime` : la valeur par défaut (0) refait la lecture à chaque retour sur la fiche.
- [ ] **Étape 5** : doc.
    - `overview.md`, ligne `hooks/` : `useApiEndPoint/` (existant) et `api/` (nouveaux hooks, structure cible).
    - `data-fetching.md`, puce `skipAuthRefresh` : ajouter la lecture des succès comme 2e exemple, sans nouvelle
      tentative sur `401` / `404`.
- [ ] **Étape 6** : vérifier : les trois preuves.
- [ ] **Étape 7** : commit `feat(achievement): add player achievements query`.

### Tâche 3 : Fabriques de clés et invalidations après les mutations

**Fichiers** :

- Modifier : `src/hooks/useApiEndPoint/useStats.ts`, `src/hooks/useApiEndPoint/useMatch.ts`, `docs/tech-debt.md`,
  `docs/conventions/api-hooks.md`, `docs/architecture/data-fetching.md`

**Interfaces** :

- Utilise : `playerAchievementKeys` (tâche 2).
- Fournit :
    - `statsKeys` : `all` = `['stats']`, `global({ year, quarter })`, `seasons()`, `player(playerId: string | undefined)`,
      `duo()`, chacune préfixée par `statsKeys.all` ;
    - `matchKeys` : `all` = `['matches']`.

- [ ] **Étape 1** : dans `useStats.ts`, `useGetGlobalStats`, `useGetSeasonsStats`, `useGetPlayerStats` et
      `useGetDuoStats` prennent leur clé dans `statsKeys`. Le `onSuccess` de `useResetElo` renvoie un `Promise.all`
      qui invalide `statsKeys.all` et `playerAchievementKeys.all`.
- [ ] **Étape 2** : dans `useMatch.ts`, les clés de `useGetMatches` et de `useGetInfiniteMatches` commencent par
      `...matchKeys.all` (le reste ne change pas).
    - Un helper non exporté, `invalidateAfterMatchCreated(queryClient: QueryClient, match: CreateMatchPayload): Promise<unknown>`,
      invalide `matchKeys.all`, `statsKeys.all` et `playerAchievementKeys.detail(id)` pour chaque identifiant défini
      parmi `player1AId`, `player2AId`, `player1BId` et `player2BId`.
    - `useCreateMatch` l'appelle avec le payload, et `useCreatePublicMatch` avec `payload.match`.
    - `useDeleteMatch` invalide `matchKeys.all`, `statsKeys.all` et `playerAchievementKeys.all`.
    - Chaque `onSuccess` renvoie sa promesse.
- [ ] **Étape 3** : doc.
    - `tech-debt.md` : retirer la ligne P1 « Stats et ELO non invalidés… ».
    - `api-hooks.md` :
        - « ⚠️ Les clés actuelles sont des tableaux inline » devient : hors `statsKeys`, `matchKeys` et
          `playerAchievementKeys`, les clés sont des tableaux inline, et les clés de matchs gardent des paramètres
          positionnels ;
        - retirer « ⚠️ Aujourd'hui, seules les clés `matches` sont invalidées ».
    - `data-fetching.md` : puces « Query keys » et « Invalidation » à jour.
- [ ] **Étape 4** : vérifier : les trois preuves (`SeasonStats.test.tsx` mocke `useStats.ts` et doit rester vert).
      `grep -n "queryKey: \['" src/hooks/useApiEndPoint/useStats.ts src/hooks/useApiEndPoint/useMatch.ts` → aucun
      résultat.
- [ ] **Étape 5** : commit `fix(api): invalidate stats and achievements after match mutations`.

### Tâche 4 : Retours du recalcul et textes existants

**Fichiers** :

- Modifier : `src/components/header/components/logged/Logged.tsx`,
  `src/modules/newMatch/components/createPlayer/CreatePlayer.tsx`, `src/modules/player/components/PartnerList.tsx`,
  `docs/tech-debt.md`, `docs/conventions/ui-feedback.md`

- [ ] **Étape 1** : `Logged.tsx`.
    - Retirer `message.useMessage()` et `contextHolder`, puis prendre `const { message } = App.useApp()`.
    - `handleResetELO` : `onSuccess` → `message.success("Recalcul de l'ELO effectué")` ; `onError` →
      `message.error("Impossible de recalculer l'ELO")`, en texte fixe (écart accepté).
- [ ] **Étape 2** : `CreatePlayer.tsx` : le message de réussite devient `'Joueur créé'`. Le reste du fichier ne change
      pas, `useMessage` compris (dette P2).
- [ ] **Étape 3** : `PartnerList.tsx` : le sous-titre devient
      `` `Au moins ${MINIMUM_GAME_WITH_PLAYER} matchs ensemble, du + au - performant` `` (la constante vaut 5).
- [ ] **Étape 4** : doc.
    - `tech-debt.md` :
        - retirer « reset ELO » et `Logged.tsx` de la ligne P1 « Mutations qui échouent sans message » ;
        - retirer `Logged` de la ligne P2 « Trois API de feedback ».
    - `ui-feedback.md` : retirer `Logged` des deux mentions ⚠️ (`useMessage` ; « échouent sans message »).
- [ ] **Étape 5** : vérifier : les trois preuves.
      `grep -rni "succès" src --include=*.tsx --include=*.ts` → aucun résultat.
- [ ] **Étape 6** : commit `fix(feedback): report ELO recalculation outcome and align texts`.

### Tâche 5 : Fiche joueur fiable

**Fichiers** :

- Créer : `src/modules/player/Player.utils.tsx`
- Tester : `src/modules/player/Player.utils.test.tsx`
- Modifier : `src/modules/player/Player.tsx`, `src/hooks/useApiEndPoint/useStats.ts`, `src/types/PlayerStats.type.ts`,
  `src/modules/player/components/Elo/SeasonedElo.tsx`, `src/routes/index.tsx`, `docs/tech-debt.md`,
  `docs/conventions/ui-feedback.md`, `docs/architecture/routing.md`

**Interfaces** :

- Utilise : `getCurrentSeason`, `Season` (tâche 1) ; `statsKeys.player` (tâche 3).
- Fournit : `isPlayerId(value: string | undefined): value is string`, et `playerId` (`string | undefined`) dans
  `Player.tsx`.

- [ ] **Étape 1** : types. `allTimeStats.wins` et `allTimeStats.losses` passent en `number | null`, dans
      `PlayerStats.type.ts` et dans le doublon `AllTimeStats` de `SeasonedElo.tsx` (le doublon reste en dette P2).
- [ ] **Étape 2** : `useGetPlayerStats({ playerId }: { playerId: string | undefined })`, avec
      `enabled: Boolean(playerId)`.
- [ ] **Étape 3** : `Player.utils.tsx`.
    - `isPlayerId` accepte seulement un UUID entier en minuscules :
      `/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/`.
    - `type StatsSummary = { winRate: string; elo: string }` et
      `getStatsSummary(stats: Pick<PlayerStats['allTimeStats'], 'wins' | 'losses' | 'eloHistory'> | undefined): StatsSummary`.
      Un `null` compte pour 0. `winRate` vaut `'—'` sans stats ou sans match, sinon
      `` `${((wins / total) * 100).toFixed(0)}%` `` (format actuel). `elo` vaut le dernier `elo` de `eloHistory`, sinon
      `'???'`.
    - `findSeasonStats<T extends Season>(seasonalStats: T[], season: Season): T | undefined` cherche l'année et le
      trimestre, quel que soit l'ordre de la liste.
- [ ] **Étape 4** : test `Player.utils.test.tsx`.
    - `isPlayerId` : accepte `3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c`. Refuse `'x' + id`, `id + '#'`,
      `'../../admin/kicker-match-codes#' + id`, `''`, `undefined` et `id.toUpperCase()`.
    - `getStatsSummary` :
        - `{ wins: null, losses: null, eloHistory: [] }` → `{ winRate: '—', elo: '???' }`, et jamais `'NaN'` ;
        - 10 victoires et 3 défaites, dernier ELO 1532 → `{ winRate: '77%', elo: '1532' }` ;
        - `undefined` → `{ winRate: '—', elo: '???' }`.
    - `findSeasonStats` : avec `[2026 T2, 2026 T4, 2025 T4]` et `{ year: 2026, quarter: 4 }`, il trouve l'entrée 2026 T4.
      Avec `[2026 T2]` ou `[]`, il renvoie `undefined`.
    - Valeur « Saison » d'un joueur absent cette saison : `getStatsSummary(findSeasonStats([2026 T2], 2026 T4))` →
      `'—'` et `'???'`.
- [ ] **Étape 5** : `Player.tsx`.
    - Calculer `const playerId = isPlayerId(uuid) ? uuid : undefined`, puis appeler `useGetPlayerStats({ playerId })` :
      aucun appel tant que l'identifiant n'est pas valide.
    - Ordre du rendu :
        1. `!playerId` → `<Navigate to={ROUTES.NOT_FOUND} />` ;
        2. `isError` → `Result status="error"`, titre « Impossible de charger la fiche du joueur », bouton
           `type="primary"` « Réessayer » qui appelle `refetch()` ;
        3. `isPending` → `<Spin />` ;
        4. la fiche.
    - Cartes : `getStatsSummary(data.allTimeStats)` pour Général, et
      `getStatsSummary(findSeasonStats(data.seasonalStats, getCurrentSeason()))` pour Saison. Ces deux appels
      remplacent les calculs inline. Aucun nouveau `style={{}}`.
    - Retirer l'export `uuidRegex` de `src/routes/index.tsx`.
- [ ] **Étape 6** : doc.
    - `tech-debt.md` :
        - retirer la ligne P1 « Spinner infini… `uuid!` » ;
        - ajouter une ligne P1 : aucun filet d'erreur de rendu (ni `ErrorBoundary` ni `errorElement`), donc une erreur
          de rendu démonte toute l'app ; où : `src/main.tsx`, `src/routes/index.tsx` ;
        - ajouter une ligne P2 : `PlayerStats` déclare un `rank` que l'API ne renvoie pas ;
          où : `src/types/PlayerStats.type.ts`.
    - `ui-feedback.md` : retirer « ⚠️ `Player.tsx` tourne indéfiniment… ».
    - `routing.md` (lignes 8 et 39) : la page valide un UUID entier avec `isPlayerId`
      (`modules/player/Player.utils.tsx`), avant tout appel.
- [ ] **Étape 7** : vérifier : `npx vitest run src/modules/player` → vert, puis les trois preuves.
- [ ] **Étape 8** : commit `fix(player): validate player id and handle stats errors and empty players`.

### Tâche 6 : Catalogue et règles d'affichage des succès

**Fichiers** :

- Créer : `src/modules/player/components/achievement-section/AchievementSection.utils.tsx`
- Tester : `src/modules/player/components/achievement-section/AchievementSection.utils.test.tsx`
- Modifier : `docs/tech-debt.md`, `docs/architecture/styling.md`

**Interfaces** :

- Utilise : `PlayerAchievement`, `AchievementLevel` (tâche 2).
- Fournit :
    - `ACHIEVEMENT_CODES` (les 7 codes dans l'ordre du brief, `as const`) et `AchievementCode` ;
    - `AchievementMedal = 'gold' | 'silver' | 'bronze'` et `AchievementUnit = { one: string; other: string }` ;
    - `AchievementDefinition = { name; label; description; icon: IconDefinition; unit: AchievementUnit | null; medal: AchievementMedal | null }` ;
    - `ACHIEVEMENT_CATALOG: Record<AchievementCode, AchievementDefinition>` ;
    - `AchievementLevelView = { level: number; threshold: string; unlockedAt: string | null }` ;
    - `AchievementView`, décrit plus bas ;
    - `formatAchievementDate(instant: string): string` et
      `formatQuantity(value: number, unit: AchievementUnit | null): string` ;
    - `toAchievementViews(achievements: PlayerAchievement[]): AchievementView[]` et
      `isNoneObtained(views: AchievementView[]): boolean`.

`AchievementView` a les champs suivants :

- `code`, `definition`, `level` (repris de la réponse) et `levelCount` (`levels.length`) ;
- `unlockedAt` : date formatée du niveau atteint, `null` au niveau 0 ;
- `isMaxLevel` : aucun niveau sans date ;
- `value` : `formatQuantity(currentValue, unit)`, `null` si `currentValue` est `null` ;
- `progress` : « valeur / prochain seuil + unité », `null` au niveau maximal ou sans valeur ;
- `percent` : position de la barre, `null` quand il n'y a pas de barre ;
- `levels` : `AchievementLevelView[]`, seuil formaté sans unité.

- [ ] **Étape 1** : le catalogue reprend le tableau du brief, les icônes et les médailles des Contraintes globales.
      Unités : `match` / `matchs`, `victoire` / `victoires`, `partenaire` / `partenaires`, `saison` / `saisons` (les
      trois podiums), `null` pour `ELO_PEAK`.
- [ ] **Étape 2** : règles que les signatures ne fixent pas.
    - **Code connu** : `Object.hasOwn(ACHIEVEMENT_CATALOG, code)`, et pas `in` (`'toString'` ne doit pas passer). Un
      code inconnu est ignoré, et l'ordre de la réponse est gardé.
    - **Prochain niveau** : le premier élément de `levels` dont `unlockedAt` est `null`.
    - **Seuil de départ** : celui du niveau qui précède le prochain, ou 0 si le prochain est le premier.
    - **`percent`** : `Math.round((valeur - départ) / (prochain - départ) * 100)`, borné entre 0 et 100. Il vaut `null`
      au niveau maximal, sans valeur, et pour `ELO_PEAK` au niveau 0.
    - **`progress`** : `formatQuantity(valeur, null)`, puis « / », puis `formatQuantity(prochainSeuil, unit)`.
      L'unité s'accorde donc avec le seuil.
    - **`formatQuantity`** : `Intl.NumberFormat('fr-FR')`. L'unité est au singulier si la valeur absolue est inférieure
      à 2.
    - **`formatAchievementDate`** :
        - tronquer les décimales de secondes à 3 avant `new Date` (ECMAScript n'en garantit que 3) ;
        - formater avec `Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric' })` ;
        - un instant illisible donne `''`.
    - **`isNoneObtained`** : `true` seulement si la liste n'est pas vide et que tous les niveaux valent 0.
- [ ] **Étape 3** : tests. Une fabrique `buildAchievement(overrides)` sert de base, avec des seuils fictifs. Les nombres
      groupés s'écrivent avec l'espace U+202F d'`Intl` : `'1\u202f642'`.
    - `ACHIEVEMENT_CATALOG` : `it.each` sur les 7 codes, avec le nom et le libellé exacts du brief, une icône et une
      description. L'unité vaut `null` seulement pour `ELO_PEAK` ; les médailles valent or, argent et bronze pour les
      podiums, `null` ailleurs.
    - `toAchievementViews`, sélection :
        - l'ordre de la réponse est gardé (`[WINS, MATCHES_PLAYED]`) ;
        - `[SEASON_RUNNER_UP, WINS, SEASON_THIRD, toString, FUTURE_CODE]` → `[WINS]` ;
        - `[WINS]` reste à un élément ;
        - `[]` → `[]`.
    - `toAchievementViews`, `WINS` en cours (niveau 2, valeur 37, seuils 5 au `2025-03-04T12:31:00Z`, 20 au
      `2025-06-18T17:02:00.495Z`, 40 sans date) : `unlockedAt` `'18/06/2025'`, `levelCount` 3, `progress`
      `'37 / 40 victoires'`, `percent` 85, `value` `'37 victoires'`, `isMaxLevel` `false`, et `levels`
      `[{ 1, '5', '04/03/2025' }, { 2, '20', '18/06/2025' }, { 3, '40', null }]`.
    - Valeur au seuil exact (20, mêmes niveaux) : `'20 / 40 victoires'`, `percent` 0.
    - Niveau 0, `MATCHES_PLAYED` à 3 (seuils 8 et 40 sans date) : `unlockedAt` `null`, `progress` `'3 / 8 matchs'`,
      `percent` 38.
    - Niveau maximal, `MATCHES_PLAYED` à 5120 (seuils 8 et 40 datés) : `isMaxLevel` `true`, `progress` et `percent`
      `null`, `value` `'5\u202f120 matchs'`.
    - `ELO_PEAK` :
        - niveau 1, valeur 1552, seuils 1540 (daté) et 1590 : `progress` `'1\u202f552 / 1\u202f590'`, `percent` 24 ;
        - niveau 0, valeur 1464, seuil 1540 : `progress` `'1\u202f464 / 1\u202f540'`, `percent` `null` ;
        - valeur `null` : `value`, `progress` et `percent` valent `null`.
    - Accord de l'unité : `SEASON_CHAMPION` au niveau 1 à 1 (seuils 1 daté, 2) donne `value` `'1 saison'` et
      `progress` `'1 / 2 saisons'`. Au niveau 0 à 0 (seuil 1), `progress` vaut `'0 / 1 saison'`.
    - Plusieurs niveaux d'un coup et podiums ex æquo, affichés tels que l'API les donne :
        - `ELO_PEAK` avec deux niveaux datés du même instant → deux `levels` à la même date ;
        - `SEASON_CHAMPION`, `SEASON_TOP_TWO` et `SEASON_TOP_THREE` au niveau 1, tous datés `2026-04-01T00:00:00Z` →
          trois vues datées `'01/04/2026'`.
    - `isNoneObtained` : tous au niveau 0 → `true` ; un au niveau 1 → `false` ; `[]` → `false`.
    - `formatAchievementDate` : `it.each` :
        - `'2025-03-04T12:31:00Z'` → `'04/03/2025'` ;
        - `'2025-06-18T17:02:00.495Z'` → `'18/06/2025'` ;
        - `'2026-04-04T00:00:00.000220Z'` → `'04/04/2026'` ;
        - `'2026-03-31T22:30:00Z'` → `'01/04/2026'` ;
        - `'2026-07-01T00:00:00Z'` → `'01/07/2026'` ;
        - `'2026-12-31T23:30:00Z'` → `'01/01/2027'` ;
        - `'not a date'` → `''`.
    - `formatQuantity` :
        - (1642, `null`) → `'1\u202f642'` ;
        - (0, saison) → `'0 saison'` ; (1, saison) → `'1 saison'` ; (2, saison) → `'2 saisons'` ;
        - (5000, match) → `'5\u202f000 matchs'`.
- [ ] **Étape 4** : doc.
    - `tech-debt.md`, ligne P1 : les dates de l'app suivent le fuseau du navigateur, alors que celles des succès sont
      en `Europe/Paris`. Où : `MatchCard.tsx`, `HistoryColumns.tsx`, `GlobalElo.tsx`, `KickerMatchCodes.tsx`. Action :
      afficher toutes les dates en `Europe/Paris`.
    - `styling.md`, « Dates » : les dates de succès sont en `Europe/Paris` (`formatAchievementDate`).
- [ ] **Étape 5** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 6** : commit `feat(achievement): add achievement catalogue and display rules`.

### Tâche 7 : Carte et fenêtre de détail

**Fichiers** :

- Créer, sous `achievement-section/components/` : `achievement-card/AchievementCard.tsx`,
  `achievement-card/AchievementCard.style.tsx`, `achievement-detail/AchievementDetail.tsx`
- Tester : `achievement-card/AchievementCard.test.tsx`
- Modifier : `docs/architecture/styling.md`

**Interfaces** :

- Utilise : `AchievementView`, `AchievementCode`, `toAchievementViews` (tâche 6).
- Fournit :
    - `AchievementCard({ achievement: AchievementView; onOpen: (code: AchievementCode) => void })` ;
    - `AchievementDetail({ achievement: AchievementView | null; onClose: () => void })`.

- [ ] **Étape 1** : `AchievementCard`, l'élément focalisable.
    - Racine : `Card` antd `size="small"`, stylée `AchievementCardWrapper`, avec `role="button"`, `tabIndex={0}` et
      `aria-haspopup="dialog"`.
    - Le clic appelle `onOpen(code)`. Entrée et Espace font de même après `event.preventDefault()`.
    - Focus visible par `:focus-visible`, en `var(--ant-color-primary)`.
- [ ] **Étape 2** : `AchievementCard`, le contenu.
    - Icône `FontAwesomeIcon` dans `AchievementCardIconTag` (`styled(Tag)`, props `medal` et `isObtained` filtrées).
      Les couleurs :

        | Cas                   | Fond                        | Icône                         |
        | --------------------- | --------------------------- | ----------------------------- |
        | obtenu, médaille      | `--kicker-tag-<medal>-bg`   | `--kicker-tag-<medal>-color`  |
        | obtenu, sans médaille | `--ant-color-primary-bg`    | `--ant-color-primary`         |
        | niveau 0              | `--ant-color-fill-tertiary` | `--ant-color-text-quaternary` |

    - Nom en titre (texte fort), libellé en `type="secondary"`.
    - Ligne de niveau : « Non obtenu » au niveau 0, sinon « Niveau {level} / {levelCount} » suivi de
      « · {unlockedAt} » quand la date existe.
    - Au niveau maximal : « Niveau maximal » et `value`.
    - Sinon, si `progress` existe : un `Progress` antd (`percent`, `showInfo={false}`, `size="small"`) quand `percent`
      n'est pas `null`, puis le texte `progress`.
    - Niveau 0 : fond `var(--ant-color-fill-quaternary)`, titres en couleur secondaire, sans `opacity` sur le texte.
    - Textes en `min-width: 0` et `overflow-wrap: anywhere`.
- [ ] **Étape 3** : `AchievementDetail`.
    - `Modal` antd : `open={achievement !== null}`, `onCancel={onClose}`, `closable={false}`, titre
      `definition.name`, pied `<Button onClick={onClose}>Fermer</Button>`.
    - Échap, clic à côté et retour du focus à l'élément d'origine sont les comportements par défaut d'antd.
    - Corps : libellé (secondaire), description, « Valeur actuelle : {value} » quand `value` existe, puis un `List`
      antd (`size="small"`) avec une ligne par niveau : « Niveau {level} · {threshold} · {unlockedAt ?? 'Non obtenu'} ».
- [ ] **Étape 4** : test `describe('AchievementCard')`, avec des vues construites par `toAchievementViews` à partir
      d'une fabrique locale `buildAchievement`, sur le modèle de celle de la tâche 6 (on n'importe pas un fichier de
      test).
    - `WINS` obtenu : « Cible à abattre », « Victoires », « Niveau 2 / 3 · 18/06/2025 », « 37 / 40 victoires » et un
      `progressbar`.
    - Niveau 0 : « Non obtenu », « 3 / 8 matchs » et un `progressbar`.
    - Niveau maximal : « Niveau maximal », `'5\u202f120 matchs'`, aucun `progressbar`.
    - `ELO_PEAK` sans valeur : « Non obtenu », aucun texte de progression, aucun `progressbar`.
    - `ELO_PEAK` au niveau 0 avec 1464 : `'1\u202f464 / 1\u202f540'`, aucun `progressbar`.
    - Le clic, puis le focus avec Entrée, puis le focus avec Espace appellent chacun `onOpen('WINS')` une fois.
- [ ] **Étape 5** : doc. Dans `styling.md`, `--kicker-tag-*` sert aussi aux icônes de succès, et ces variables ne sont
      définies que sur les `Tag`.
- [ ] **Étape 6** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 7** : commit `feat(achievement): add achievement card and detail dialog`.

### Tâche 8 : Section Succès sur la fiche

**Fichiers** :

- Créer : `achievement-section/AchievementSection.tsx`, `achievement-section/AchievementSection.style.tsx`
- Tester : `achievement-section/AchievementSection.test.tsx`
- Modifier : `src/modules/player/Player.tsx`

**Interfaces** :

- Utilise :
    - `useGetPlayerAchievements` et `isMissingResourceError` (tâche 2) ;
    - `playerId` (tâche 5) ;
    - `toAchievementViews`, `isNoneObtained`, `ACHIEVEMENT_CODES` et `AchievementCode` (tâche 6) ;
    - `AchievementCard` et `AchievementDetail` (tâche 7).
- Fournit : `AchievementSection({ achievements: PlayerAchievement[] | undefined; isPending: boolean; error: Error | null; onRetry: () => void })`.

- [ ] **Étape 1** : `AchievementSection`. `useId()` (titre) et
      `useState<AchievementCode | null>(null)` (code ouvert, jamais la donnée) sont appelés avant tout retour. Ordre du
      rendu :
    1. `isMissingResourceError(error)` → `null` ;
    2. racine `AchievementSectionWrapper` (`styled.section`), avec `aria-labelledby` et `aria-busy={isPending}`.
       Titre `AchievementSectionTitle` (`Typography.Title` `level={4}`, marge nulle) : « Succès » ;
    3. erreur → `Result status="error"`, titre « Impossible de charger les succès », bouton `type="primary"`
       « Réessayer » qui appelle `onRetry` ;
    4. `isPending` → la grille avec `ACHIEVEMENT_CODES.length` `Card` antd `loading size="small"` ;
    5. aucune vue → `Empty description="Aucun succès à afficher"` ;
    6. sinon : « Aucun succès obtenu pour l'instant » si `isNoneObtained`, la grille de `AchievementCard`, et
       `AchievementDetail` avec la vue du code ouvert.
- [ ] **Étape 2** : `AchievementSection.style.tsx`. `AchievementSectionGrid` est une grille CSS
      `repeat(auto-fill, minmax(220px, 1fr))` avec un écart `var(--ant-margin-sm)`, soit une colonne sous 768 px.
- [ ] **Étape 3** : `Player.tsx`. `const achievementsQuery = useGetPlayerAchievements(playerId)` est appelé avec les
      autres hooks, avant les retours anticipés (`refetch` désigne déjà celui des stats). La section
      `<AchievementSection key={playerId} … onRetry={() => achievementsQuery.refetch()} />` se place entre le `Flex`
      des cartes et `EloEvolution`.
- [ ] **Étape 4** : test `describe('AchievementSection')`, avec les données en props et `onRetry` en `vi.fn()`.
    - Chargement : la région « Succès » a `aria-busy="true"` et aucun `button`.
    - Erreur 500 : « Impossible de charger les succès » ; « Réessayer » appelle `onRetry` une fois.
    - Erreur 404, puis 401 : aucune région « Succès ».
    - Tous au niveau 0 : « Aucun succès obtenu pour l'instant » et un « Non obtenu » par carte. Un succès obtenu : pas
      de phrase.
    - Seulement des codes inconnus : « Aucun succès à afficher », sans la phrase.
    - Clic sur la carte « Cible à abattre » : un `dialog` s'ouvre avec la description, « Valeur actuelle : 37
      victoires », « Niveau 1 · 5 · 04/03/2025 » et « Niveau 3 · 40 · Non obtenu ».
    - Focus sur la carte, puis Entrée : le `dialog` s'ouvre. « Fermer » le fait disparaître (`waitFor`).
- [ ] **Étape 5** : vérifier : les trois preuves. Relecture : aucun appel à l'API avant `isPlayerId`, et
      `key={playerId}` est présent.
- [ ] **Étape 6** : commit `feat(achievement): show achievements on the player page`.

### Tâche 9 : Retours du test utilisateur (couleur par niveau, interligne)

Ajoutée après le test de l'utilisateur du 2026-12-11, avant la validation du journal.

**Fichiers** :

- Modifier : `achievement-section/AchievementSection.utils.tsx`,
  `achievement-section/components/achievement-card/AchievementCard.tsx`, `AchievementCard.style.tsx`
- Tester : `achievement-section/AchievementSection.utils.test.tsx`

**Interfaces** :

- Fournit : `levelRatio` dans `AchievementView` (`level / levels.length`, 0 sans niveau).

- [ ] **Étape 1** : `levelRatio` dans la vue, testé : 2 / 3 pour `WINS` au niveau 2 sur 3, 0 au niveau 0, 1 au niveau
      maximal.
- [ ] **Étape 2** : `AchievementCardWrapper` reçoit `levelRatio` (filtré). Niveau 0 : fond
      `var(--ant-color-fill-quaternary)`, comme avant. Sinon, `color-mix` de `var(--ant-color-primary)` : de 4 % à
      20 % dans `var(--ant-color-bg-container)` pour le fond, de 25 % à 100 % dans
      `var(--ant-color-border-secondary)` pour la bordure, proportionnellement à `levelRatio`. L'icône garde ses
      couleurs (médailles comprises).
- [ ] **Étape 3** : nom et libellé dans `AchievementCardHeading` (`styled(Typography.Text)`, `line-height: 1.3`).
- [ ] **Étape 4** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 5** : commit `feat(achievement): tint achievement cards by level reached`.

### Tâche 10 : Couleur de rareté, icône en filigrane, noms de podium

Ajoutée après le second retour de test du 2026-12-11. Remplace la teinte proportionnelle de la tâche 9 et les couleurs de
médaille des tâches 6 et 7.

**Fichiers** :

- Modifier : `achievement-section/AchievementSection.utils.tsx`,
  `achievement-section/components/achievement-card/AchievementCard.tsx`, `AchievementCard.style.tsx`,
  `docs/architecture/styling.md`
- Tester : `achievement-section/AchievementSection.utils.test.tsx`

**Interfaces** :

- Fournit : `getRarityColor(level: number): string | null`, et `rarityColor` dans `AchievementView` à la place de
  `levelRatio`.
- Retire : `AchievementMedal` et `medal` de `AchievementDefinition`.

- [ ] **Étape 1** : `getRarityColor` : `null` au niveau 0, puis `--ant-color-text-tertiary` (gris), `--ant-green`,
      `--ant-blue`, `--ant-purple`, `--ant-magenta`, `--ant-red`, `--ant-gold` du niveau 1 au niveau 7, et
      `--ant-gold` au-delà. Testé par `it.each` sur les niveaux 0 à 7 et 9.
- [ ] **Étape 2** : catalogue sans médaille ; noms « Le patron », « Finaliste », « Médaillé » pour les trois podiums.
- [ ] **Étape 3** : carte. Bordure en couleur de rareté, fond à 8 % de cette couleur dans
      `var(--ant-color-bg-container)`, niveau 0 inchangé. Icône `AchievementCardIcon` (`styled(FontAwesomeIcon)`) en
      filigrane : position absolue, deux fois `--ant-control-height`, décalée d'un quart vers le haut et la gauche,
      couleur de rareté, opacité 0,25, `z-index: -1` dans une carte `isolation: isolate`, `overflow: hidden`.
      Plus de `Tag` ni de `--kicker-tag-*`.
- [ ] **Étape 4** : `styling.md` : `--kicker-tag-*` ne sert plus aux icônes de succès.
- [ ] **Étape 5** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 6** : commit `feat(achievement): colour cards by rarity and rename podium achievements`.

### Tâche 11 : Barre aux couleurs de la carte, icône agrandie, date à droite

Ajoutée après le troisième retour de test du 2026-12-11.

**Fichiers** :

- Modifier : `achievement-section/components/achievement-card/AchievementCard.tsx`, `AchievementCard.style.tsx`
- Tester : `achievement-card/AchievementCard.test.tsx`

- [ ] **Étape 1** : `Progress` reçoit `strokeColor={rarityColor ?? 'var(--ant-color-text-tertiary)'}`.
- [ ] **Étape 2** : `AchievementCardIcon` en haut à droite, quatre fois `--ant-control-height`, décalée d'un quart
      (`-1 × --ant-control-height`) vers le haut et la droite, opacité 0,4, toujours derrière le texte.
- [ ] **Étape 3** : ligne du niveau en `Flex justify="space-between" wrap` : « Niveau 2 / 3 » à gauche, date à droite,
      sans « · ». Le test de la carte cherche les deux textes séparément.
- [ ] **Étape 4** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 5** : commit `feat(achievement): match progress colour, enlarge icon and align date`.

### Tâche 12 : Filigrane atténué et badge d'icône

Ajoutée après le quatrième retour de test du 2026-12-11.

**Fichiers** :

- Modifier : `achievement-section/components/achievement-card/AchievementCard.tsx`, `AchievementCard.style.tsx`

- [ ] **Étape 1** : opacité de `AchievementCardIcon` à 0,15, et léger flou (`filter: blur(2px)`).
- [ ] **Étape 2** : `AchievementCardBadge` (`styled('span')`, `rarityColor` filtré) : position absolue à
      `--ant-padding-xs` du haut et de la droite, carré de `--ant-control-height` aux coins en
      `--ant-border-radius-sm`, icône en `--ant-font-size-lg` dans la
      couleur de rareté, fond à 15 % de cette couleur dans `--ant-color-bg-container` ; au niveau 0,
      `--ant-color-text-quaternary` sur `--ant-color-fill-tertiary`.
- [ ] **Étape 3** : `AchievementCardHeading` réserve `--ant-control-height` + `--ant-margin-xs` à droite, pour que le
      nom et le libellé ne passent pas sous le badge.
- [ ] **Étape 4** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 5** : commit `feat(achievement): fade background icon and add icon badge`.

### Tâche 13 : Nouveau design de la fenêtre de détail

Ajoutée après le cinquième retour de test du 2026-12-11 (« revoit le design UI du détail d'un succès »).

**Fichiers** :

- Créer : `achievement-section/components/achievement-detail/AchievementDetail.style.tsx`
- Modifier : `AchievementDetail.tsx`, `achievement-section/AchievementSection.utils.tsx`, `AchievementSection.style.tsx`,
  `achievement-card/AchievementCard.style.tsx`
- Tester : `AchievementSection.utils.test.tsx`, `AchievementSection.test.tsx`

**Interfaces** :

- Fournit : `nextGoal: string | null` dans `AchievementView` (« Encore 3 victoires pour le niveau 3 »), seuils des niveaux
  avec leur unité, `AchievementSectionRarityBadge` (carré aux couleurs de rareté, partagé par la carte et le détail).

- [ ] **Étape 1** : `nextGoal` : `null` sans valeur, au niveau maximal, ou si la valeur atteint déjà le seuil suivant ;
      l'unité s'accorde avec ce qu'il reste. Tests : en cours, non obtenu, maximal, ELO, singulier, seuil déjà atteint.
- [ ] **Étape 2** : `AchievementSectionRarityBadge` ; le badge de la carte le reprend, sans changement visuel.
- [ ] **Étape 3** : fenêtre : en-tête (badge 1,5 × `--ant-control-height-lg`, nom, libellé), description, encadré teinté
      (valeur, niveau, barre, objectif suivant ou « Niveau maximal atteint »), liste `ol` des niveaux avec marqueur
      coché ou cadenas, seuil, date ou « Non obtenu ».
- [ ] **Étape 4** : le test de la section vérifie le nom accessible de la fenêtre, la valeur, le niveau, l'objectif
      suivant et chaque ligne de niveau.
- [ ] **Étape 5** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 6** : commit `feat(achievement): redesign the achievement detail dialog`.

### Tâche 14 : Groupes de la carte par proximité

Ajoutée après le sixième retour de test du 2026-12-11.

**Fichiers** :

- Modifier : `achievement-card/AchievementCard.tsx`, `AchievementCard.style.tsx`, `docs/conventions/styling.md`

- [ ] **Étape 1** : interligne de `AchievementCardHeading` à 1,15.
- [ ] **Étape 2** : `AchievementCardContent` en `gap="small"`, avec deux `Flex vertical` sans écart : le nom et le
      libellé, puis le niveau, la date, la barre et la progression (ou le niveau maximal).
- [ ] **Étape 3** : règle « Proximité » dans `docs/conventions/styling.md`.
- [ ] **Étape 4** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 5** : commit `feat(achievement): group card texts by proximity`.

### Tâche 15 : « Voir plus » et tri par niveau

Ajoutée après le septième retour de test (le catalogue grandira). Choix pris sur les recommandations proposées à
l'utilisateur, sa réponse n'ayant pas été reçue : deux lignes de la grille, les plus avancés d'abord.

**Fichiers** :

- Créer : `src/utils/gridColumns.ts` (+ test), `src/modules/player/hooks/useGridColumnCount.ts`
- Modifier : `achievement-section/AchievementSection.tsx`, `AchievementSection.utils.tsx`
- Tester : `src/utils/gridColumns.test.ts`, `AchievementSection.utils.test.tsx`, `AchievementSection.test.tsx`

**Interfaces** :

- Fournit : `countGridColumns(templateColumns): number | null`, `useGridColumnCount(grid): number | null`,
  `sortByLevel(views)`, `getVisibleCount(total, columnCount)`, `getShowMoreLabel(hiddenCount)`.

- [ ] **Étape 1** : `countGridColumns` lit le `grid-template-columns` calculé (une taille en px par colonne), `null` s'il
      n'est pas résolu (jsdom). Hook : mesure avant affichage, puis à chaque redimensionnement (`ResizeObserver`).
- [ ] **Étape 2** : `sortByLevel` (niveau décroissant, tri stable), `getVisibleCount` (colonnes × 2, tout si non mesuré),
      `getShowMoreLabel` (singulier et pluriel). Tests `it.each`.
- [ ] **Étape 3** : section : vues triées, deux lignes par défaut (squelette compris), bouton centré avec chevron,
      `aria-expanded` et `aria-controls` vers la grille. Le hook est simulé dans les tests de la section.
- [ ] **Étape 4** : vérifier : `npx vitest run src/modules/player src/utils/gridColumns.test.ts` → vert, puis les trois
      preuves.
- [ ] **Étape 5** : commit `feat(achievement): show two rows of achievements with a show-more button`.

### Tâche 16 : Pastille « Nouveau » sur les paliers récents

Ajoutée au retour de test du 2026-12-13.

**Fichiers** :

- Modifier : `achievement-section/AchievementSection.utils.tsx`, `achievement-card/AchievementCard.tsx`,
  `AchievementCard.style.tsx`
- Tester : `AchievementSection.utils.test.tsx`, `achievement-card/AchievementCard.test.tsx`

**Interfaces** :

- Fournit : `hasRecentUnlock(levels, now): boolean`, `hasRecentUnlock` dans `AchievementView`,
  `toAchievementViews(achievements, now = new Date())`.

- [ ] **Étape 1** : `hasRecentUnlock` : un palier débloqué il y a moins de 7 × 24 h ; date nulle ou illisible : non.
      Le parsing des microsecondes est mis en commun avec `formatAchievementDate`. Tests aux bornes (7 jours pile,
      une seconde de moins), microsecondes, date illisible, palier récent parmi d'anciens.
- [ ] **Étape 2** : carte : `Badge` antd `count="Nouveau"` `size="small"`, titre « Palier débloqué ces 7 derniers
      jours », à cheval sur le bord haut à gauche. Le rognage du filigrane passe dans `AchievementCardIconClip`
      (`inset: 0`, `overflow: hidden`) pour que la carte laisse déborder la pastille.
- [ ] **Étape 3** : vérifier : `npx vitest run src/modules/player/components/achievement-section` → vert, puis les trois
      preuves.
- [ ] **Étape 4** : commit `feat(achievement): flag levels unlocked in the last 7 days`.

### Tâche 17 : Part des joueurs par niveau

Ajoutée au retour de test du 2026-12-13. Dépend de la révision hubscore qui ajoute `levels[].unlockedRatio` (brief et
plan validés par l'utilisateur, menés par un agent dans le worktree hubscore `feat-achievement`).

**Fichiers** :

- Modifier : `src/types/PlayerAchievement.type.ts`, `achievement-section/AchievementSection.utils.tsx`,
  `achievement-detail/AchievementDetail.tsx`, `specs/achievement/backend-contract.md`, `docs/glossary.md` (terme
  « Part des joueurs », comme le glossaire hubscore)
- Tester : `AchievementSection.utils.test.tsx`, `AchievementSection.test.tsx` (données de test des trois fichiers de test
  complétées)

**Interfaces** :

- Consomme : `levels[].unlockedRatio: number` (0 à 1, jamais `null`).
- Fournit : `formatUnlockedShare(ratio): string`, `unlockedShare` dans `AchievementLevelView`.

- [ ] **Étape 1** : `formatUnlockedShare` : « Aucun joueur » à 0, arrondi à l'unité, « < 1 % » et « > 99 % » pour ne pas
      afficher 0 % ni 100 % à tort. Espace fine insécable (U+202F) écrite à la main : `Intl` met U+00A0 ou U+202F
      selon la version d'ICU.
- [ ] **Étape 2** : fenêtre de détail : « 5 victoires · 61 % des joueurs » sous chaque niveau.
- [ ] **Étape 3** : vérifier : tests de la section → vert, les trois preuves, puis l'appel réel à l'API reconstruite.
- [ ] **Étape 4** : commit `feat(achievement): show the share of players for each level`.

### Tâche 18 : Lignes compactes et fenêtre resserrée sur mobile

Ajoutée aux retours de test du 2026-12-13 : lignes horizontales choisies par l'utilisateur parmi trois formes, puis
sans badge d'icône, avec la légende et le score, et une fenêtre de détail moins rembourrée.

**Fichiers** :

- Modifier : `achievement-section/AchievementSection.tsx`, `AchievementSection.style.tsx`,
  `AchievementSection.utils.tsx`, `achievement-card/AchievementCard.tsx`, `AchievementCard.style.tsx`,
  `achievement-detail/AchievementDetail.tsx`, `AchievementDetail.style.tsx`
- Tester : `AchievementSection.utils.test.tsx`, `AchievementSection.test.tsx`, `achievement-card/AchievementCard.test.tsx`

**Interfaces** :

- Fournit : `getVisibleCount(total, columnCount, isCompact)`, prop `isCompact` de `AchievementCard` et
  `AchievementDetail`.

- [ ] **Étape 1** : `getVisibleCount` : quatre lignes en compact, deux sinon. Tests `it.each`.
- [ ] **Étape 2** : section : `isCompact = !useBreakpoint().md`, grille sur une colonne, squelette d'une ligne de texte.
- [ ] **Étape 3** : carte compacte : nom et libellé à gauche, niveau et score à droite (valeur seule au niveau
      maximal), barre dessous ; ellipse en CSS ; filigrane centré sur le bord droit ; pas de badge.
- [ ] **Étape 4** : fenêtre : `AchievementDetailModal`, marge intérieure à `--ant-padding` en compact
      (`.ant-modal-container`, le jeton antd étant interne).
- [ ] **Étape 5** : vérifier : tests de la section → vert, les trois preuves, puis le navigateur à 390 px et 1280 px.
- [ ] **Étape 6** : commit `feat(achievement): show compact achievement rows on mobile`.

## Corrections après vérification

Ajoutées à la vérification du 2026-12-13 ([4-verification.md](4-verification.md)), choix de l'utilisateur : le constat 4
de la revue (à corriger, trop large pour la phase Vérifier), puis les constats 5 et 6 et le reste du saut de mise en
page du squelette, qu'il préfère corriger plutôt que reporter en dette.

### Tâche 19 : Badge de rareté partagé hors de la section

Constat 4 de la revue : `AchievementSectionRarityBadge` est déclaré dans `AchievementSection.style.tsx` et importé par
`AchievementCard.style.tsx` et `AchievementDetail.style.tsx`. `docs/conventions/styling.md` interdit à un
sous-composant d'importer le `.style.tsx` de son parent : une primitive commune va dans `src/components/`.

**Fichiers** :

- Créer : `src/components/rarity-badge/RarityBadge.style.tsx` (nom de comportement, à confirmer à l'implémentation)
- Modifier : `achievement-section/AchievementSection.style.tsx` (retirer le badge),
  `achievement-card/AchievementCard.style.tsx`, `achievement-detail/AchievementDetail.style.tsx`,
  `docs/conventions/styling.md` (liste des primitives partagées de « Fichiers clés »)

**Interfaces** :

- Fournit : `RarityBadge` (prop `rarityColor: string | null`, filtrée par `shouldForwardProp`), même rendu qu'avant.

- [ ] **Étape 1** : déplacer le composant stylé tel quel, sans changer son rendu, et mettre à jour les deux imports.
- [ ] **Étape 2** : vérifier : `grep -rn "AchievementSection.style" src/modules/player/components/achievement-section/components`
      → aucun résultat ; tests de la section → vert, puis les trois preuves.
- [ ] **Étape 3** : commit `refactor(achievement): move the rarity badge to shared components`.

### Tâche 20 : Le test de la touche Espace protège le `preventDefault`

Constat 5 de la revue : le test vérifie seulement que `onOpen` est appelé ; sans `event.preventDefault()`, il reste vert
alors que la page défilerait à l'ouverture du détail.

**Fichiers** :

- Tester : `achievement-card/AchievementCard.test.tsx`

- [ ] **Étape 1** : ajouter `expect(fireEvent.keyDown(card, { key: ' ' })).toBe(false)` (`fireEvent` renvoie `false`
      quand l'action par défaut est annulée).
- [ ] **Étape 2** : vérifier que le test échoue si l'on retire le `preventDefault` de `AchievementCard.tsx`, puis le
      remettre ; tests de la section → vert, puis les trois preuves.
- [ ] **Étape 3** : commit `test(achievement): check that Space does not scroll the page`.

### Tâche 21 : Texte du niveau et couleur de barre calculés une fois

Constat 6 de la revue : « Niveau N / M » ou « Non obtenu », et le repli `rarityColor ?? 'var(--ant-color-text-tertiary)'`
de la barre, sont écrits dans `AchievementCard.tsx` et dans `AchievementDetail.tsx`.

**Fichiers** :

- Modifier : `achievement-section/AchievementSection.utils.tsx`, `achievement-card/AchievementCard.tsx`,
  `achievement-detail/AchievementDetail.tsx`
- Tester : `AchievementSection.utils.test.tsx`

**Interfaces** :

- Fournit : `levelText: string` et `barColor: string` dans `AchievementView`.

- [ ] **Étape 1** : calculer `levelText` (« Niveau 2 / 7 », « Non obtenu » au niveau 0) et `barColor` (couleur de
      rareté, gris neutre au niveau 0) dans `toAchievementViews` ; tests (niveau 0, niveau atteint, niveau maximal).
- [ ] **Étape 2** : la carte et le détail lisent ces deux champs, sans changer le rendu.
- [ ] **Étape 3** : vérifier : tests de la section → vert, puis les trois preuves.
- [ ] **Étape 4** : commit `refactor(achievement): compute the level text and bar colour once`.

### Tâche 22 : Squelette desktop sans saut de mise en page

Constaté en conditions réelles : le squelette desktop ne suit pas la carte (116 px). Le commit `792e615` (squelette de
trois lignes) ramène le saut au chargement de 56 à 8 px à 3 colonnes et de 92 à 36 px à 4 colonnes, sans l'annuler,
car le bouton « Voir plus » n'a pas de place réservée.

**Fichiers** :

- Modifier : `achievement-section/AchievementSection.tsx`, `AchievementSection.style.tsx`
- Tester : `AchievementSection.test.tsx` (si le squelette du bouton change l'état testé)

- [ ] **Étape 1** : carte de squelette à la hauteur d'une carte chargée, sans valeur en pixels écrite en dur (tokens
      antd ou structure de la carte).
- [ ] **Étape 2** : réserver la place du bouton « Voir plus » quand le catalogue dépasse les lignes visibles
      (`Skeleton.Button` centré, par exemple).
- [ ] **Étape 3** : vérifier dans le navigateur, en retardant la seule lecture des succès dans la page : hauteur de la
      section en chargement et chargée identique (à 2 px près) à 3 et à 4 colonnes, et lignes compactes inchangées à
      390 px ; puis tests de la section et les trois preuves.
- [ ] **Étape 4** : commit `fix(achievement): match the desktop skeleton to the loaded grid`.
