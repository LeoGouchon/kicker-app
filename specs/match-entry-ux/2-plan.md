# Plan : ergonomie de l'enregistrement d'un match

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md)
- **Exécution** : un sous-agent par tâche (9 tâches, l'une après l'autre)

**Objectif** : une seule page `/new-match`, ouverte à tous, pour enregistrer vite un match d'une main, avec panneau de
joueurs, scores dans la carte de chaque équipe, bandeau de retour et avertissement de doublon.

**Approche** : la page reste dans `src/modules/newMatch/` et garde un `Form` antd, dont les champs sont des contrôles
maison (`PlayerSlot`, `ScorePicker`). Les règles sortent en fonctions pures testées. On réutilise `useGetMatches`,
`useCreateMatch`, `useCreatePublicMatch`, `formatTimeSince`, `useUser` et `login`. `MatchForm` et la page publique
disparaissent à la fin.

## Contraintes globales

- Équipes : « Équipe A » et « Équipe B ». L'écran dit « 1 contre 1 » et « 2 contre 2 », jamais « mode », « format » ni
  « match invité ».
- Identifiants et commentaires en anglais, textes d'interface en français. Dossiers des nouveaux composants en kebab-case.
- Aucun `style={{}}`, aucune couleur en dur, aucun `React.*`, icônes FontAwesome seulement, feedback par `App.useApp()` ou
  `Alert`.
- Boutons de score : 48 × 48 px, espacés de 8 px. Toute autre cible tactile : 44 px au moins. Champs texte en
  `size="large"` (16 px).
- Le code d'accès n'entre ni dans une URL, ni dans un message, ni dans la console, ni dans un stockage.
- Aucun défilement animé de la page ni des rangées (`behavior: 'smooth'` interdit).
- Chaque logique pure a son test colocalisé. Tests de composant avec `renderWithProviders`, `vi.mock` de
  `src/utils/api.ts` et de `src/auth/client.ts`, et `UserContext.Provider` pour la connexion (modèle :
  `src/components/header/Header.test.tsx`). Horloge figée quand l'heure compte.
- « Preuves » dans les tâches = `npm run lint` (0 erreur), `npm run build` (exit 0), `npm test` (0 échec).

## Décisions du plan

- **Une seule PR**, au-delà du repère de 400 lignes ; accepté par l'utilisateur, un commit par tâche.
- **`overflow-x: clip` dans `AppContent`, et en-tête mobile sans `sticky`** ; `hidden` empêche tout élément de coller
  (mesuré dans Edge). Seule modification hors de la page de saisie qui touche tous les écrans. Accepté par l'utilisateur.
- **Croix en `faCircleXmark`** ; convention sur les icônes. Accepté par l'utilisateur.
- **`Form` antd conservé, sans reducer** ; la convention le demande, et il relie déjà les erreurs aux champs.
- **Score invalide signalé dès que les deux scores sont choisis**, sur les deux rangées, sans attendre l'envoi ;
  l'erreur part dès que la paire devient valide.
- **Requêtes de l'envoi en `networkMode: 'always'`** ; sinon TanStack Query met l'envoi en pause hors ligne et le rejoue
  seul au retour du réseau, ce que le brief interdit.
- **Vérification des doublons limitée à 5 s, sans nouvel essai** ; au-delà, elle compte comme un échec et le match part.
- **Fenêtre de doublon sans lien vers les joueurs** (donc sans `MatchLine`) ; `App.useApp()` rend la fenêtre hors du
  routeur, un `Link` y planterait.
- **Texte défilant en boucle dans le bandeau de succès, sous `md`** ; demande de l'utilisateur. Écart accepté à `styling.md`
  (animations courtes), compensé par la pause au toucher et l'arrêt si les animations sont réduites.
- **Bandeau d'erreur gardé jusqu'au nouvel envoi ou à la croix** ; seul celui de succès part à la nouvelle saisie.
- **Score choisi en jaune** (tokens `Radio` du thème) avec une coche ; même couleur que le `Segmented`, et lisible sans la
  couleur. La page est la seule à utiliser `Radio`.
- **`useCreatePlayer` invalide la liste des joueurs** au lieu de modifier le cache à la main, et `useGetPlayers` et
  `useDeletePlayer` sont supprimés ; plus aucun appelant.

## Points de vigilance

1. Appareil hors ligne au moment d'enregistrer → message « Pas de réponse », et rien n'est renvoyé au retour du réseau
   (vérifié en tâche 7).
2. Match similaire trouvé → la fenêtre s'ouvre sans erreur de routeur (vérifié en tâche 7, puis dans le navigateur).
3. Vérification des doublons qui ne répond pas → le match part après 5 s, pas de chargement infini (vérifié en tâche 7).
4. Pages à tableau large (Classement, Duo, Mathématiques) après le passage à `clip` → pas de défilement horizontal de la
   page (vérifié en tâche 3).
5. Code saisi, puis connexion depuis un autre onglet → le champ disparaît et le match part sans code (vérifié en tâche 8).

## Carte des fichiers

`NM` = `src/modules/newMatch`. « + test » = fichier de test colocalisé.

| Fichier                                                                            | Action    | Responsabilité                                                       |
| ---------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------- |
| `src/types/Match.type.ts`                                                          | modifier  | `CreateMatchPayload`, type unique                                    |
| `NM/NewMatch.type.ts`                                                              | créer     | Types partagés de la page                                            |
| `NM/NewMatch.utils.tsx` + test                                                     | créer     | Score, composition, match à envoyer, match similaire, noms           |
| `src/utils/normalizeText.ts` + test                                                | créer     | Texte sans casse ni accents (page Duo et saisie)                     |
| `src/utils/mergePlayerPages.ts` + test                                             | créer     | Réunion des pages de joueurs, sans doublon                           |
| `src/hooks/useApiEndPoint/usePlayer.ts`                                            | modifier  | `playerKeys`, `useGetAllPlayers`                                     |
| `src/hooks/useApiEndPoint/useMatch.ts`                                             | modifier  | `useFetchLatestMatches`, mutations sans console et sans pause réseau |
| `src/modules/duo/.../filters/Filters.tsx`                                          | modifier  | Utilise `normalizeText`                                              |
| `src/AppContent.tsx`, `src/App.style.tsx`                                          | modifier  | `AppContentMainLayout` en `overflow-x: clip`                         |
| `src/components/header/Header.style.tsx`                                           | modifier  | En-tête mobile sans `sticky`                                         |
| `src/utils/theme.ts` + test                                                        | modifier  | Tokens `Radio` du score choisi                                       |
| `NM/components/score-picker/ScorePicker.tsx` + `.style.tsx` + test                 | créer     | Rangée de 0 à 10                                                     |
| `NM/components/player-slot/PlayerSlot.tsx` + `.style.tsx` + test                   | créer     | Case d'un joueur et sa croix                                         |
| `NM/components/team-card/TeamCard.tsx` + `.style.tsx`                              | créer     | Carte d'une équipe : joueurs, score, règles de validation            |
| `NM/components/player-panel/PlayerPanel.tsx` + `.style.tsx` + test                 | créer     | Panneau de joueurs et ses états                                      |
| `NM/components/player-panel/PlayerPanel.utils.tsx` + test                          | créer     | Derniers à avoir joué, tri, recherche                                |
| `NM/components/save-feedback/SaveFeedback.tsx` + `.style.tsx` + test               | créer     | Bandeau de succès ou d'erreur                                        |
| `NM/components/save-feedback/SaveFeedback.utils.tsx` + test                        | créer     | Cause et texte d'un échec                                            |
| `NM/hooks/useSubmitMatch.tsx` + test                                               | créer     | Doublon, confirmation, envoi unique                                  |
| `NM/NewMatch.tsx`, `NM/NewMatch.style.tsx` + test                                  | modifier  | Assemblage de la page                                                |
| `src/routes/index.tsx`, `src/hooks/useMenuItems.tsx`, `Dashboard.tsx`, `Sider.tsx` | modifier  | Une seule adresse, redirection                                       |
| `src/routes/index.test.tsx`                                                        | créer     | Redirection et accès sans connexion                                  |
| `NM/components/matchForm/`, `src/modules/publicNewMatch/`                          | supprimer | Remplacés                                                            |
| `docs/conventions/*`, `docs/architecture/*`, `docs/tech-debt.md`                   | modifier  | Convention `Alert`, chemins, dettes soldées                          |

---

### Tâche 1 : règles du match

**Fichiers** :

- Créer : `NM/NewMatch.type.ts`, `NM/NewMatch.utils.tsx`, `NM/NewMatch.utils.test.tsx`, `src/utils/normalizeText.ts`,
  `src/utils/normalizeText.test.ts`
- Modifier : `src/types/Match.type.ts`, `src/hooks/useApiEndPoint/useMatch.ts`, `Filters.tsx` (page Duo)

**Interfaces** :

- Fournit, dans `Match.type.ts` : `CreateMatchPayload` (déplacé de `useMatch.ts`, champs inchangés).
- Fournit, dans `NewMatch.type.ts` : `TeamSide = 'A' | 'B'` ; `TeamSize = 1 | 2` ;
  `PlayerSlotName = 'playerA1' | 'playerA2' | 'playerB1' | 'playerB2'` ;
  `PlacedPlayers = Partial<Record<PlayerSlotName, string>>` (identifiants) ;
  `MatchFormValues = PlacedPlayers & { teamSize: TeamSize; scoreA?: number; scoreB?: number; code?: string }`.
- Fournit, dans `NewMatch.utils.tsx` : `SCORES` (0 à 10), `WINNING_SCORE = 10`, `LATEST_MATCHES_COUNT = 5`,
  `SIMILAR_MATCH_WINDOW_MS` (1 h) et les fonctions des étapes ci-dessous.
- Fournit : `normalizeText(value: string): string`.

- [ ] **Étape 1** : `normalizeText` (NFD, sans diacritiques, minuscules). `Filters.tsx` l'utilise à la place de
      `normalizeSearchValue`, supprimé. Test : « Léo », « LÉO », « leo » → `leo`.
- [ ] **Étape 2** : `getScoreError(score: number | undefined, otherScore: number | undefined): string | undefined`.
      Score absent → `Veuillez choisir un score` ; autre score absent → `undefined` (l'autre rangée porte l'erreur) ;
      10 et 10 → `Une seule équipe peut avoir 10` ; aucun 10 → `Un des deux scores doit être égal à 10`.
- [ ] **Étape 3** : `getPlayerSlots(teamSize: TeamSize): PlayerSlotName[]`, ordre A1, A2, B1, B2 (A1, B1 à un joueur) ;
      `getSlotTeam(slot: PlayerSlotName): TeamSide` ;
      `getNextEmptySlot(players: PlacedPlayers, teamSize: TeamSize, current: PlayerSlotName): PlayerSlotName | undefined` :
      la première case vide après `current`, en revenant au début, sinon `undefined`.
- [ ] **Étape 4** : `toCreateMatchPayload(values: MatchFormValues): CreateMatchPayload | undefined` : `undefined` si une case
      est vide, un joueur en double ou le score invalide. En 1 contre 1, `player2AId` et `player2BId` sont absents, même
      si `values` contient des seconds joueurs.
- [ ] **Étape 5** : `findSimilarMatch(payload: CreateMatchPayload, matches: Match[], now: Date): Match | undefined` :
      mêmes joueurs dans chaque équipe et même score, sans tenir compte des côtés ni de l'ordre, créé il y a strictement
      moins d'une heure. Une date légèrement future (horloges décalées) compte comme récente.
- [ ] **Étape 6** : `getPlayerLabels(players: Player[]): Map<string, string>` : « Prénom N » (`capitalize`), nom complet pour
      tous ceux qui partagent le même « Prénom N » (comparé avec `normalizeText`), prénom seul sans nom.
      `formatMatchSummary(match: Match, labels: Map<string, string>): string` : `Léa M / Max D 10-7 Tom B / Ana R` ;
      un joueur absent de `labels` prend « Prénom N ».
- [ ] **Étape 7** : tests.
    - `getScoreError` : `it.each` sur les 9 lignes du tableau du brief ; une paire est acceptée si les deux appels, dans
      les deux sens, renvoient `undefined`.
    - `getNextEmptySlot` : A1 → A2 ; B2 rempli en dernier alors que A2 est vide → A2 ; complet → `undefined` ; 1 contre 1,
      A1 → B1.
    - `toCreateMatchPayload` : 2 contre 2 complet ; 1 contre 1 avec seconds joueurs résiduels ; 10 - 0 garde le 0 ;
      incomplet → `undefined`.
    - `findSimilarMatch`, horloge à `2026-12-23T12:00:00Z` : Léa et Max 10 - 7 Tom et Ana contre Ana et Tom 7 - 10 Max et
      Léa → trouvé ; score 10 - 6, un autre joueur, partenaires échangés entre équipes, créé à `11:00:00Z` → non trouvé ;
      créé à `11:00:01Z` → trouvé ; 1 contre 1 avec `player2A` à `null` → trouvé.
    - `getPlayerLabels` : Léa Martin et Léa Morel → noms complets ; Tom Bernard → `Tom B`.
- [ ] **Étape 8** : preuves, puis commit `feat(new-match): add match entry rules`.

### Tâche 2 : tous les joueurs

**Fichiers** :

- Créer : `src/utils/mergePlayerPages.ts` + test, `NM/components/player-panel/PlayerPanel.utils.tsx` + test
- Modifier : `src/hooks/useApiEndPoint/usePlayer.ts`

**Interfaces** :

- Utilise : `normalizeText`, `getPlayerLabels` (tâche 1).
- Fournit : `mergePlayerPages(pages: Pagination<Player>[]): Player[]` ;
  `playerKeys = { all: ['players'], fullList: () => [...playerKeys.all, 'full-list'] }` ;
  `useGetAllPlayers()`, dont `data` est un `Player[]` ;
  `PlayerChoice = { id: string; label: string; searchText: string }` ;
  `buildPlayerChoices(players: Player[], latestMatches: Match[]): { latest: PlayerChoice[]; others: PlayerChoice[] }` ;
  `filterPlayerChoices(choices: PlayerChoice[], search: string): PlayerChoice[]`.

- [ ] **Étape 1** : `mergePlayerPages` : réunit dans l'ordre et garde la première occurrence de chaque `id`.
- [ ] **Étape 2** : `useGetAllPlayers` : page 0, puis les autres pages en parallèle selon `totalPages`, avec
      `params: { page, size: 50, sport: 'kicker' }`. Une page en échec fait échouer toute la requête. Pas de `try/catch`.
      `useGetPlayers` reste jusqu'à la tâche 9.
- [ ] **Étape 3** : `buildPlayerChoices` : `latest` = joueurs des 5 premiers matchs reçus (`LATEST_MATCHES_COUNT`), du plus
      récent au plus ancien, ordre A1, A2, B1, B2 dans un match, sans doublon ; `others` = les autres, triés par libellé
      (`localeCompare` en `fr`). Libellés calculés sur la réunion des deux. `searchText` = prénom et nom complets
      normalisés.
- [ ] **Étape 4** : `filterPlayerChoices` : `searchText` contient `normalizeText(search.trim())` ; recherche vide → tout.
- [ ] **Étape 5** : tests : deux pages avec un joueur en commun → une fois, et le 51e joueur présent ; joueurs du 6e match
      absents de `latest` mais présents dans `others` ; aucun match → `latest` vide et tous dans `others` ; « leo » et
      « LÉO » trouvent « Léo » ; deux homonymes de même initiale ont des libellés différents.
- [ ] **Étape 6** : preuves, puis commit `feat(new-match): load every player for match entry`.

### Tâche 3 : mise en page qui permet de coller

**Fichiers** :

- Modifier : `src/AppContent.tsx`, `src/App.style.tsx`, `src/components/header/Header.style.tsx`

**Interfaces** :

- Fournit : `position: sticky` utilisable dans toutes les pages, par rapport à la fenêtre.

- [ ] **Étape 1** : `AppContentMainLayout = styled(Layout)` dans `App.style.tsx` : `overflow-x: clip`, `min-width: 0`,
      `max-width: 1440px`. Il remplace le `Layout` à style inline d'`AppContent.tsx`. Commentaire : `hidden` créerait un
      conteneur de défilement et bloquerait tout `sticky`.
- [ ] **Étape 2** : `StyledHeader` : retirer `position: sticky`, `top` et `z-index` du bloc mobile. Le reste ne change pas.
- [ ] **Étape 3** : dans le navigateur (`make dev`), à 360 px puis sur grand écran, sur Accueil, Classement, Historique,
      Duo et Mathématiques : `document.documentElement.scrollWidth` ne dépasse pas `clientWidth`, l'en-tête défile avec la
      page comme avant, et le menu latéral reste collé. Sans navigateur pilotable : noter « non vérifié » au journal.
- [ ] **Étape 4** : preuves, puis commit `fix(layout): let page elements stick to the viewport`.

### Tâche 4 : rangée de scores

**Fichiers** :

- Créer : `ScorePicker.tsx`, `ScorePicker.style.tsx`, `ScorePicker.test.tsx`
- Modifier : `src/utils/theme.ts`, `src/utils/theme.test.ts`

**Interfaces** :

- Utilise : `SCORES`, `WINNING_SCORE`, `TeamSide`.
- Fournit : `ScorePicker`, avec `type ScorePickerProps = { team: TeamSide; id?: string; value?: number;
onChange?: (score: number) => void; 'aria-describedby'?: string; 'aria-invalid'?: 'true' }`. `Form.Item` injecte
  tout sauf `team`.

- [ ] **Étape 1** : `theme.ts`, tokens `Radio` : `buttonSolidCheckedBg`, `buttonSolidCheckedHoverBg` et
      `buttonSolidCheckedActiveBg` = `palette.actionFill` ; `buttonSolidCheckedColor` = `palette.actionOn`. Test dans
      `theme.test.ts` : ces valeurs, dans les deux modes.
- [ ] **Étape 2** : `ScorePicker` : `Radio.Group buttonStyle="solid"` avec un `Radio.Button` par score,
      `aria-label="Score de l'équipe A"` (ou B), dans un conteneur à défilement horizontal. Coche `faCheck` décorative
      (`aria-hidden`) sur le score choisi, sans changer la taille du bouton.
- [ ] **Étape 3** : **`id` se pose sur le radio du 10**, pas sur le groupe : c'est lui qui reçoit le focus en cas d'erreur,
      sans faire défiler la rangée vers 0. Le `Form.Item` n'a donc **pas** de `label` : un clic dessus choisirait 10.
- [ ] **Étape 4** : position : `useLayoutEffect` amène le conteneur au bout droit au montage et quand `value` redevient
      `undefined`, jamais quand un score est choisi. Fondu à gauche (masque CSS) tant que `scrollLeft > 0`, tenu à jour par
      `onScroll`, passé en prop filtrée `hasHiddenScores`.
- [ ] **Étape 5** : style : boutons de 48 × 48 px, `gap` de 8 px, bordure et rayon sur chaque bouton (sans le
      séparateur collé d'antd), police `--kicker-font-display`, chiffres tabulaires.
- [ ] **Étape 6** : tests : 11 radios de 0 à 10 dans l'ordre, aucun coché ; choisir 0 appelle `onChange(0)` ; groupe trouvé
      par « Score de l'équipe B » ; `value={7}` coche 7 ; l'`id` est sur le radio 10.
- [ ] **Étape 7** : preuves, puis commit `feat(new-match): add large score picker`.

### Tâche 5 : carte d'équipe

**Fichiers** :

- Créer : `PlayerSlot.tsx`, `.style.tsx`, `.test.tsx` ; `TeamCard.tsx`, `.style.tsx`

**Interfaces** :

- Utilise : `ScorePicker`, `getScoreError`, `getPlayerSlots`, `getSlotTeam`.
- Fournit : `PlayerSlot`, avec `type PlayerSlotProps = { team: TeamSide; position: 1 | 2; labels: Map<string, string>;
onOpen: () => void; id?: string; value?: string; onChange?: (playerId: string | undefined) => void;
'aria-describedby'?: string; 'aria-invalid'?: 'true' }`.
- Fournit : `TeamCard`, avec `type TeamCardProps = { team: TeamSide; teamSize: TeamSize; labels: Map<string, string>;
onOpenSlot: (slot: PlayerSlotName) => void }`.

- [ ] **Étape 1** : `PlayerSlot` : deux boutons **frères**, jamais imbriqués. Le principal (reçoit `id`, 44 px de haut au
      moins) affiche le nom, ou `+ Joueur 1` / `+ Joueur 2`, et appelle `onOpen` ; son `aria-label` est
      `Équipe A, joueur 1 : Léa M` ou `Équipe A, joueur 1 : à choisir`. La croix (`faCircleXmark`, zone de 44 px,
      `aria-label="Retirer Léa M"`) n'existe que si la case est remplie et appelle `onChange(undefined)`. Nom long :
      coupé par des points de suspension. Après le retrait, le focus va au bouton principal.
- [ ] **Étape 2** : `TeamCard` : `role="group"` nommé par son titre « Équipe A » (`Title level={4}`), fond
      `--ant-color-bg-layout`. Cases côte à côte, puis texte « Score » et `ScorePicker`. Les deux cartes sont empilées à
      toutes les largeurs.
- [ ] **Étape 3** : champs `Form.Item` sans `label` : `playerA1`… avec
      `rules: [{ required: true, message: 'Veuillez choisir un joueur' }]` ; `scoreA` et `scoreB` avec
      `dependencies` sur l'autre score et un validateur qui rejette avec le texte de `getScoreError`. La seconde case n'est
      rendue que si `teamSize === 2`.
- [ ] **Étape 4** : tests de `PlayerSlot` : case vide sans croix ; la croix appelle `onChange(undefined)` et pas `onOpen` ;
      un toucher sur le nom appelle `onOpen`.
- [ ] **Étape 5** : preuves, puis commit `feat(new-match): add team card with player slots`.

### Tâche 6 : panneau de joueurs

**Fichiers** :

- Créer : `PlayerPanel.tsx`, `.style.tsx`, `.test.tsx`

**Interfaces** :

- Utilise : `useGetAllPlayers`, `useGetMatches({ page: 0, size: LATEST_MATCHES_COUNT })`, `buildPlayerChoices`,
  `filterPlayerChoices`, `getSlotTeam`.
- Fournit : `PlayerPanel`, avec `type PlayerPanelProps = { isOpen: boolean; slot: PlayerSlotName;
placedPlayers: PlacedPlayers; onSelect: (playerId: string) => void; onClose: () => void; onClosed: () => void }`.
  `onClosed` part à la fin de la fermeture. L'avance de case en case est décidée par la page (tâche 8).

- [ ] **Étape 1** : `Drawer`, en bas sous `md` (85 % de la hauteur), à droite au-dessus. Titre `Équipe B, joueur 2`.
      `focusable={{ focusTriggerAfterClose: false }}` : la page place le focus elle-même dans `onClosed`
      (`afterOpenChange(false)`). Les deux requêtes sont appelées à la racine du composant, donc dès l'ouverture de la page.
- [ ] **Étape 2** : contenu interne `PlayerPanelContent` avec `key={slot}` : au changement de case, la recherche se vide, la
      liste revient en haut et le focus va au conteneur (`tabIndex={-1}`), **jamais au champ de recherche**.
- [ ] **Étape 3** : recherche `Input` `size="large"` `allowClear`, `aria-label` et texte indicatif `Rechercher un joueur`.
      Sections `Derniers à avoir joué`, puis `Tous les joueurs`. Une section vide n'est pas affichée.
- [ ] **Étape 4** : un joueur = un bouton de 44 px au moins. Déjà placé, y compris dans la case en cours : bouton désactivé,
      nom dans un `<del>`, `Tag` « Équipe A » ou « Équipe B ».
- [ ] **Étape 5** : états, dans cet ordre :
    - joueurs en erreur et sans données : `Result` « Impossible de charger les joueurs. » + « Réessayer » ;
    - chargement des joueurs, ou des matchs tant qu'ils n'ont pas échoué une première fois (`failureCount === 0`) :
      `Skeleton` à la taille des boutons ;
    - aucun joueur : `Empty` « Aucun joueur enregistré » ;
    - recherche sans résultat : `Empty` « Aucun joueur trouvé ».

        Des matchs en erreur ne montrent rien : la liste complète s'affiche seule.
- [ ] **Étape 6** : tests : joueurs des 5 derniers matchs en premier, sans doublon dessous ; matchs en erreur → liste
      complète ; 51e joueur, sur une seconde page simulée, trouvé et choisi ; joueur placé désactivé, barré, avec « Équipe
      A » ; seconde page en erreur → message, puis « Réessayer » affiche la liste ; « zzz » → « Aucun joueur trouvé » ; à
      l'ouverture, le champ de recherche n'a pas le focus.
- [ ] **Étape 7** : preuves, puis commit `feat(new-match): add player panel`.

### Tâche 7 : bandeau et envoi

**Fichiers** :

- Créer : `SaveFeedback.tsx`, `.style.tsx`, `.utils.tsx` + tests ; `NM/hooks/useSubmitMatch.tsx` + test
- Modifier : `src/hooks/useApiEndPoint/useMatch.ts`, `docs/conventions/ui-feedback.md`

**Interfaces** :

- Utilise : `toCreateMatchPayload`, `findSimilarMatch`, `formatMatchSummary`, `formatTimeSince`, `useUser`.
- Fournit : `SaveFailureCause = 'code-refused' | 'rate-limited' | 'rejected' | 'no-response' | 'unknown'` ;
  `getSaveFailureCause(error: unknown, isAnonymous: boolean): SaveFailureCause` ;
  `SAVE_FAILURE_MESSAGES: Record<SaveFailureCause, string>` ;
  `SaveOutcome = { type: 'success'; match: Match } | { type: 'error'; cause: SaveFailureCause }`.
- Fournit : `SaveFeedback`, avec `type SaveFeedbackProps = { outcome: SaveOutcome; labels: Map<string, string>;
onClose: () => void }`.
- Fournit : `useFetchLatestMatches(): () => Promise<Match[]>` (dans `useMatch.ts`) et
  `useSubmitMatch(labels: Map<string, string>): { submit: (values: MatchFormValues) => Promise<SaveOutcome | undefined>;
isSubmitting: boolean }`. `undefined` = rien n'a été envoyé.

- [ ] **Étape 1** : `getSaveFailureCause` : 401 et anonyme → `code-refused` ; 429 → `rate-limited` ; 400 → `rejected` ;
      erreur axios sans réponse → `no-response` ; tout le reste, dont un 401 connecté → `unknown`. Textes imposés :
    - `code-refused` : « Le code d'accès n'est pas accepté. Vérifiez-le, puis réessayez. »
    - `rate-limited` : « Trop d'essais. Patientez un peu avant de réessayer. »
    - `rejected` : « Le match est refusé. Vérifiez les joueurs et le score. »
    - `no-response` : « Pas de réponse du serveur. Le match a peut-être été enregistré : vérifiez l'historique avant de
      réessayer. »
    - `unknown` : « Impossible d'enregistrer le match. Réessayez. »
- [ ] **Étape 2** : `SaveFeedback` : `Alert` (prop `title`, `closable` avec `aria-label` « Fermer »), collée en haut
      (`sticky`, `top: 0`), au-dessus du contenu, `role="alert"` conservé, sans prise de focus. Succès : texte
      `Enregistré - ` suivi de `formatMatchSummary`, puis le `Link` « Historique » (`ROUTES.HISTORY`) et la croix, **fixes à
      droite** (le lien va dans `action`), zones de 44 px. Une ligne de 44 px, sans icône sous `md`. Erreur : plusieurs
      lignes permises, texte fixe ; le lien « Historique » n'apparaît que pour `no-response`.
- [ ] **Étape 2 bis** : texte défilant du succès, sous `md` seulement : `SaveFeedbackMarquee` (`overflow: hidden`) contient une
      piste avec le texte et sa copie `aria-hidden`, de même largeur, espacement compris. `keyframes` d'emotion de
      `translateX(0)` à `translateX(-50%)`, linéaire, 12 s, en boucle, donc sans saut. `animation-play-state: paused` sur
      `:hover` et `:active` du bandeau. Animation sous `prefers-reduced-motion: no-preference` ; sinon la copie est masquée
      et le texte passe à la ligne. Au-dessus de `md` : texte seul, fixe, sans copie.
- [ ] **Étape 3** : `useMatch.ts` : retirer les `try/catch` et `console.error` de `useCreateMatch` et
      `useCreatePublicMatch`, y ajouter `networkMode: 'always'`. `useFetchLatestMatches` : `queryClient.fetchQuery` avec sa
      propre clé `matchKeys.duplicateCheck()` (`[...matchKeys.all, 'duplicate-check']`), `staleTime: 0`, `gcTime: 0`,
      `retry: false`, `networkMode: 'always'`, `timeout: 5000` axios, `params: { page: 0, size: 5, dateOrder: 'descend' }`.
      Clé séparée : une lecture d'écran en cours ou en pause ne doit pas être réutilisée.
- [ ] **Étape 4** : `useSubmitMatch.submit`, dans l'ordre : verrou `useRef` posé **avant tout `await`** (un second appel
      renvoie `undefined`) ; `undefined` si `authState` vaut `initializing` ou si `toCreateMatchPayload` renvoie
      `undefined` ; derniers matchs, dont l'échec est ignoré ; si `findSimilarMatch` trouve, `await modal.confirm`, dont un
      refus renvoie `undefined` ; envoi par `useCreateMatch` si `authenticated`, sinon `useCreatePublicMatch` avec le
      code ; verrou levé dans tous les cas.
- [ ] **Étape 5** : fenêtre de doublon : titre « Ce match est peut-être déjà enregistré » ; texte « Un match entre les mêmes
      joueurs, avec le même score, a été enregistré récemment : » puis `formatMatchSummary` et `formatTimeSince` ; boutons
      « Enregistrer quand même » et « Annuler ». Aucun `Link` : la fenêtre est rendue hors du routeur.
- [ ] **Étape 6** : `ui-feedback.md` : ajouter la règle du brief (« Un retour qui propose une action ou un lien, ou qui doit
      rester visible, s'affiche dans une `Alert` collée en haut de la page. Un retour bref sans action reste un
      `message`. »), l'`Alert` dans « Quel outil pour quel cas », et adapter la règle « Échec : toujours un
      `message.error` ».
- [ ] **Étape 7** : tests.
    - `getSaveFailureCause` : 400, 401 anonyme, 401 connecté, 429, 500, sans réponse, erreur non axios.
    - `formatMatchSummary` est rendu dans `SaveFeedback` : `Enregistré - Léa M / Max D 10-7 Tom B / Ana R`, une seule fois
      hors `aria-hidden` ; succès avec lien « Historique » vers `/history` ; `no-response` avec lien ; `unknown` sans lien ; la croix appelle
      `onClose`.
    - `useSubmitMatch`, par un petit composant de test : match similaire puis « Annuler » → aucun `post` ; « Enregistrer
      quand même » → un `post` ; aucun lien dans la fenêtre ; vérification en échec → `post` ; deux appels immédiats → un
      seul `post` ; hors ligne (`onlineManager.setOnline(false)`, rétabli après le test) avec `post` en erreur réseau →
      `no-response`, et toujours un seul `post` après `setOnline(true)` ; la vérification est demandée avec
      `timeout: 5000`.
- [ ] **Étape 8** : preuves, puis commit `feat(new-match): add save feedback and duplicate check`.

### Tâche 8 : la page

**Fichiers** :

- Modifier : `NM/NewMatch.tsx`, `NM/NewMatch.style.tsx`
- Créer : `NM/NewMatch.test.tsx`

**Interfaces** :

- Utilise : `TeamCard`, `PlayerPanel`, `SaveFeedback`, `useSubmitMatch`, `getNextEmptySlot`, `getPlayerLabels`,
  `useGetAllPlayers`, `useUser`, `login`.
- Fournit : `NewMatch`, sans prop. Les anciens styles restent exportés jusqu'à la tâche 9 (page publique).

- [ ] **Étape 1** : `Form<MatchFormValues>` `name="newMatch"`, `initialValues={{ teamSize: 2 }}`,
      `scrollToFirstError={{ focus: true, block: 'center' }}`. Titre « Nouveau match ». Ordre : bandeau, titre, `Segmented`
      « 1 contre 1 » / « 2 contre 2 » (`aria-label="Nombre de joueurs"`), carte A, carte B, code d'accès, bouton.
- [ ] **Étape 2** : passage en 1 contre 1 : `playerA2` et `playerB2` remis à `undefined` ; premiers joueurs et scores gardés.
- [ ] **Étape 3** : panneau : après un choix, `form.setFieldValue`, puis `getNextEmptySlot` donne la case suivante, ou ferme.
      Dans `onClosed` : composition complète → focus au premier score non choisi (sinon celui de l'équipe A) par
      `form.focusField` ; incomplète → focus à la dernière case active.
- [ ] **Étape 4** : code d'accès, rendu seulement si `authState === 'anonymous'` : libellé « Code d'accès », `Input`
      `size="large"`, `autoComplete="one-time-code"`, normalisation (`trim`, majuscules) et règles reprises de
      `PublicNewMatch` (« Veuillez entrer un code d'accès » ; `/^[A-Z0-9]{4,64}$/`, « Le code doit contenir 4 à 64
      caractères alphanumériques »). À côté, bouton lien « Se connecter » → `login()`.
- [ ] **Étape 5** : bouton « Enregistrer » (`htmlType="submit"`, 48 px de haut, pleine largeur sous `md`),
      `loading={isSubmitting || authState === 'initializing'}`. Sous `md`, sa barre est collée en bas (`sticky`,
      `bottom: 0`, fond `--ant-color-bg-container`, marge `env(safe-area-inset-bottom)`). `scroll-margin-bottom` sur les
      champs pour que la barre ne cache pas celui qui a le focus.
- [ ] **Étape 6** : à l'envoi, l'ancien bandeau part. Succès → `resetFields` des quatre joueurs et des deux scores seulement,
      bandeau de succès. Erreur → bandeau d'erreur, saisie intacte ; `code-refused` pose aussi l'erreur « Code d'accès non
      accepté » sur le champ. Le bandeau de succès part à toute nouvelle saisie, y compris un joueur choisi dans le panneau
      (`setFieldValue` ne déclenche pas `onValuesChange`).
- [ ] **Étape 7** : tests, un `it` par ligne :
    - ouverture sur « 2 contre 2 », aucun joueur ni score ;
    - 2 contre 2 connecté complet → `post` sur `/kicker/matches` avec les bons joueurs et scores, sans code ;
    - le panneau avance de case en case, puis se ferme et le focus va au score de l'équipe A ;
    - 2 contre 2 incomplet → aucun `post`, « Veuillez choisir un joueur » ;
    - 7 - 0 et 0 - 0 → message de score, aucun `post` ; corriger en 10 - 0, dans les deux ordres de saisie, envoie 10 et 0 ;
    - passage en 1 contre 1 → deux joueurs envoyés ; retour en 2 contre 2 → secondes cases vides ;
    - la croix retire un seul joueur, qui redevient sélectionnable ;
    - anonyme : code obligatoire, `post` sur `/kicker/matches/public` ; `initializing` : pas de champ ;
    - anonyme avec un code saisi qui devient connecté → champ absent, envoi sans code ;
    - échecs 400, 401, 429, 500 et sans réponse → texte prévu, joueurs, score et code gardés ;
    - échec avec le code « SECRET123 » → aucun appel à `console.*` ne le contient ;
    - succès → bandeau, formulaire vide, code et choix 1 contre 1 gardés, nouvel appui sans second `post`, `localStorage`
      et `sessionStorage` sans le code ;
    - choisir un joueur après un succès retire le bandeau.
- [ ] **Étape 8** : preuves, puis commit `feat(new-match): rebuild match entry on a single screen`.

### Tâche 9 : une seule adresse, nettoyage et documentation

**Fichiers** :

- Modifier : `src/routes/index.tsx`, `src/hooks/useMenuItems.tsx`, `src/modules/dashboard/Dashboard.tsx`,
  `src/components/sider/Sider.tsx`, `usePlayer.ts`, `NM/NewMatch.style.tsx`, la documentation listée plus bas
- Créer : `src/routes/index.test.tsx`
- Supprimer : `NM/components/matchForm/`, `src/modules/publicNewMatch/`

- [ ] **Étape 1** : routes : `NEW_MATCH` sans `WithProtectionRoute` ; `PUBLIC_NEW_MATCH` →
      `<Navigate to={ROUTES.NEW_MATCH} replace />`, sans breadcrumb.
- [ ] **Étape 2** : menu et accueil vont toujours à `ROUTES.NEW_MATCH` ; retirer le cas `PUBLIC_NEW_MATCH` du `Sider`.
- [ ] **Étape 3** : supprimer les deux dossiers, les anciens styles de `NewMatch.style.tsx`, `useGetPlayers` et
      `useDeletePlayer`. `useCreatePlayer` invalide `playerKeys.all` dans son `onSuccess`, promesse renvoyée.
- [ ] **Étape 4** : test de `routes` avec `useRoutes` : `/public-new-match` et `/new-match`, en anonyme, affichent le titre
      « Nouveau match » et le champ du code, sans « Connexion requise ».
- [ ] **Étape 5** : documentation.
    - `architecture/routing.md` : cas particulier du `Sider` retiré, redirection ajoutée.
    - `architecture/data-fetching.md` : `playerKeys`, `duplicateCheck`, `networkMode: 'always'` de l'enregistrement.
    - `conventions/` : retirer les mentions de `MatchForm`, `PublicNewMatch` et `joueurA1` (`project-structure.md`,
      `api-hooks.md`, `code-style.md`, `ui-feedback.md`). Le helper de message d'erreur n'existe plus : écrire « à créer
      dans `src/utils/` au premier besoin ».
    - `tech-debt.md` : retirer ce qui est soldé (échec muet de `NewMatch`, imports `publicNewMatch` → `newMatch`,
      `CreateMatchPayload` en double, `joueurA1…`, `useDeletePlayer`, helper local, mentions de `MatchForm`). Ajouter à la
      ligne « Écart accepté » l'enregistrement d'un match (textes français selon la cause).
- [ ] **Étape 6** : `grep -rnE "MatchForm\.tsx|ublicNewMatch|joueur[AB][12]" src docs` → aucun résultat.
- [ ] **Étape 7** : preuves, puis commit `feat(new-match): serve match entry from a single public page`.
- [ ] **Étape 8** : noter au journal, pour l'utilisateur, ce qui revient au dépôt hubscore : terme « Derniers à avoir joué »
      au glossaire, dettes « liste des joueurs sans tri stable » et « scores 10 - 10 et 12 - 10 acceptés ».

---

## Corrections après vérification

Sept problèmes relevés dans [4-verification.md](4-verification.md) (constats 1 à 7), à corriger avant la PR. Décision de
l'utilisateur : tout corriger. Chaque test ajouté doit d'abord échouer sur le code actuel.

### Tâche 10 : historique à jour après un échec d'envoi

**Fichiers** : `src/hooks/useApiEndPoint/useMatch.ts`, `NM/hooks/useSubmitMatch.test.tsx`

- [ ] **Étape 1** : test : une liste de matchs en cache et encore fraîche, un envoi sans réponse → la liste est marquée
      périmée, donc redemandée à l'ouverture de l'historique.
- [ ] **Étape 2** : `useCreateMatch` et `useCreatePublicMatch` : `onError` invalide `matchKeys.all`, sans renvoyer la
      promesse (le message d'échec ne doit pas attendre).
- [ ] **Étape 3** : preuves, puis commit `fix(new-match): refresh the matches after a failed save`.

### Tâche 11 : saisie bloquée pendant l'envoi

**Fichiers** : `NM/NewMatch.tsx`, `NM/NewMatch.saving.test.tsx`, au besoin `PlayerSlot.tsx`

- [ ] **Étape 1** : test : pendant l'envoi, les scores, les cases, leurs croix, le choix 1 contre 1 ou 2 contre 2 et le code
      ne sont pas modifiables ; ils le redeviennent après un échec, saisie gardée.
- [ ] **Étape 2** : `disabled={isSubmitting}` sur le formulaire. Le bouton « Enregistrer » garde `disabled={false}`, pour ne
      pas perdre le focus. Vérifier que les boutons de `PlayerSlot` suivent l'état du formulaire.
- [ ] **Étape 3** : dans le navigateur, à 360 px : pas de saut de mise en page, contrastes corrects dans les deux thèmes.
- [ ] **Étape 4** : preuves, puis commit `fix(new-match): lock the entry while saving`.

### Tâche 12 : résultat visible quand on quitte la page

**Fichiers** : `NM/NewMatch.tsx` ou `NM/hooks/useSubmitMatch.tsx`, et le test correspondant

- [ ] **Étape 1** : test : la page est démontée pendant l'envoi, puis l'API répond 500 → le texte prévu s'affiche ; même chose
      pour un succès.
- [ ] **Étape 2** : si la page n'est plus affichée à la fin de l'envoi, montrer le résultat par `message.success` ou
      `message.error` (`App.useApp()`), avec les textes de `SAVE_FAILURE_MESSAGES`. Sur la page, rien ne change : bandeau
      seul, pas de `message`. Attention au double montage de `StrictMode`.
- [ ] **Étape 3** : preuves, puis commit `fix(new-match): report the result after leaving the page`.

### Tâche 13 : test probant du code absent de la console

**Fichiers** : `NM/NewMatch.saving.test.tsx`

- [ ] **Étape 1** : l'erreur simulée porte le code dans `config.data`, comme une vraie erreur axios, et la recherche du code
      parcourt les objets passés à la console, pas leur conversion en texte.
- [ ] **Étape 2** : prouver que le test échoue si l'on ajoute `console.error(error)` dans l'envoi, puis retirer cet ajout.
- [ ] **Étape 3** : preuves, puis commit `test(new-match): prove the code stays out of the console`.

### Tâche 14 : bandeau de succès sans attendre les listes

**Fichiers** : `src/hooks/useApiEndPoint/useMatch.ts`, `docs/architecture/data-fetching.md`,
`docs/conventions/api-hooks.md`, et un test

- [ ] **Étape 1** : test : après l'envoi, la relecture des listes ne répond pas → le succès est quand même renvoyé.
- [ ] **Étape 2** : les deux mutations d'enregistrement lancent `invalidateAfterMatchCreated` sans renvoyer sa promesse.
- [ ] **Étape 3** : noter cette exception à la convention, et sa raison, dans la doc.
- [ ] **Étape 4** : preuves, puis commit `fix(new-match): confirm the save without waiting for the lists`.

### Tâche 15 : panneau de joueurs hors ligne

**Fichiers** : `src/hooks/useApiEndPoint/usePlayer.ts`, `PlayerPanel.tsx`, `PlayerPanel.test.tsx`

- [ ] **Étape 1** : test : hors ligne avant l'ouverture (`onlineManager.setOnline(false)`, rétabli après le test) → message
      « Impossible de charger les joueurs. » et « Réessayer » ; de retour en ligne, « Réessayer » affiche la liste.
- [ ] **Étape 2** : `networkMode: 'always'` dans `useGetAllPlayers` ; le panneau n'attend plus les matchs quand leur
      `fetchStatus` vaut `paused`.
- [ ] **Étape 3** : preuves, puis commit `fix(new-match): show an error when the players cannot load offline`.

### Tâche 16 : barre de défilement des scores

**Fichiers** : `ScorePicker.style.tsx`

- [ ] **Étape 1** : la barre de la rangée suit le thème (tokens antd) ou disparaît, le fondu signalant déjà la suite. La
      rangée doit rester défilable à la souris et au clavier.
- [ ] **Étape 2** : dans le navigateur, à 800 px dans les deux thèmes et à 360 px : plus de barre blanche, 0 toujours
      atteignable.
- [ ] **Étape 3** : preuves, puis commit `fix(new-match): match the score scrollbar to the theme`.

## Corrections après la seconde vérification

Trois constats de [4-verification.md](4-verification.md) (1 à 3), à corriger avant la PR. Décision de l'utilisateur. Chaque
test ajouté ou modifié doit d'abord échouer sur le code actuel. Exécution dans la conversation.

### Tâche 17 : envoi limité dans le temps

**Fichiers** : `src/hooks/useApiEndPoint/useMatch.ts`, `NM/hooks/useSubmitMatch.test.tsx`, `NM/NewMatch.saving.test.tsx`,
`docs/architecture/data-fetching.md`

- [ ] **Étape 1** : tests : les deux envois partent avec `timeout: 30_000`.
- [ ] **Étape 2** : ajouter cette limite aux deux `POST`. Un dépassement est une erreur sans réponse, donc le texte « Pas de
      réponse » s'affiche et la saisie est rendue.
- [ ] **Étape 3** : preuves, puis commit `fix(new-match): stop waiting for a frozen save`.

### Tâche 18 : joueurs affichés sans attendre des matchs muets

**Fichiers** : `src/hooks/useApiEndPoint/useMatch.ts`, `NM/NewMatch.tsx`, `NM/NewMatch.utils.tsx`, `PlayerPanel.tsx`,
`PlayerPanel.test.tsx`

- [ ] **Étape 1** : test : la lecture des derniers matchs du panneau part avec `timeout: 5000`. L'affichage de la liste dès le
      premier échec est déjà testé.
- [ ] **Étape 2** : `useGetMatches` accepte un `timeout` facultatif, donné seulement par la page de saisie : l'accueil,
      l'historique et la fiche joueur gardent leur comportement.
- [ ] **Étape 3** : preuves, puis commit `fix(new-match): show the players when the matches do not answer`.

### Tâche 19 : focus gardé pendant l'envoi

**Fichiers** : `NM/NewMatch.tsx`, `NM/NewMatch.saving.test.tsx`

- [ ] **Étape 1** : test : Entrée dans le champ du code → le focus est sur « Enregistrer » pendant l'envoi et après un échec.
- [ ] **Étape 2** : donner le focus au bouton « Enregistrer », jamais désactivé, au début de l'envoi. Vaut aussi pour Entrée
      sur un score.
- [ ] **Étape 3** : preuves, puis commit `fix(new-match): keep the focus while saving`.

## Corrections après la troisième vérification

Constat 1 de [4-verification.md](4-verification.md), à corriger avant la PR. Décision de l'utilisateur ; le constat 2 est reporté
en dette. Chaque test ajouté doit d'abord échouer sur le code actuel. Exécution dans la conversation.

### Tâche 20 : erreur affichée quand les joueurs ne répondent pas

**Fichiers** : `src/hooks/useApiEndPoint/usePlayer.ts`, `PlayerPanel.test.tsx`, `docs/architecture/data-fetching.md`

- [ ] **Étape 1** : tests : chaque page de joueurs est demandée avec un `timeout` de 10 s ; après un dépassement
      (`ECONNABORTED`), le message « Impossible de charger les joueurs. » et « Réessayer » s'affichent sans nouvel essai
      automatique, et « Réessayer » affiche la liste.
- [ ] **Étape 2** : `timeout: 10_000` dans `fetchPlayerPage`. Dans `useGetAllPlayers`, `retry` ne relance pas après un
      dépassement ; les autres erreurs gardent leurs trois nouveaux essais, pour ne pas montrer la moindre coupure brève
      (décision de la tâche 15).
- [ ] **Étape 3** : noter cette limite, et sa raison, dans `data-fetching.md`.
- [ ] **Étape 4** : dans le navigateur, à 360 px, joueurs qui ne répondent jamais : le message arrive en 10 s environ ; hors
      ligne, toujours en 8 s environ.
- [ ] **Étape 5** : preuves, puis commit `fix(new-match): show an error when the players do not answer`.
