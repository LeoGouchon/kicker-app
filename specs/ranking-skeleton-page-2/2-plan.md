# Plan : chargement de la page Classement, skeleton et cascade

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md)
- **Exécution** : dans la conversation

**Objectif** : la page Classement se charge et change de saison sans sauter ni clignoter, et ses lignes arrivent en
cascade.

**Approche** : `useGetGlobalStats` garde l'ancien classement avec `keepPreviousData`, et `SeasonStats` retient la saison
réellement affichée. Un hook de délai commande les skeletons et l'atténuation. La cascade est en CSS (emotion) : une
classe par ligne, posée par `rowClassName` et retirée dès la fin de l'animation.

## Contraintes globales

- Délai d'affichage : 200 ms, sans durée minimale. L'espace est réservé pendant ce délai.
- Erreurs : `Result status="error"` et bouton « Réessayer » (`refetch`), seulement quand il n'y a **aucune** donnée à
  montrer (`isLoadingError`, pas `isError` : une actualisation en arrière-plan échouée garde le classement).
- Pas de `style={{}}`, de couleur en dur ni de `React.*` dans le code ajouté. Props de style filtrées par
  `shouldForwardProp`.
- Tests colocalisés, imports explicites depuis `vitest`, rendu par `renderWithProviders`. Les hooks de données sont
  simulés avec `vi.mock`, comme dans `SeasonStats.test.tsx` : importer le vrai `useStats.ts` exige un `.env`, absent en CI.
- On ne migre pas la page vers `src/pages/`. Les nouveaux fichiers vont dans `src/modules/mainStats/`.
- Preuves de chaque tâche : `npm run lint` → 0 erreur, `npm run build` → exit 0, `npm test` → 0 échec.

## Décisions du plan

- **Le tri revient à l'Elo à chaque changement de saison** (`key` sur le tableau des classés) ; la cascade va toujours
  du 1er au dernier. Aujourd'hui, le tri est déjà perdu quand la saison n'est pas en cache, mais gardé quand elle y est.
- **Le skeleton montre les titres et 12 lignes du tableau des classés, pas le tableau des non classés** ; leur nombre est
  inconnu et ce tableau est sous la ligne de flottaison.
- **Quitter une saison vide affiche le skeleton**, pas l'ancien message atténué ; « La saison sélectionnée n'existe
  pas… » serait faux pour la nouvelle saison.
- **La saison affichée est un état de `SeasonStats`**, ajusté pendant le rendu quand `isPlaceholderData` est faux ;
  mettre la saison dans la donnée en cache obligerait à modifier aussi l'accueil.
- **Les deux hooks vont dans `src/modules/mainStats/hooks/`** ; convention « local d'abord ». `useDelayedFlag` ne dépend
  pas de la page : il passera dans `src/hooks/` à son 2e usage.
- **Fin de cascade par minuteur (700 ms)**, soit 360 ms + 240 ms et 100 ms de marge ; retirer la classe évite que le tri,
  qui déplace les lignes dans le DOM, relance l'animation.
- **`virtual` reste en place** et part en dette ; la retirer n'est pas nécessaire au besoin.

## Points de vigilance

1. Tri pendant la cascade → elle s'arrête net, les lignes sont en place (vérifié en tâche 7).
2. Actualisation en arrière-plan échouée → le classement reste, sans message d'erreur (vérifié en tâche 4).
3. Saison A affichée, B en échec, puis « Réessayer » → A revient atténué **avec le titre de A** (vérifié en tâche 5).
4. Passage d'une saison vide à une autre → skeleton, pas le message de saison vide (vérifié en tâche 5).
5. A → B → A avant la fin de la cascade de B → A rejoue sa cascade (vérifié en tâche 7).

## Carte des fichiers

`M/` désigne `src/modules/mainStats/`.

| Fichier                                               | Action   | Responsabilité                                                  |
| ----------------------------------------------------- | -------- | --------------------------------------------------------------- |
| `M/hooks/useDelayedFlag.ts` + `.test.ts`              | créer    | Vrai quand une attente dépasse le délai                         |
| `M/hooks/useRowCascade.ts` + `.test.ts`               | créer    | Dit si la cascade du classement affiché est en cours            |
| `M/components/seasonChoice/SeasonChoice.skeleton.tsx` | créer    | Forme du sélecteur de saison                                    |
| `M/components/seasonChoice/SeasonChoice.test.tsx`     | créer    | États chargement et erreur du sélecteur                         |
| `M/components/seasonStats/SeasonStats.skeleton.tsx`   | créer    | Forme des titres et du tableau des classés                      |
| `src/hooks/useApiEndPoint/useStats.ts`                | modifier | Clé unique du classement général, `keepPreviousData`            |
| `M/components/seasonChoice/SeasonChoice.tsx`          | modifier | États chargement et erreur                                      |
| `M/components/seasonChoice/SeasonChoice.style.tsx`    | modifier | Style du skeleton                                               |
| `M/components/seasonStats/SeasonStats.tsx`            | modifier | États, saison affichée, atténuation, cascade, colonne, `rowKey` |
| `M/components/seasonStats/SeasonStats.style.tsx`      | modifier | Skeleton, atténuation, keyframes                                |
| `M/components/seasonStats/SeasonStats.utils.tsx`      | modifier | Délai et classe d'entrée d'une ligne                            |
| `M/components/seasonStats/SeasonStats.test.tsx`       | modifier | États, changement de saison, tri                                |
| `M/components/seasonStats/SeasonStats.utils.test.tsx` | modifier | Valeurs du rythme                                               |
| `docs/architecture/data-fetching.md`                  | modifier | `keepPreviousData` sur le classement                            |
| `docs/conventions/styling.md`                         | modifier | Règle sur les animations                                        |
| `docs/tech-debt.md`                                   | modifier | Deux lignes corrigées, `virtual` inerte ajouté                  |

---

### Tâche 1 : une seule clé de cache pour le classement général

**Fichiers** : modifier `src/hooks/useApiEndPoint/useStats.ts`.

**Interfaces** :

- Fournit : `statsKeys.global(params)`, qui donne la même clé pour `{}`, `{ year: 0, quarter: 0 }` et
  `{ year: undefined, quarter: undefined }`.

- [ ] **Étape 1** : dans `statsKeys.global`, le dernier élément de la clé vaut `{ year, quarter }` si les deux sont
      renseignés et non nuls, sinon `{}`. C'est la condition qui choisit déjà l'endpoint dans la `queryFn`.
- [ ] **Étape 2** : vérifier par les trois preuves. Pas de test : les hooks de données n'en ont pas
      (`docs/conventions/testing.md`) ; le passage accueil → classement se vérifie au navigateur en phase 4.
- [ ] **Étape 3** : commit `fix(ranking): share the overall ranking cache with the dashboard`.

### Tâche 2 : le délai de 200 ms

**Fichiers** : créer `M/hooks/useDelayedFlag.ts` et `M/hooks/useDelayedFlag.test.ts`.

**Interfaces** :

- Fournit : `LOADING_DELAY_MS = 200` et `useDelayedFlag(isActive: boolean, delayMs = LOADING_DELAY_MS): boolean`.

- [ ] **Étape 1** : le hook renvoie `true` quand `isActive` est vrai depuis `delayMs`, et `false` dès le rendu où
      `isActive` devient faux. Une nouvelle activation repart de zéro. Le minuteur est nettoyé au démontage.
- [ ] **Étape 2** : tests avec `renderHook` et `vi.useFakeTimers()` :
    - `stays false before the delay` : `false` à 199 ms ;
    - `turns true once the delay has elapsed` : `true` à 200 ms ;
    - `never turns true when the wait ends in time` : inactif à 150 ms, toujours `false` à 1000 ms ;
    - `restarts from zero on a new wait` : actif 200 ms, inactif, actif → `false` à 199 ms.
- [ ] **Étape 3** : vérifier par les trois preuves, puis commit `feat(ranking): add a delayed loading flag`.

### Tâche 3 : chargement et erreur du sélecteur de saison

**Fichiers** : créer `SeasonChoice.skeleton.tsx` et `SeasonChoice.test.tsx` ; modifier `SeasonChoice.tsx` et
`SeasonChoice.style.tsx` (dans `M/components/seasonChoice/`).

**Interfaces** :

- Utilise : `useDelayedFlag` (tâche 2).
- Fournit : `SeasonChoiceSkeleton = ({ isVisible }: SeasonChoiceSkeletonProps)`.

- [ ] **Étape 1** : `SeasonChoiceSkeletonWrapper` dans `SeasonChoice.style.tsx` : base `FlexFullWidth`,
      `visibility: hidden` quand `isVisible` est faux. Il garde donc sa place.
- [ ] **Étape 2** : `SeasonChoiceSkeleton` : `role="status"`, `aria-label="Chargement des saisons"`, deux
      `Skeleton.Button active` à la place des cartes et un `Skeleton.Input active` à la place de la liste, avec les mêmes
      `gap`, `wrap` et séparateur que le contenu réel. Sous `md`, les deux boutons sont en `block`.
- [ ] **Étape 3** : dans `SeasonChoice.tsx`, lire `data`, `isLoadingError` et `refetch`. Dans l'ordre : erreur
      (`Result`, titre « Impossible de charger les saisons. », « Réessayer »), pas de donnée (skeleton), contenu. Les
      `!` et `?.` devenus inutiles sur `seasonsData` disparaissent.
- [ ] **Étape 4** : tests, `useGetSeasonsStats` simulé :
    - `reserves the space, then shows the skeleton after 200 ms` : `queryByRole('status')` absent à 199 ms, présent à
      200 ms ;
    - `offers to retry when the seasons cannot be loaded` : message affiché, un clic sur « Réessayer » appelle `refetch`
      une fois.
- [ ] **Étape 5** : vérifier par les trois preuves, puis commit
      `fix(ranking): handle loading and error states of the season picker`.

### Tâche 4 : premier chargement et erreur du classement

**Fichiers** : créer `SeasonStats.skeleton.tsx` ; modifier `SeasonStats.tsx`, `SeasonStats.style.tsx` et
`SeasonStats.test.tsx` (dans `M/components/seasonStats/`).

**Interfaces** :

- Utilise : `useDelayedFlag` (tâche 2).
- Fournit : `SeasonStatsSkeleton = ({ isVisible }: SeasonStatsSkeletonProps)`.

- [ ] **Étape 1** : `SeasonStatsSkeleton` : `role="status"`, `aria-label="Chargement du classement"`, invisible mais
      présent quand `isVisible` est faux. Une barre dans un `Typography.Title level={2}`, une dans un `level={4}` (mêmes
      marges que les vrais titres), une ligne d'en-tête, puis 12 lignes `SeasonStatsSkeletonRow` séparées par
      `--ant-color-border-secondary`.
- [ ] **Étape 2** : hauteur de `SeasonStatsSkeletonRow` : mesurer dans le navigateur une ligne du vrai tableau et
      reprendre cette valeur dans une constante nommée. Écart toléré : 1 px par ligne.
- [ ] **Étape 3** : dans `SeasonStats.tsx`, dans l'ordre : erreur (`isLoadingError` ; « Impossible de charger le
      classement. », « Réessayer »), pas de donnée (skeleton), saison vide, contenu. Retirer `loading={isLoading}` des
      deux tableaux. Corriger le message : « La saison sélectionnée n'existe pas ou n'a pas encore de statistiques. »
- [ ] **Étape 4** : tests :
    - `reserves the space, then shows the skeleton after 200 ms` : comme en tâche 3 ;
    - `offers to retry when the ranking cannot be loaded` : message, clic → `refetch` appelé une fois ;
    - `keeps the ranking when a background refresh fails` : `isError: true`, `isLoadingError: false` et données → le
      joueur est affiché, « Réessayer » absent ;
    - `tells when the season has no statistics` : `[]` → message corrigé.
- [ ] **Étape 5** : vérifier par les trois preuves, puis commit
      `fix(ranking): give the ranking a page-shaped skeleton and an error state`.

### Tâche 5 : changement de saison sans disparition

**Fichiers** : modifier `useStats.ts`, `SeasonStats.tsx`, `SeasonStats.style.tsx`, `SeasonStats.test.tsx` et
`docs/architecture/data-fetching.md`.

**Interfaces** :

- Utilise : `useDelayedFlag`, `SeasonStatsSkeleton`.
- Fournit : dans `SeasonStats`, `displayedSeason: { year: number; quarter: number }`, dont dépend tout le rendu.

- [ ] **Étape 1** : `placeholderData: keepPreviousData` dans `useGetGlobalStats`. L'ajouter à la phrase de
      `data-fetching.md` qui le cite pour les matchs.
- [ ] **Étape 2** : `displayedSeason` : `useState` initialisé avec les props, mis à jour **pendant le rendu** (pas dans un
      effet) quand `data` est définie, `isPlaceholderData` est faux et la saison diffère. Les titres, les libellés,
      `isAllTime`, `isCurrentSeason` et les colonnes masquées en dépendent, et non plus des props.
- [ ] **Étape 3** : `SeasonStatsWrapper` (base `FlexFullWidth`, prop filtrée `isDimmed`) : `opacity: 0.5` quand
      `isDimmed`. Il reçoit `aria-busy={isPlaceholderData}`.
- [ ] **Étape 4** : un seul `useDelayedFlag`, actif en l'absence de donnée (hors erreur) ou quand `isPlaceholderData` est
      vrai. Il commande le skeleton ou l'atténuation. Une donnée provisoire vide compte comme une absence de donnée.
- [ ] **Étape 5** : tests, avec un composant d'essai local dont un bouton change la saison, et
      `useGetGlobalStats` simulé selon ses paramètres :
    - `keeps the previous ranking, title and columns while the next season loads` : de « Toutes les saisons cumulées » à
      2025 T1 en attente → ancien titre, ancien joueur et colonne « Diff 7j » présents ; à l'arrivée des données,
      « Année 2025 - Trimestre 1 » et colonne absente ;
    - `dims the previous ranking only after 200 ms` : opacité 0.5 absente à 199 ms, présente à 200 ms ;
    - `replaces the previous ranking with the error of the new season` : ancien joueur absent, « Réessayer » présent ;
    - `keeps the previous title when retrying a failed season` : après l'échec, retour de l'ancienne donnée en
      `isPlaceholderData` → titre de l'ancienne saison ;
    - `shows the skeleton when leaving an empty season` : message de saison vide absent, `status` présent à 200 ms.
- [ ] **Étape 6** : vérifier par les trois preuves, puis commit
      `fix(ranking): keep the previous ranking while a season loads`.

### Tâche 6 : clé des lignes et colonne d'évolution

**Fichiers** : modifier `SeasonStats.tsx`, `SeasonStats.style.tsx`, `SeasonStats.test.tsx` et `docs/tech-debt.md`.

- [ ] **Étape 1** : test `gives every ranked row a stable key`, placé **en premier** dans le `describe` (React ne signale
      l'avertissement qu'une fois) : deux joueurs classés, `console.error` espionné, aucun appel ne contient
      `unique "key"`. Il échoue avant l'étape 2.
- [ ] **Étape 2** : `rowKey={(record) => record.playerId}` sur le tableau des classés.
- [ ] **Étape 3** : colonne `rankLastWeek` à `width: 72`, et `white-space: nowrap` sur `SeasonStatsNewText`. La puce
      « = 0 » l'a déjà.
- [ ] **Étape 4** : `docs/tech-debt.md` : retirer les deux lignes corrigées (colonne trop étroite, `rowKey`). Ajouter en
      P3 : `virtual` sans effet dans `SeasonStats.tsx`, faute de `scroll.y` ; action : la retirer, ou virtualiser
      vraiment en revoyant la cascade.
- [ ] **Étape 5** : vérifier par les trois preuves, puis commit
      `fix(ranking): key the ranked rows and widen the rank evolution column`.

### Tâche 7 : la cascade

**Fichiers** : créer `M/hooks/useRowCascade.ts` et son test ; modifier `SeasonStats.utils.tsx`,
`SeasonStats.utils.test.tsx`, `SeasonStats.style.tsx`, `SeasonStats.tsx`, `SeasonStats.test.tsx` et
`docs/conventions/styling.md`.

**Interfaces** :

- Utilise : `displayedSeason` (tâche 5), `rowKey` (tâche 6).
- Fournit, dans `SeasonStats.utils.tsx` : `ROW_ENTRANCE_COUNT = 10`, `ROW_ENTRANCE_DURATION_MS = 240`,
  `getRowEntranceDelay(index: number): number` et `getRowEntranceClassName(index: number): string`.
- Fournit : `useRowCascade(rankingKey: string | null): { isCascading: boolean; stopCascade: () => void }`.

- [ ] **Étape 1** : `getRowEntranceDelay` : somme des écarts `min(20 + 5 × i, 60)` pour `i` de 0 à `index - 1`, avec
      `index` plafonné à 9. `getRowEntranceClassName` : `season-stats-row-entrance-<index plafonné à 9>`.
- [ ] **Étape 2** : tests : `it.each` sur les dix délais du brief (0, 20, 45, 75, 110, 150, 195, 245, 300, 360), 360 pour
      les index 10 et 50, et la même classe pour les index 9 et 50.
- [ ] **Étape 3** : `useRowCascade` : `isCascading` est vrai dès le premier rendu où `rankingKey` change et n'est pas
      `null`, puis faux après 700 ms ou après `stopCascade()`. La même clé ne relance rien. Le nettoyage de l'effet
      oublie la clé terminée, pour qu'un aller-retour rapide rejoue la cascade.
- [ ] **Étape 4** : tests du hook, minuteurs simulés : `cascades until the last row has settled` (vrai à 699 ms, faux à
      700 ms), `does not cascade without a ranking` (`null`), `stops on demand`,
      `cascades again when coming back to a ranking` (A terminée → B pendant 100 ms → A : vrai).
- [ ] **Étape 5** : `SeasonStatsCascade` dans `SeasonStats.style.tsx`, conteneur du tableau des classés : `keyframes` de
      `@emotion/react`, de `opacity: 0; transform: translateX(-24px)` à l'état normal ; 240 ms, `ease-out`,
      `backwards`. Une règle par classe d'entrée, avec son délai, le tout dans
      `@media (prefers-reduced-motion: no-preference)`.
- [ ] **Étape 6** : dans `SeasonStats.tsx`, `rankingKey` vaut `<année>-<trimestre>` de `displayedSeason` quand un
      classement non vide est affiché, sinon `null`. Sur le tableau des classés : `key={rankingKey}`, `rowClassName`
      (classe d'entrée si `isCascading`, sinon chaîne vide) et `onChange={stopCascade}`. Rien sur les non classés.
- [ ] **Étape 7** : tests de composant : `cascades the ranked rows only` (classe d'entrée sur la ligne classée, pas sur la
      non classée) et `does not animate the rows after a sort` (clic sur « Ratio » → aucune classe d'entrée). Viser les
      lignes par `getByRole('row', …)`.
- [ ] **Étape 8** : section « Animations » dans `styling.md` : CSS via `keyframes` d'emotion, sans librairie ; seulement
      `opacity` et `transform` ; toujours sous `prefers-reduced-motion: no-preference` ; ne retarde jamais l'accès à la
      donnée. Exemple : `SeasonStatsCascade`.
- [ ] **Étape 9** : vérifier par les trois preuves, puis au navigateur (`make install` si `.env` manque, puis `make dev`) :
      cascade à l'arrivée et au changement de saison, rien au tri ni au défilement, pas de barre de défilement
      horizontale qui apparaît pendant l'animation.
- [ ] **Étape 10** : commit `feat(ranking): make the ranked rows enter in cascade`.

---

## Corrections après vérification

Décidées par l'utilisateur le 2026-12-22, à partir de [4-verification.md](4-verification.md). `M/` désigne toujours
`src/modules/mainStats/`.

### Tâche 8 : aucun saut au chargement, à toutes les largeurs

**Fichiers** : modifier `SeasonChoice.skeleton.tsx`, `SeasonChoice.style.tsx` et `SeasonChoice.tsx` (dans
`M/components/seasonChoice/`), `SeasonStats.style.tsx` (dans `M/components/seasonStats/`).

**Constat** : le classement descend de 40 px entre 768 et 1000 px (le vrai sélecteur passe sur deux lignes, pas son
skeleton), remonte de 17,6 px à 1600 et 1920 px (en-tête réel de 37 px, 55 px réservés) et bouge de 6 px sur une saison
passée (liste de 38 px au lieu de 32).

- [ ] **Étape 1** : à partir de `md`, donner aux trois barres du skeleton la largeur du contenu réel, dans des constantes
      nommées de `SeasonChoice.style.tsx`. Valeurs de départ relevées sur capture à 1280 px : 321 px, 328 px et environ
      200 px ; les remesurer. Sous `md`, rien ne change.
- [ ] **Étape 2** : la liste des saisons garde 32 px de haut, qu'une saison soit choisie ou non.
- [ ] **Étape 3** : l'en-tête du tableau des classés a une hauteur minimale de `RANKED_HEADER_HEIGHT` (55 px), dans
      `SeasonStatsCascade`. Il ne dépend plus du retour à la ligne de « Dernier matches ». Ne pas empêcher ce retour : sur
      mobile, les titres de colonnes seraient coupés.
- [ ] **Étape 4** : vérifier par les trois preuves, puis au navigateur avec des réponses retardées : 390, 768, 850, 1000,
      1100, 1280, 1600 et 1920 px, menu replié et déplié, sur `/ranking`, la saison en cours et une saison passée. Écart
      toléré entre skeleton et contenu : 1 px pour les titres et la première ligne.
- [ ] **Étape 5** : commit `fix(ranking): keep the page still at every width while it loads`.

### Tâche 9 : l'ancien classement ne revient pas après un échec

**Fichiers** : modifier `SeasonStats.tsx` et `SeasonStats.test.tsx` (dans `M/components/seasonStats/`).

**Constat** : la saison B a échoué ; un retour sur l'onglet relance la requête et l'ancien classement A remplace l'erreur
pendant environ 7 s, avec sa cascade.

**Remplace** le point de vigilance 3 et la décision du journal sur la cascade rejouée après « Réessayer » : pendant une
nouvelle tentative, on affiche le skeleton de la saison choisie, pas l'ancien classement.

- [ ] **Étape 1** : remplacer le test `keeps the previous title when retrying a failed season` par
      `shows the skeleton when retrying a failed season` : après l'échec, ancienne donnée en `isPlaceholderData` avec
      `errorUpdateCount: 1` → ancien joueur absent, `status` présent à 200 ms ; puis données de B → titre et joueur de B.
      Il échoue avant l'étape 2.
- [ ] **Étape 2** : lire `errorUpdateCount` dans `SeasonStats.tsx` ; une donnée provisoire compte comme une absence de
      donnée si elle est vide **ou** si `errorUpdateCount > 0`. Le reste du rendu en découle (`hasRanking`, `rankingKey`).
- [ ] **Étape 3** : vérifier par les trois preuves, puis au navigateur : B en échec, retour sur l'onglet et
      « Réessayer » → skeleton, jamais A. Une actualisation en arrière-plan échouée garde toujours le classement affiché.
- [ ] **Étape 4** : commit `fix(ranking): keep the previous ranking hidden after a failed season`.

### Tâche 10 : protections inutiles du sélecteur

**Fichiers** : modifier `M/components/seasonChoice/SeasonChoice.tsx`.

- [ ] **Étape 1** : retirer `?? []` après le `.map()` et les `?.` sur `previousSeasonOptions`, toujours défini. Aucun
      changement de comportement.
- [ ] **Étape 2** : vérifier par les trois preuves, puis commit
      `refactor(ranking): drop needless guards in the season picker`.

---

## Corrections après la deuxième vérification

Décidées par l'utilisateur le 2026-12-22, à partir de [4-verification.md](4-verification.md). `M/` désigne toujours
`src/modules/mainStats/`.

### Tâche 11 : l'ancien classement ne revient que s'il était à l'écran

**Fichiers** : modifier `SeasonStats.tsx` et `SeasonStats.test.tsx` (dans `M/components/seasonStats/`).

**Constat** : `errorUpdateCount` compte les échecs de la saison demandée, pas ce qui est affiché. A affichée, B échoue, clic
sur C : A remplace l'erreur et rejoue sa cascade. B a échoué, retour sur A, nouveau clic sur B : A disparaît alors qu'elle
était à l'écran.

**Remplace** le critère `errorUpdateCount > 0` de la tâche 9. Règle : l'ancien classement reste s'il est à l'écran au moment
du changement ; après une erreur, on affiche le skeleton de la saison choisie.

- [ ] **Étape 1** : deux tests, qui échouent avant l'étape 2. `createStatsStore` et un composant d'essai à trois saisons
      suffisent :
    - `shows the skeleton when choosing another season after a failure` : A affichée, B en échec, puis C avec la donnée de A en
      `isPlaceholderData` et `errorUpdateCount: 0` → joueur de A absent, `status` présent à 200 ms ; puis données de C →
      titre et joueur de C ;
    - `keeps the ranking on screen when choosing a season that failed before` : A de nouveau affichée, puis B avec la donnée
      de A en `isPlaceholderData` et `errorUpdateCount: 1` → titre et joueur de A présents.
- [ ] **Étape 2** : `displayedSeason` peut valoir `null` : aucun classement à l'écran. Il passe à `null` **pendant le rendu**
      quand `isLoadingError` est vrai, et reprend la saison choisie à l'arrivée de sa donnée. L'ancien classement est masqué
      si la donnée provisoire est vide **ou** si `displayedSeason` est `null`. `errorUpdateCount` n'est plus lu.
- [ ] **Étape 3** : les tests des tâches 5 et 9 passent toujours, dont `shows the skeleton when retrying a failed season`.
- [ ] **Étape 4** : vérifier par les trois preuves, puis au navigateur, avec B en échec : clic sur C, retour sur A puis clic
      sur B, « Réessayer », retour sur l'onglet.
- [ ] **Étape 5** : commit `fix(ranking): bring back the previous ranking only when it was on screen`.

### Tâche 12 : pas de media query en pixels dans le sélecteur

**Fichiers** : modifier `SeasonChoice.style.tsx`, `SeasonChoice.skeleton.tsx` et `SeasonChoice.tsx` (dans
`M/components/seasonChoice/`).

**Constat** : quatre `@media (min-width: 768px)`, interdites par `docs/conventions/styling.md` (section Responsive).

- [ ] **Étape 1** : les composants stylés reçoivent `isMobile`, déjà calculé par `SeasonChoice` et `SeasonChoiceSkeleton`, en
      prop filtrée par `shouldForwardProp`. Les largeurs fixes ne s'appliquent que si `isMobile` est faux.
- [ ] **Étape 2** : fusionner les deux boutons du skeleton, identiques à la largeur près, en un seul composant avec une prop
      de largeur filtrée. Les constantes de largeur restent nommées.
- [ ] **Étape 3** : vérifier par les trois preuves, puis au navigateur : écart de 1 px au plus entre skeleton et contenu à
      390, 767, 768, 1000 et 1280 px. Aucun nouvel avertissement React sur un attribut transmis au DOM.
- [ ] **Étape 4** : commit `refactor(ranking): size the season picker without pixel media queries`.

### Tâche 13 : saison passée lisible en thème clair

**Fichiers** : modifier `SeasonChoice.tsx` et `SeasonChoice.style.tsx` (dans `M/components/seasonChoice/`).

**Constat** : la saison passée choisie a un fond `--ant-color-primary-bg`, gris foncé en thème clair (`#626964`), sous un
texte `#10291b` : contraste d'environ 2,7:1. Le défaut existait avant cette branche.

- [ ] **Étape 1** : donner à la liste, quand une saison y est choisie, l'aspect des cartes de saison choisies
      (`SeasonCard.tsx` : contour `--ant-color-primary`, sans fond plein), dans `SeasonChoicePreviousSelect`, par une prop
      filtrée `isSelected`. Les styles `backgroundColor` et `borderRadius` de `styles.root` disparaissent. Hauteur et largeur
      ne changent pas.
- [ ] **Étape 2** : vérifier par les trois preuves, puis au navigateur, thèmes clair et sombre, 390 et 1280 px : contraste du
      texte d'au moins 4,5:1, 32 px de haut, aucun saut quand on choisit une saison passée.
- [ ] **Étape 3** : commit `fix(ranking): make the chosen past season readable in light mode`.
