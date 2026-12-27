# Plan : Match en direct

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md)
- **Exécution** : un sous-agent par tâche (12 tâches)

**Objectif** : noter chaque but d'une partie sur `/live-match`, la garder sur l'appareil et l'envoyer une seule fois.

**Approche** : ce que « Nouveau match » a de commun (joueurs, cases, bandeau, match similaire) devient partagé, sans changer son
comportement. La partie est une liste d'actions gardée dans `localStorage` ; score, postes et bilan s'en déduisent par des
fonctions pures. Un petit store partagé la donne à `/live-match`, à « Nouveau match », à l'accueil et à `AppContent`.

## Contraintes globales

- **Contrat** : [backend-contract.md](backend-contract.md). 10 buts pour gagner, 50 actions et 7 200 000 ms au plus.
- **« Nouveau match » ne change pas** hors tâches 10 et 11 : ses tests existants passent, seuls leurs imports bougent.
- **Jamais gardés sur l'appareil** : jeton, e-mail, rôle, code d'accès. Rien dans l'URL ni dans la console.
- **Aucune page n'importe l'autre** ; `src/utils/` n'importe ni composant ni hook.
- **Textes** : français, « partie » avant l'enregistrement et « match » après. Jamais le message de l'API.
- **Accessibilité** : zones des joueurs ≥ 64 px de haut, autres boutons ≥ 44 px, tout au clavier.
- **Interdits** : `style={{}}`, couleur en dur, `export default`, `enum`, `interface`, `React.*`, `any`, `console.log`.
- **Tests** : un test colocalisé par logique pure ; API et appareil simulés ; `vi.useFakeTimers({ toFake: ['Date'] })` pour
  l'heure. Pas de mode mock. Aucune nouvelle dépendance.
- **Fin de chaque tâche** : `npm run lint` → 0 erreur, `npm run build` → exit 0, `npm test` → 0 échec, puis le commit.

## Décisions du plan

- **Une seule PR**, au-delà du repère de 400 lignes (1 500 à 2 000 estimées hors tests) ; choix de l'utilisateur, un commit par
  tâche.
- **Avertissements à 40 actions et à 1 h 50** ; le brief demande un avertissement « avant » sans donner de seuil : il reste
  10 actions ou 10 minutes.
- **Les cases 1 (`playerA1`, `playerB1`) sont les attaquants de départ** ; pas de champ de poste en plus.
- **Un store hors React, lu par `useSyncExternalStore`**, pas un contexte ; il relit le stockage à chaque écriture, ce qui
  empêche deux onglets de s'écraser, et un envoi se règle même si la page a été quittée.
- **Plein écran décidé dans `AppContent`** selon la partie gardée, en gardant la page à la même place dans l'arbre React ; sinon
  elle serait remontée au coup d'envoi et après l'enregistrement, et perdrait son bandeau.
- **L'état de l'envoi est une seule valeur** (`LiveMatchDelivery`, tâche 3) ; les cas impossibles ne s'écrivent pas.
- **Le score seul reprend « Nouveau match » avec un drapeau gardé** (`isScoreOnly`) ; noter, annuler ou « Reprendre » le retire.
- **Score seul sans réponse claire (`429`, `5xx`)** : « Nouveau match » affiche alors son texte « Pas de réponse du serveur… » et
  le lien « Historique », au lieu de « Réessayez » ; la saisie classique garde ses textes.
- **Annuler le dernier but après 2 heures** : pas de confirmation (brief), mais le bilan prévient qu'on ne pourra plus noter.
- **Partie illisible** : signalée sur `/live-match` seulement ; le rappel a besoin d'un score, qu'on ne peut pas lire.
- **Libellé « Enregistrer uniquement le score final »** (demande de l'utilisateur) ; comme il ouvre « Nouveau match » sans rien envoyer, la
  confirmation ajoute qu'on pourra vérifier le score.
- **Rappel en bandeau défilant en haut de page** (demande de l'utilisateur), comme celui d'un match enregistré : même place (`PageAlert`),
  défilement sur mobile seulement, texte fixe sur PC. Il ne reste pas collé en haut au défilement de la page, pour ne pas recouvrir
  le bandeau d'enregistrement de « Nouveau match ».
- **Échange de postes par un bouton rectangulaire, plus large que haut, entre les deux joueurs** (demande de l'utilisateur), icône seule ; il remplace le bouton texte et
  agrandit les zones de but. Un appui par erreur s'annule comme un but.
- **« Annuler » en haut, dernière action et sa minute sous le score** (demande de l'utilisateur) ; cette minute est figée, ce n'est pas un
  chronomètre. Le score n'y est plus répété, il est juste au-dessus.
- **Bilan présenté comme un résultat de foot** (demande de l'utilisateur) ; un csc est du côté de l'équipe qui gagne le but, pour que les
  lignes totalisent le score.
- **Limites en couleur danger** (demande de l'utilisateur), teintée à l'approche et pleine une fois atteinte ; l'`Alert` d'avertissement
  du thème est grise et se verrait mal. L'envoi sans réponse reste neutre : la partie est gardée et renvoyer est sans risque.
- **Équipes séparées par l'espace et un trait, sans couleur par équipe** ; l'utilisateur demandait l'un ou l'autre, voir la [maquette](https://claude.ai/artifact/3Ki1HdHTgXkbLqTAjaTwmX) : aucune couleur à ajouter à la palette, et le jaune reste réservé aux actions.
- **Pas d'ADR** (brief) ; un fichier `docs/architecture/live-match.md`, car le mécanisme touche quatre endroits de l'app.

## Points de vigilance

1. Un onglet envoie la partie en direct pendant que l'autre envoie le score seul → le second est bloqué avant de partir, car
   l'état est relu juste avant l'envoi (vérifié en tâches 4 et 11).
2. Partie finie hier, « Annuler le dernier but » → elle ne peut plus se finir en direct ; le bilan prévient (tâche 8).
3. « Quitter » pendant l'envoi → l'envoi se termine, la partie est effacée ou verrouillée, et un `message` donne le résultat
   (tâche 9).
4. Partie abandonnée dans un onglet, puis nouvelle partie, pendant un envoi dans l'autre → la réponse tardive ne touche pas à la
   nouvelle partie, car toute écriture vérifie l'identifiant (tâche 4).
5. Fin de session pendant la composition → « Connexion requise » ; pendant la partie → rien ne change (tâches 6 et 7).

## Carte des fichiers

`P` = `src/pages/live-match`, `N` = `src/modules/newMatch`. Les tests colocalisés suivent leur fichier.

| Fichier                                                                     | Action                          | Responsabilité                                                                                    |
| --------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `src/utils/matchEntry.ts`                                                   | créer                           | cases, équipes, noms des joueurs, match similaire (venus de `N/NewMatch.utils.tsx` et `.type.ts`) |
| `src/components/player-panel/`, `player-slot/`, `save-feedback/`            | déplacer depuis `N/components/` | panneau, case, bandeau et causes d'échec                                                          |
| `src/components/team-size-picker/TeamSizePicker.tsx`, `.style.tsx`          | créer                           | choix 1 contre 1 ou 2 contre 2                                                                    |
| `src/hooks/usePlayerPlacement.ts`                                           | créer                           | case active et ouverture du panneau                                                               |
| `src/hooks/useConfirmSimilarMatch.tsx`, `.style.tsx`                        | créer                           | recherche et confirmation d'un match similaire                                                    |
| `src/types/Match.type.ts`                                                   | modifier                        | `LiveMatchEvent`, `LiveMatch`, `CreateLiveMatchPayload`                                           |
| `src/hooks/useApiEndPoint/useMatch.ts`                                      | modifier                        | `useCreateLiveMatch`                                                                              |
| `src/utils/apiError.ts`                                                     | modifier                        | `isConflictError`, `isCertainRefusal`                                                             |
| `src/utils/live-match/liveMatch.type.ts`                                    | créer                           | types de la partie gardée                                                                         |
| `src/utils/live-match/liveMatch.ts`                                         | créer                           | règles du jeu : score, postes, limites, bilan, contenu envoyé                                     |
| `src/utils/live-match/keptLiveMatch.ts`                                     | créer                           | lecture prudente et transitions de l'envoi                                                        |
| `src/hooks/keptLiveMatchStore.ts`, `useKeptLiveMatch.ts`                    | créer                           | stockage, onglets, repli en mémoire ; lecture dans React                                          |
| `src/hooks/useAbandonLiveMatch.ts`                                          | créer                           | confirmation d'abandon                                                                            |
| `src/components/live-match-reminder/LiveMatchReminder.tsx`, `.style.tsx`    | créer                           | rappel sur l'accueil et « Nouveau match »                                                         |
| `src/components/marquee-text/MarqueeText.tsx`, `.style.tsx`                 | créer                           | texte défilant, extrait de `SaveFeedback`                                                         |
| `N/components/save-feedback/SaveFeedback.tsx`, `.style.tsx`                 | modifier                        | utilise `MarqueeText`                                                                             |
| `P/LiveMatch.tsx`, `.style.tsx`, `.utils.tsx`, `.testHelpers.tsx`           | créer                           | choix de l'écran, textes et conduite selon la réponse                                             |
| `P/components/composition/`                                                 | créer                           | choix des joueurs, coup d'envoi                                                                   |
| `P/components/play-screen/`, `team-controls/`, `game-header/`               | créer                           | écran de jeu ; boutons d'une équipe ; « Quitter » et actions rares                                |
| `P/components/match-summary/`                                               | créer                           | bilan et envoi                                                                                    |
| `P/components/pending-score/`                                               | créer                           | choix restants après un score seul sans réponse                                                   |
| `P/hooks/useWakeLock.ts`, `useTimeLimit.ts`, `useSendLiveMatch.ts`          | créer                           | écran allumé ; limite de 2 heures ; envoi                                                         |
| `src/AppContent.tsx`, `src/App.style.tsx`                                   | modifier                        | plein écran pendant la partie                                                                     |
| `src/routes/constant.ts`, `index.tsx`, `src/hooks/useMenuItems.tsx`         | modifier                        | route, fil d'Ariane, menu                                                                         |
| `N/NewMatch.tsx`, `.utils.tsx`, `.type.ts`, `hooks/useSubmitMatch.tsx`      | modifier                        | imports partagés, lien, rappel, préremplissage, envoi du score seul                               |
| `N/hooks/useSubmitMatch.style.tsx`                                          | supprimer                       | passe dans `useConfirmSimilarMatch.style.tsx`                                                     |
| `src/modules/dashboard/Dashboard.tsx`                                       | modifier                        | rappel                                                                                            |
| `docs/architecture/live-match.md`, `README.md`, `routing.md`, `overview.md` | créer / modifier                | mécanisme et plein écran                                                                          |
| `docs/conventions/ui-feedback.md`, `docs/tech-debt.md`                      | modifier                        | chemins déplacés, écart accepté étendu                                                            |

---

### Tâche 1 : partager les règles et les composants de saisie

**Fichiers** : créer `src/utils/matchEntry.ts` ; déplacer (`git mv`, tests compris) les trois dossiers de composants ; modifier `N/`,
`ui-feedback.md`, `tech-debt.md`.

**Interfaces** :

- Fournit, dans `matchEntry.ts`, sans changer les corps : types `TeamSide`, `TeamSize`, `PlayerSlotName`, `PlacedPlayers` ;
  `WINNING_SCORE`, `LATEST_MATCHES_COUNT`, `LATEST_MATCHES_PARAMS`, `SIMILAR_MATCH_WINDOW_MS`, `getPlayerSlots`, `getSlotTeam`,
  `getNextEmptySlot`, `findSimilarMatch`, `getPlayerLabels`, `formatMatchSummary`.
- Fournit `getOtherTeam(team: TeamSide): TeamSide`.
- Fournit `PlayerSlot` et `PlayerPanel` avec une prop facultative `slotName?: string` ; par défaut « Joueur 1 » ou « Joueur 2 ».
  Noms accessibles : `Équipe A, <slotName en minuscules> : …` pour la case, `Équipe A, <slotName en minuscules>` pour le panneau.
- Fournit `SaveFeedback`, `SaveOutcome`, `SaveFailureCause`, `getSaveFailureCause`, `getSaveOutcomeText`, inchangés.

- [ ] **Étape 1** : déplacer types et fonctions. `NewMatch.type.ts` garde `MatchFormValues` ; `NewMatch.utils.tsx` garde `SCORES`,
      `getScoreError`, `toCreateMatchPayload`. Pas de ré-export : chaque import vise le nouveau fichier.
- [ ] **Étape 2** : déplacer les `describe` concernés dans `matchEntry.test.ts`, sans changer leurs assertions ; ajouter
      `getOtherTeam`.
- [ ] **Étape 3** : déplacer les composants, puis ajouter `slotName`. Tests : `uses the given slot name` pour la case
      (`Équipe A, attaquant : à choisir`) et pour le panneau (`Équipe A, attaquant`).
- [ ] **Étape 4** : corriger les chemins dans `ui-feedback.md` et `tech-debt.md`.
- [ ] **Étape 5** : vérifier (contraintes globales) ; `git grep "modules/newMatch" src/components src/hooks src/utils` → vide.
- [ ] **Étape 6** : commit `refactor(new-match): share match entry rules and components`.

### Tâche 2 : partager les comportements de saisie

**Fichiers** : créer `TeamSizePicker`, `usePlayerPlacement.ts`, `useConfirmSimilarMatch.tsx` et `.style.tsx` ; modifier
`NewMatch.tsx`, `NewMatch.style.tsx`, `useSubmitMatch.tsx`.

**Interfaces** :

- `TeamSizePicker` : props `{ value?: TeamSize; onChange?: (value: TeamSize) => void; disabled?: boolean }`, utilisable dans un
  `Form.Item`. Reprend `NewMatchTeamSizeSegmented`, ses options et son `aria-label`.
- `usePlayerPlacement(form: PlacementForm, teamSize: TeamSize, onPlaced?: () => void): { activeSlot, isPanelOpen, openSlot(slot), selectPlayer(playerId), closePanel() }`,
  avec `PlacementForm = { getFieldsValue: () => PlacedPlayers; setFieldValue: (slot: PlayerSlotName, playerId: string) => void }`.
  Reprend `handleOpenSlot` et `handleSelectPlayer`, garde contre le double toucher et ses commentaires compris.
- `useConfirmSimilarMatch(labels: Map<string, string>): (payload: CreateMatchPayload) => Promise<boolean>` : `true` = on peut
  envoyer (aucun match similaire, vérification en échec, ou « Enregistrer quand même »).

- [ ] **Étape 1** : extraire les trois, puis les brancher dans `NewMatch` et `useSubmitMatch`. Le focus après fermeture du panneau
      (score ou case) reste dans `NewMatch`.
- [ ] **Étape 2** : vérifier : les tests existants de `N/` passent sans changer d'assertion ; ils couvrent les trois extractions.
- [ ] **Étape 3** : commit `refactor(new-match): share player placement and similar match check`.

### Tâche 3 : les règles de la partie

**Fichiers** : modifier `Match.type.ts` ; créer `liveMatch.type.ts`, `liveMatch.ts`, `liveMatch.test.ts`, `src/test/buildLiveMatch.ts`.

**Interfaces** :

- Dans `Match.type.ts` : `LiveMatchEvent` et `LiveMatch` du contrat ;
  `CreateLiveMatchPayload = CreateMatchPayload & { live: LiveMatch }`. `CreateMatchPayload` ne change pas : `live` reste impossible
  avec un code d'accès.
- Dans `liveMatch.type.ts` :

```ts
export type KeptPlayer = { id: string; label: string };

// 'live-unknown' and 'score-unknown' are written before the request leaves: closing the page counts as no response
export type LiveMatchDelivery =
    'none' | 'live-unknown' | 'live-refused' | 'live-refused-after-unknown' | 'score-unknown';

export type KeptLiveMatch = {
    version: 1;
    id: string;
    startedAt: number;
    starterId: string;
    teamSize: TeamSize;
    players: Partial<Record<PlayerSlotName, KeptPlayer>>;
    events: LiveMatchEvent[];
    delivery: LiveMatchDelivery;
    isScoreOnly: boolean;
};

export type LiveMatchAction =
    | { type: 'goal'; team: TeamSide; playerId: string | null }
    | { type: 'own-goal'; culpritTeam: TeamSide; playerId: string }
    | { type: 'swap'; team: TeamSide };

export type LimitLevel = 'none' | 'near' | 'reached';
```

- Dans `liveMatch.ts` : `MAX_ACTIONS = 50`, `NEAR_ACTIONS = 40`, `MAX_ELAPSED_MS = 7_200_000`, `NEAR_ELAPSED_MS = 6_600_000`, et :

| Signature                                                                                                  | Règle                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getLiveScore(events): Record<TeamSide, number>`                                                           | but et but contre son camp : +1 pour `team`                                                                                                                                  |
| `getWinner(events): TeamSide \| undefined`                                                                 | première équipe à 10                                                                                                                                                         |
| `getPositions(match): Record<TeamSide, { attacker: PlayerSlotName; defender?: PlayerSlotName }>`           | parité des échanges ; pas de défenseur en 1 contre 1                                                                                                                         |
| `getElapsedMs(match, now: number): number`                                                                 | entier, au moins le temps de la dernière action, au moins 0                                                                                                                  |
| `getActionsLimit(count: number): LimitLevel`                                                               | `near` dès 40, `reached` à 50                                                                                                                                                |
| `getTimeLimit(elapsedMs: number): LimitLevel`                                                              | `near` dès 1 h 50, `reached` **au-delà** de 2 h                                                                                                                              |
| `canRecord(match, now): boolean`                                                                           | `delivery` à `none`, sans vainqueur, aucune limite `reached`                                                                                                                 |
| `recordAction(match, action, now): KeptLiveMatch`                                                          | même référence si refusé (échange en 1 contre 1 compris) ; sinon retire `isScoreOnly`                                                                                        |
| `canUndo(match): boolean`                                                                                  | au moins une action, `delivery` à `none` ou `live-refused`                                                                                                                   |
| `undoLastAction(match): KeptLiveMatch`                                                                     | remet `delivery` à `none`, retire `isScoreOnly` ; `id` et `startedAt` inchangés                                                                                              |
| `canFinishWithScoreOnly(match): boolean`                                                                   | `delivery` à `none` ou `live-refused`                                                                                                                                        |
| `describeLastAction(match): string \| undefined`                                                           | textes ci-dessous                                                                                                                                                            |
| `getMatchSummary(match): Record<TeamSide, { label: string \| null; isOwnGoal: boolean; count: number }[]>` | lignes de l'équipe qui gagne le but, dans l'ordre du premier but ; csc sur sa propre ligne ; `label` à `null` (sans buteur) en dernier ; la somme d'une équipe est son score |
| `toLiveMatchPayload(match): CreateLiveMatchPayload \| undefined`                                           | `undefined` sans vainqueur ; en 1 contre 1, attaquants à `null` et pas de `player2…Id`                                                                                       |

- Textes : « But de Léa M (12’) » ; « But sans buteur, équipe A (12’) » ; « But contre son camp de Tom B (12’) » ; « Échange de postes,
  équipe A (12’) ».
- `getMatchMinute(elapsedMs: number): number` : minute entamée, comme au foot : arrondi au-dessus, 1 au moins.

- [ ] **Étape 1** : types et fonctions.
- [ ] **Étape 2** : tests, avec une fabrique `buildLiveMatch(overrides)` exportée de `src/test/buildLiveMatch.ts` :
    - `replays the example of the contract` : les 16 actions, notées par `recordAction` aux temps du contrat → 10 - 4 et le corps
      exact ;
    - `plays 1 vs 1 without positions` : échange ignoré, attaquants à `null` ;
    - `credits an own goal to the other team, in the name of the culprit` ;
    - `undoes several actions` : score et postes d'avant, même `id` ;
    - `reopens the match when the tenth goal is undone` ;
    - `refuses any action after the tenth goal` ;
    - `keeps whole and never decreasing times` : horloge reculée, `now` décimal, heure avant le coup d'envoi ;
    - limites (`it.each`) : 39/40/49/50 actions ; 6 599 999, 6 600 000, 7 200 000 et 7 200 001 ms ;
    - `accepts a tenth goal as the 50th action` ;
    - `refuses to record after two hours, even once an action is undone` ;
    - `sums up goals, own goals and goals without a scorer` sur l'exemple du contrat, avec A1, A2, B1, B2 pour noms :
      équipe A → A1 × 2, A2 × 8 ; équipe B → A1 × 1 (csc), B1 × 1, B2 × 1, sans buteur × 1 ;
    - les quatre textes de `describeLastAction` ; `getMatchMinute` : 0 → 1, 7 999 → 1, 60 000 → 1,
      60 001 → 2, 673 000 → 12, 7 200 000 → 120.
- [ ] **Étape 3** : vérifier, puis commit `feat(live-match): add the rules of a live match`.

### Tâche 4 : garder la partie

**Fichiers** : créer `keptLiveMatch.ts`, `keptLiveMatchStore.ts`, `useKeptLiveMatch.ts` et leurs tests.

**Interfaces** :

- Utilise : tâche 3.
- `keptLiveMatch.ts` (pur) :
    - `parseKeptLiveMatch(raw: string): KeptLiveMatch | undefined` : `undefined` si JSON invalide, `version` ≠ 1, champ manquant ou de
      mauvais type, joueurs manquants ou en double, ou une règle du contrat violée (équipe du joueur, temps, taille, action après le
      dixième but, échange en 1 contre 1). Les champs inconnus sont retirés ;
    - `startLiveSend(match): KeptLiveMatch | undefined` : depuis `none` ou `live-unknown`, avec un vainqueur → `live-unknown`, sans
      `isScoreOnly` ; sinon `undefined` ;
    - `settleLiveSend(match, previous: LiveMatchDelivery, result: 'refused' | 'unauthorized' | 'unknown'): KeptLiveMatch` :
      `unauthorized` → `previous` ; `unknown` → `live-unknown` ; `refused` → `live-refused`, ou `live-refused-after-unknown` si
      `previous` est `live-unknown` ;
    - `chooseScoreOnly(match)` et `resumeLiveMatch(match)`, `KeptLiveMatch | undefined` : posent ou retirent `isScoreOnly` ;
      `undefined` si `canFinishWithScoreOnly` est faux ;
    - `startScoreSend(match): KeptLiveMatch | undefined` : avec `isScoreOnly`, depuis `none`, `live-refused` ou `score-unknown` →
      `score-unknown` ;
    - `settleScoreSend(match, previous, isCertainRefusal: boolean): KeptLiveMatch` : refus certain → `previous`, sinon
      `score-unknown`.
- `keptLiveMatchStore.ts` : clé `kicker.liveMatch` ;
  `KeptLiveMatchSnapshot = { status: 'none' } | { status: 'unreadable' } | { status: 'kept'; match: KeptLiveMatch; isVolatile: boolean }`.
    - `get(): KeptLiveMatchSnapshot` : même référence tant que le texte gardé ne change pas ;
    - `subscribe(listener): () => void` : écritures de l'onglet et événement `storage` (clé ou `null`) ;
    - `start(match): boolean` : `false` si quelque chose est déjà gardé, illisible compris ;
    - `update(id, change: (match) => KeptLiveMatch | undefined): KeptLiveMatch | undefined` : relit le stockage, applique, écrit ;
      `undefined` et aucune écriture si l'`id` ne correspond pas ou si `change` refuse ;
    - `clear(id?: string)` : sans `id`, efface aussi une partie illisible.
    - Si `localStorage` lève une erreur, la partie vit en mémoire (`isVolatile: true`) et la mémoire l'emporte ; chaque écriture
      réessaie le stockage. Aucune erreur ne remonte.
- `useKeptLiveMatch(): KeptLiveMatchSnapshot`.

- [ ] **Étape 1** : fonctions pures. Tests : aller-retour d'une partie valide ; `it.each` des parties abîmées ci-dessus ; `it.each` de
      toutes les transitions, refus compris (`score-unknown` ne permet plus `startLiveSend` ; `live-unknown` ne permet ni
      `startScoreSend` ni `chooseScoreOnly`).
- [ ] **Étape 2** : store et hook. Tests : `applies an action to what the other tab has written` ; `rerenders when another tab writes`
      (`StorageEvent`) ; `ignores a change meant for another match` ; `does not start over a kept match` ;
      `keeps the match in memory when the storage refuses` (`Storage.prototype.setItem` simulé), puis redevient durable.
- [ ] **Étape 3** : vérifier, puis commit `feat(live-match): keep the live match on the device`.

### Tâche 5 : l'appel d'enregistrement

**Fichiers** : modifier `useMatch.ts`, `apiError.ts`, `SaveFeedback.tsx`, `SaveFeedback.utils.tsx` et leurs tests.

**Interfaces** :

- `useCreateLiveMatch()` : mutation `CreateLiveMatchPayload → Match`, même URL, délai et `networkMode` que `useCreateMatch`. `onSuccess`
  **et** un `409` → `refreshAfterMatchCreated` ; autre échec → `refreshMatchesAfterFailedSave`.
- `isConflictError(error: unknown): boolean` (`409`) ; `isCertainRefusal(error: unknown): boolean` (`400` ou `401`).
- `SaveNotice = SaveOutcome | { type: 'info' }`, accepté par `SaveFeedback` et `getSaveOutcomeText` ; `info` → « Ce match est déjà
  enregistré », lien « Historique », `Alert` de type `info`. `SaveOutcome` ne change pas.

- [ ] **Étape 1** : hook et utilitaires. Tests : `it.each` des statuts pour les deux fonctions.
- [ ] **Étape 2** : `SaveNotice`. Test : `shows a neutral banner with the history link when the match was already saved`.
- [ ] **Étape 3** : vérifier, puis commit `feat(live-match): add the call that saves a live match`.

### Tâche 6 : la page et la composition

**Fichiers** : créer `LiveMatch.tsx`, `.style.tsx`, `.testHelpers.tsx`, `composition/Composition.tsx`, `.style.tsx` ; modifier
`constant.ts`, `routes/index.tsx`, `useMenuItems.tsx`, `NewMatch.tsx`, `routing.md`.

**Interfaces** :

- `ROUTES.LIVE_MATCH = '/live-match'` ; fil d'Ariane et menu « Match en direct », icône `faStopwatch`, juste sous « Nouveau match »,
  pour tous. Route sans `WithProtectionRoute`.
- `LiveMatch` choisit selon `useKeptLiveMatch()` :
    - `none` → `<WithProtectionRoute><Composition /></WithProtectionRoute>` ;
    - `unreadable` → `Result` « La partie gardée sur cet appareil est illisible. » et « Abandonner la partie », avec confirmation,
      puis `clear()` ;
    - `kept` → tâches 7 à 11 ; d'ici là, un simple texte avec le score.
- `Composition` : props `{ initialTeamSize: TeamSize }`. `LiveMatch` garde la dernière taille dans un état, 2 au départ.

- [ ] **Étape 1** : route, menu, fil d'Ariane ; dans `NewMatch`, lien « Noter un match en direct » sous le titre.
- [ ] **Étape 2** : `Composition` : titre `TitleWithoutMargin` « Match en direct », `Form`, `TeamSizePicker`, cases dans deux groupes
      « Équipe A » et « Équipe B », `PlayerPanel`, `usePlayerPlacement`. `slotName` : « Attaquant » et « Défenseur » en 2 contre 2,
      rien en 1 contre 1. Passer à 1 contre 1 vide les cases 2. Largeur : 640 px au plus.
- [ ] **Étape 3** : « Coup d'envoi », toujours actif, collé en bas sur mobile. Case vide → « Veuillez choisir un joueur », focus sur la
      première. Sinon `keptLiveMatchStore.start(...)` avec `crypto.randomUUID()`, `Date.now()`, `user.id` et les noms affichés. Si
      `start` rend `false`, la page montre d'elle-même la partie déjà gardée.
- [ ] **Étape 4** : tests : `asks an anonymous visitor to sign in` et, en `initializing`, pas de « Connexion requise » ;
      `names the slots by position in 2 vs 2 only` ; `shows the missing players and starts nothing` ;
      `starts the match with the chosen attackers` ; `keeps neither token, e-mail, role nor code` (contenu exact de
      `localStorage['kicker.liveMatch']`) ; `offers no kick-off while a match is kept` ;
      `opens on an unreadable match and lets the user abandon it`. Compléter `routes/index.test.tsx` avec `/live-match`.
- [ ] **Étape 5** : vérifier, puis commit `feat(live-match): add the page and the choice of players`.

### Tâche 7 : l'écran de jeu

**Fichiers** : créer `play-screen/`, `team-controls/`, `game-header/`, `useTimeLimit.ts`, `useWakeLock.ts`, `useAbandonLiveMatch.ts` ;
modifier `LiveMatch.tsx`, `AppContent.tsx`, `App.style.tsx`, `routing.md`, `overview.md`. Créer `src/AppContent.test.tsx`.

**Interfaces** :

- `useTimeLimit(match: KeptLiveMatch): LimitLevel` : change au passage de 1 h 50 et de 2 h et au retour sur l'onglet, sans rendu chaque
  seconde.
- `useWakeLock(isActive: boolean): void` : demande `navigator.wakeLock`, relâche à `false` ou au démontage, redemande quand l'onglet
  redevient visible ; absence ou refus ignorés. Un verrou obtenu après le démontage est relâché aussitôt.
- `useAbandonLiveMatch(): (match: KeptLiveMatch, onAbandoned?: () => void) => void` : `modal.confirm` « Abandonner cette partie ? »,
  « Le score et les buts seront perdus. », boutons « Abandonner » (danger) et « Continuer la partie ». Pour `live-unknown`,
  `live-refused-after-unknown` et `score-unknown`, ajoute « Le match est peut-être déjà enregistré : vérifiez l'historique. ».
- `GameHeader` : props `{ match, children?: ReactNode }` ; « Quitter » (vers l'accueil) et un `Dropdown` nommé « Autres actions » avec « Abandonner la
  partie ». La tâche 11 y ajoute le score seul.
- `TeamControls` : props `{ match, team, isLocked, ownGoalTeam?: TeamSide, onAction(action), onAskCulprit(team) }`.
- `PlayScreen` : props `{ match }`, affiché tant que `getWinner` est vide.

- [ ] **Étape 1** : plein écran. Dans `AppContent`, `isLiveMatchFullscreen` = chemin `LIVE_MATCH`, partie `kept`, `delivery` ≠
      `score-unknown`. `Sider`, `Header`, `AppBreadcrumb` et `Footer` ne sont alors pas rendus, par des conditions **dans le même
      retour JSX**. `StyledLayout`, `StyledContent` et `StyledMainContent` reçoivent `isFullscreen` (filtrée) : ni marge, ni bordure,
      hauteur `100dvh`.
- [ ] **Étape 2** : `PlayScreen`, équipe A à gauche, attaquant au-dessus. Les deux colonnes sont nettement séparées : écart de 28 px sur mobile et de 64 px sur PC, avec un trait vertical au milieu (`--ant-color-border`). La moitié basse contient les équipes, dont les zones des
      joueurs prennent la place libre. `touch-action: manipulation`. Contenu centré, 960 px au plus. Le focus va au score à
      l'ouverture ; le score est dans une zone `aria-live="polite"`.
- [ ] **Étape 3** : actions, toutes par `keptLiveMatchStore.update(match.id, (kept) => recordAction(kept, action, Date.now()))`. Noms
      accessibles : « But de Léa M, équipe A, attaquant », « But sans buteur, équipe A », « Contre son camp, équipe A », « Échanger
      les postes, équipe A ». En 1 contre 1, ni poste ni échange, et « Contre son camp » note tout de suite.
      Échange : bouton de 72 px de large et 44 px de haut, coins arrondis (`--ant-border-radius`), icône `faArrowsUpDown`, à cheval sur les deux zones, au centre ; placé à côté des zones dans le
      DOM (jamais un bouton dans un bouton), avec un `Tooltip` au survol. Les noms sont décalés de 18 px à l'opposé pour ne pas
      passer dessous. Il n'est pas affiché pendant le choix du fautif ni une fois la limite atteinte.
- [ ] **Étape 4** : but contre son camp en 2 contre 2 : « Qui a marqué contre son camp ? » ; seuls les deux joueurs de l'équipe et
      « Annuler » restent actifs. Leurs zones se nomment alors « Contre son camp de Tom B ».
- [ ] **Étape 5** : « Annuler » (`undoLastAction`, icône `faRotateLeft`) dans la barre du haut, à gauche de « Autres actions », inactif si
      `canUndo` est faux ; `GameHeader` le reçoit par `children`. Nom accessible : « Annuler : But de Léa M ». La dernière action est un
      texte secondaire centré sous le score, sans bouton ; « Aucune action » au départ. Pendant le choix du fautif, la question prend
      sa place et le même « Annuler » y renonce.
- [ ] **Étape 6** : alertes permanentes, dans la moitié haute. Limite proche et `isVolatile` : `Alert type="error"` avec icône. À 360 × 640 px, le bandeau de limite
      atteinte est serré : les zones des joueurs descendent alors à 64 px pour lui laisser la place. Limite
      atteinte : même `Alert`, en fond plein (`--kicker-negative`, texte `--kicker-negative-on`), avec le bouton de la tâche 11. Autre
      compte : `Alert type="info"`. Textes :
    - 40 actions : « Bientôt 50 actions : au-delà, la partie ne peut plus être notée. » ;
    - 1 h 50 : « Bientôt 2 heures : au-delà, la partie ne peut plus être notée. » ;
    - limite atteinte : « 50 actions notées, c'est le maximum. » ou « 2 heures de jeu, c'est le maximum. » ; buts et échanges
      inactifs ;
    - `isVolatile` : « La partie ne peut pas être gardée sur cet appareil : ne rechargez pas la page. » ;
    - autre compte, si `authState` est `authenticated` et `user.id` ≠ `starterId` : « Partie commencée avec un autre compte. Le match
      sera enregistré au nom du compte connecté. ».
- [ ] **Étape 7** : `useWakeLock` actif dans `PlayScreen` tant que `useTimeLimit` n'est pas `reached`.
- [ ] **Étape 8** : tests de `PlayScreen` et des hooks : `counts two quick taps as two goals` ; `records an own goal for the other team` et
      renoncement ; `swaps the two zones` (sans noter de but) ; échange masqué pendant le choix du fautif et à la limite ; `shows neither position nor swap in 1 vs 1` ; `restores the match after a remount` (score,
      postes, dernière action, temps suivant) ; `stays usable when signed out` ; `warns about another account, never about the same
one` ; avertissement puis blocage aux deux limites ; annuler à 50 actions débloque, pas après 2 heures ; `warns when the storage
refuses` ; écran allumé : demandé, relâché, redemandé, refusé, coupé à 2 heures ; abandon confirmé et annulé.
- [ ] **Étape 9** : tests d'`AppContent` : `hides the shell while a match is played` ; `keeps the shell on the choice of players` ;
      `does not remount the page at kick-off`.
- [ ] **Étape 10** : docs : `routing.md` et `overview.md` décrivent le plein écran selon l'état. Vérifier, puis commit
      `feat(live-match): add the full-screen game`.

### Tâche 8 : le bilan

**Fichiers** : créer `match-summary/MatchSummary.tsx`, `.style.tsx`, `.test.tsx` ; modifier `LiveMatch.tsx`.

**Interfaces** :

- `MatchSummary` : props `{ match, isSending: boolean, isSessionRefused: boolean, onSend: () => void }`, affiché dès que `getWinner` est
  défini. `LiveMatch` passe un `onSend` sans effet jusqu'à la tâche 9.

- [ ] **Étape 1** : `GameHeader`, titre « Bilan de la partie » (reçoit le focus à l'affichage), score, puis les buteurs comme un
      résultat de foot : deux colonnes séparées comme dans l'écran de jeu, sur mobile aussi, une ligne par buteur, « Léa M 6× » suivi de
      l'icône `faFutbol`. Un but contre son camp ajoute « (csc) » avant le nombre (« Tom B (csc) 1× »), pour aligner tous les ballons à droite. Si le nom ne laisse pas la place (« Maximilien B » avec un csc), il garde sa ligne entière et « (csc) 1× » passe dessous, toujours calé à droite ; jamais de nom coupé. Le csc est du côté de l'équipe qui gagne le but. « Sans buteur » en dernier. Un
      joueur sans but n'apparaît pas ; équipe à 0 : « Aucun but ». Nom accessible : « 6 buts » ou « 1 but contre son camp ». Alerte `isVolatile` de la tâche 7. Avertissement d'autre compte ; pour `live-unknown`, sa
      seconde phrase devient « Le match est peut-être déjà enregistré au nom du premier compte. ».
- [ ] **Étape 2** : actions selon `delivery` ; tout est inactif pendant `isSending`, `GameHeader` sauf « Quitter » compris :

| `delivery`                   | Texte                                                                                                                                  | Actions                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `none`                       | —                                                                                                                                      | « Enregistrer », « Annuler le dernier but »                                   |
| `live-unknown`               | « Pas de réponse claire du serveur. La partie est gardée sur cet appareil. »                                                           | « Renvoyer », « Abandonner la partie »                                        |
| `live-refused`               | « Le détail de la partie est refusé. »                                                                                                 | « Annuler le dernier but », « Abandonner la partie » (score seul en tâche 11) |
| `live-refused-after-unknown` | « Le détail de la partie est refusé. Un envoi précédent est peut-être enregistré : vérifiez l'historique, puis abandonnez la partie. » | lien « Historique », « Abandonner la partie »                                 |

- [ ] **Étape 3** : à la place de « Enregistrer » ou « Renvoyer » : « Se connecter » (`login()`) si `anonymous` ou `isSessionRefused` ;
      bouton en chargement si `initializing`. Avec `isSessionRefused` : « Reconnectez-vous, puis enregistrez le match. ».
- [ ] **Étape 4** : si `useTimeLimit` est `reached` et que l'annulation est possible : « Les 2 heures sont passées : si vous annulez le
      dernier but, vous ne pourrez plus en noter. ».
- [ ] **Étape 5** : tests : `lists the scorers of the example of the contract`, csc compris ; `shows no goal for a team at 0` ; `focuses the title, not the save button` ;
      `sends nothing by itself` ; `goes back to the game when the last goal is undone` ; chaque ligne du tableau ; connexion ; autre
      compte dans les deux variantes ; avertissement des 2 heures.
- [ ] **Étape 6** : vérifier, puis commit `feat(live-match): add the summary of the match`.

### Tâche 9 : l'envoi

**Fichiers** : créer `useSendLiveMatch.ts`, `LiveMatch.utils.tsx` et leurs tests ; modifier `LiveMatch.tsx`.

**Interfaces** :

- `getLiveSaveFailure(error: unknown): 'already-saved' | 'refused' | 'unauthorized' | 'unknown'` : `409`, `400`, `401`, tout le reste.
- `useSendLiveMatch(): { send(match): Promise<LiveSendResult | undefined>; isSending: boolean }`, avec
  `LiveSendResult = { type: 'saved'; notice: SaveNotice; labels: Map<string, string> } | { type: 'failed'; failure: 'refused' | 'unauthorized' | 'unknown' }`.
  Appelé dans `LiveMatch`, qui reste monté quand la partie disparaît.

- [ ] **Étape 1** : `send`, dans cet ordre : verrou `useRef` ; si `delivery` est `none`, `useConfirmSimilarMatch`, et `undefined` si on
      renonce ; lire `delivery` dans le store, puis `update(id, startLiveSend)` ; si refusé, `undefined` ; construire le corps à partir
      de la partie **rendue par le store** ; envoyer. `201` ou `409` → `clear(id)` ; sinon `update(id, settleLiveSend)`.
- [ ] **Étape 2** : dans `LiveMatch` : bandeau `SaveFeedback` dans `PageAlert`, au-dessus de la composition vide ; il se ferme au coup
      d'envoi suivant. La taille de la partie envoyée devient `initialTeamSize`. Page quittée → `message` avec le même texte, ou celui
      de `live-unknown` en cas d'échec incertain.
- [ ] **Étape 3** : tests, `api.post` simulé : `it.each` du tableau des réponses du brief (`201`, `409`, `400`, `401`, réseau, délai,
      `429`, `500`) → partie effacée, gardée ou verrouillée, et texte affiché ; `400` après un envoi sans réponse ;
      `resends with the same id, without checking similar matches` ; `sends once on a double tap` ;
      `refreshes the data after a 409` ; `is locked when the page reloads during the request` ;
      `leaves a newer match alone when a late response arrives` ; `tells the result after leaving the page` ;
      `sends after signing in again` ; `keeps the team size` ; le message de l'API n'apparaît nulle part, console comprise.
- [ ] **Étape 4** : vérifier, puis commit `feat(live-match): send the match once and handle every answer`.

### Tâche 10 : le rappel

**Fichiers** : créer `live-match-reminder/`, `marquee-text/` ; modifier `SaveFeedback.tsx`, `SaveFeedback.style.tsx`, `Dashboard.tsx`,
`NewMatch.tsx`, `docs/tech-debt.md` (l'écart accepté du texte défilant cite `MarqueeText` et le rappel). Créer `Dashboard.test.tsx` s'il n'existe pas.

**Interfaces** :

- `LiveMatchReminder` : props `{ onAbandoned?: () => void }`. Rien si aucune partie `kept`. Sinon, dans `PageAlert`, un
  `Alert banner type="info"` sans croix : « Match en direct non enregistré, 6 - 4 ». Mêmes marges, arrondi et hauteur de 44 px que
  `SaveFeedbackAlert`, mais sans `position: sticky`. L'action reste fixe à droite, hors du texte qui défile.
- `MarqueeText` : props `{ children: string }`. Reprend tel quel le défilement de `SaveFeedback` : 12 s, copie `aria-hidden`, pause au
  survol et au toucher, texte fixe si les animations sont réduites.

- [ ] **Étape 1** : extraire `MarqueeText` de `SaveFeedback` sans changer son rendu ; ses tests existants passent sans modification.
- [ ] **Étape 2** : sous `md`, le texte du rappel passe par `MarqueeText` ; au-dessus, il est fixe. Action « Reprendre » : `update(id, resumeLiveMatch)`, puis `/live-match`. Pour `score-unknown` : « Finir
      l'enregistrement » vers `/new-match` ; sur `/new-match` même, « Abandonner la partie » (`useAbandonLiveMatch`).
- [ ] **Étape 3** : le rendre en premier dans les deux pages. Dans `NewMatch`, une saisie ordinaire ne touche pas à la partie gardée.
- [ ] **Étape 4** : tests : visible sans connexion et sans nom de joueur ; les trois actions ; disparaît quand la partie est effacée ;
      présent sur les deux pages ; `leaves the kept match alone when another match is saved` ;
      le texte n'est annoncé qu'une fois (copie `aria-hidden`).
- [ ] **Étape 5** : vérifier, puis commit `feat(live-match): remind of a match not saved yet`.

### Tâche 11 : enregistrer uniquement le score final

**Fichiers** : modifier `NewMatch.tsx`, `NewMatch.utils.tsx`, `useSubmitMatch.tsx`, `SaveFeedback.utils.tsx`, `GameHeader`, `PlayScreen`,
`MatchSummary`, `LiveMatch.tsx` ; créer `pending-score/PendingScore.tsx`, `P/hooks/useFinishWithScoreOnly.ts`.

**Interfaces** :

- `useFinishWithScoreOnly(): (match: KeptLiveMatch) => void` : `modal.confirm` « Enregistrer uniquement le score final ? », « Le détail des buts sera perdu. Vous pourrez vérifier le score avant de l’enregistrer. », boutons « Continuer » et « Annuler » ; puis `update(id, chooseScoreOnly)` et `/new-match`.
- `getPrefilledValues(match: KeptLiveMatch): MatchFormValues` dans `NewMatch.utils.tsx` : taille, joueurs, et scores seulement si une
  équipe a 10.
- `useSubmitMatch(labels, scoreOnlyMatchId?: string)`. Nouvelle cause `'live-match-changed'` : « La partie a changé dans un autre
  onglet. Rechargez la page. ».

- [ ] **Étape 1** : proposer « Enregistrer uniquement le score final » dans `GameHeader` si `canFinishWithScoreOnly`, et en bouton visible à une limite
      atteinte et dans le bilan `live-refused`.
- [ ] **Étape 2** : `NewMatch` lit la partie **au montage** ; avec `isScoreOnly`, il part de `getPrefilledValues` et des noms gardés. Une
      fois la liste des joueurs chargée depuis le montage, un joueur absent des choix est retiré. Le dernier score noté est rappelé par
      `LiveMatchReminder`.
- [ ] **Étape 3** : `useSubmitMatch` avec `scoreOnlyMatchId` : après la vérification de match similaire et juste avant l'envoi,
      `update(id, startScoreSend)` ; refusé → cause `live-match-changed`, rien n'est envoyé. Succès → `clear(id)`. Échec →
      `settleScoreSend` avec `isCertainRefusal(error)` ; s'il est incertain, cause `no-response`.
- [ ] **Étape 4** : après un succès ou un abandon, `NewMatch` redevient une saisie ordinaire et vide.
- [ ] **Étape 5** : `PendingScore`, affiché par `LiveMatch` pour `score-unknown`, dans la page habituelle : « Le score final a été envoyé
      sans réponse claire. Vérifiez l'historique avant de le renvoyer. », lien « Historique », « Finir l'enregistrement »,
      « Abandonner la partie ».
- [ ] **Étape 6** : tests : `getPrefilledValues` à 6 - 4, à 10 - 4 et en 1 contre 1 ; préremplissage sans rien dans l'URL, encore là après
      un remontage ; « Reprendre » retrouve la partie ; joueur supprimé à choisir de nouveau ; `201` efface ; `400`, `401` et code
      refusé laissent la partie reprenable ; réseau, `429` et `500` la verrouillent, remontage compris, et `/live-match` ne montre
      alors ni but ni envoi ; `sends nothing when the live match was sent from another tab` ; score seul absent après un envoi en
      direct sans réponse ; avec code d'accès, le code n'est pas gardé.
- [ ] **Étape 7** : vérifier : les tests existants de `N/` prouvent que la saisie classique envoie le même corps. Commit
      `feat(live-match): finish with the score alone`.

### Tâche 12 : parcours complets et documentation

**Fichiers** : créer `P/LiveMatch.test.tsx` (parcours), `docs/architecture/live-match.md` ; modifier `docs/architecture/README.md`,
`docs/tech-debt.md`.

- [ ] **Étape 1** : tests de parcours, page et store réels, API simulée : un 2 contre 2 complet (composition, buts, échange, but contre son
      camp, annulation, bilan, envoi, bandeau) avec le corps envoyé vérifié ; un 1 contre 1 complet ; une partie jouée au clavier seul
      (Tab, Entrée, Espace).
- [ ] **Étape 2** : `live-match.md`, moins de 200 lignes : fichiers clés, partie gardée, états de `delivery` et leurs transitions, onglets,
      plein écran, score seul. L'ajouter au sommaire avec sa ligne « À lire si ».
- [ ] **Étape 3** : `tech-debt.md` : étendre l'écart accepté sur les textes d'erreur au match en direct. Vérifier que le glossaire et la
      doc des tâches 1, 6 et 7 sont à jour.
- [ ] **Étape 4** : vérifier, puis commit `test(live-match): cover full matches and document the feature`.

Restent à la phase Vérifier, avec les services locaux : les critères « navigateur » du brief, la lecture SQL du déroulé, la tenue de
l'écran à 360 × 640 px et 1280 px dans les deux thèmes, et la veille du PC (checklist de l'utilisateur).

## Corrections après vérification

Problèmes trouvés à la phase Vérifier ([4-verification.md](4-verification.md), section **Revue de code**). Les contraintes globales
s'appliquent. Chaque tâche commence par le test qui échoue.

### Tâche 13 : ne pas effacer la partie gardée quand un autre match est enregistré

**Fichiers** : modifier `N/hooks/useSubmitMatch.tsx`, `N/NewMatch.tsx`, `N/NewMatch.utils.tsx`, `docs/architecture/live-match.md`.

**Interfaces** :

- `hasSamePlayers(match: KeptLiveMatch, payload: CreateMatchPayload): boolean` dans `NewMatch.utils.tsx` : mêmes joueurs dans chaque
  équipe, sans tenir compte de l'ordre dans l'équipe.
- Avec une partie préremplie et des joueurs différents, une fenêtre demande, avant la recherche d'un match similaire : « Ce match
  remplace-t-il la partie en direct ? ». « Remplacer la partie » → score seul, comme aujourd'hui ; « C'est un autre match » → saisie
  ordinaire : la partie gardée n'est ni verrouillée ni effacée, quelle que soit la réponse. Échap et la croix n'envoient rien.

- [ ] **Étape 1** : tests : `asks before another match replaces the kept one` ; `leaves the kept match alone when it is another match`
      (succès et échec réseau) ; `ends the kept match when the match replaces it` ; `sends nothing when the question is closed` ;
      `asks nothing when the players are the same`, postes échangés compris ; `it.each` de `hasSamePlayers`.
- [ ] **Étape 2** : fonction, fenêtre et envoi. Une seule fenêtre à la fois sur un double appui (le verrou est pris avant).
- [ ] **Étape 3** : décrire la question dans `live-match.md`. Vérifier, puis commit
      `fix(live-match): keep the live match when another match is saved`.

### Tâche 14 : garder les joueurs choisis sans connexion

**Fichiers** : modifier `P/LiveMatch.tsx`, `P/LiveMatch.test.tsx`.

- [ ] **Étape 1** : test : `gives the chosen players back to an anonymous visitor` (« Score final » → « En direct » → « Score final »).
- [ ] **Étape 2** : quand `Composition` n'est pas affichée, `getDraft` rend le brouillon reçu (`useMatchDraft()`).
- [ ] **Étape 3** : vérifier, puis commit `fix(live-match): keep the chosen players when signed out`.

### Tâche 15 : pas de coup d'envoi sans le nom des joueurs

**Fichiers** : modifier `P/components/composition/Composition.tsx`, `Composition.test.tsx`.

- [ ] **Étape 1** : tests : `waits for the names before the kick-off` ; `asks to choose again a player whose name could not be loaded`.
- [ ] **Étape 2** : « Coup d'envoi » est en chargement tant qu'un joueur choisi n'a pas de nom et que les listes se chargent. Listes
      arrivées ou en échec sans ce nom : erreur sur la case, « Joueur introuvable, choisissez-le de nouveau ». Supprimer le repli
      `Joueur N`.
- [ ] **Étape 3** : vérifier, puis commit `fix(live-match): wait for the player names before the kick-off`.

### Tâche 16 : ne pas remettre les joueurs d'un match enregistré

**Fichiers** : modifier `N/NewMatch.tsx`, `N/NewMatch.saving.test.tsx`.

- [ ] **Étape 1** : test : `stays empty after a reload once the match is saved`, page ouverte par l'onglet « Score final ».
- [ ] **Étape 2** : dans `emptyEntry`, retirer le brouillon de l'état du routeur, comme `Composition` au coup d'envoi.
- [ ] **Étape 3** : vérifier, puis commit `fix(new-match): forget the chosen players once the match is saved`.

## Corrections après la deuxième vérification

Problèmes trouvés à la deuxième phase Vérifier ([4-verification.md](4-verification.md)). Les contraintes globales s'appliquent. Chaque
tâche de code commence par le test qui échoue.

### Tâche 17 : placer les joueurs d'après le formulaire, pas la valeur observée

`npm test` échoue par intermittence dans la préparation de `NewMatch.saving.test.tsx` et `NewMatch.test.tsx`. Cause prouvée : antd transmet
`Form.useWatch` en différé (`MessageChannel`). Si le message arrive après l'appui sur le premier joueur, `selectPlayer` se croit encore en 2 contre 2,
place le second joueur en `playerA2` et laisse le panneau ouvert.

**Fichiers** : modifier `src/hooks/usePlayerPlacement.ts`, `N/NewMatch.tsx`, `P/components/composition/Composition.tsx` ; créer
`src/hooks/usePlayerPlacement.test.ts`.

**Interfaces** : `usePlayerPlacement(form, onChanged?)`, sans paramètre `teamSize` ; `getFieldsValue` rend
`PlacedPlayers & { teamSize: TeamSize }`, et `selectPlayer` y lit la taille.

- [ ] **Étape 1** : tests : `moves to the other team when the form has just switched to 1 vs 1` et `closes the panel after the second player of a 1 vs 1`
      (formulaire simulé, taille changée sans nouveau rendu) ; dans `NewMatch.test.tsx`, `places both players of a 1 vs 1 when the watched values are late`
      (`MessageChannel` remplacé par une version retardée de 300 ms).
- [ ] **Étape 2** : lire `teamSize` dans `form.getFieldsValue()` et retirer le paramètre chez les deux appelants.
- [ ] **Étape 3** : vérifier, avec `npm test` lancé **trois fois** de suite sans échec, puis commit
      `fix(new-match): place players from the form, not from late values`.

### Tâche 18 : aucun bouton n'a le focus dans « Ce match remplace-t-il la partie en direct ? »

`focusable: { autoFocusButton: null }` est sans effet dans antd 6.7.2, qui retombe sur le bouton principal : un double appui sur Entrée répond « C'est un autre
match ». La décision « Tâche 13 : aucun bouton n'a le focus » du journal était donc fausse.

**Fichiers** : modifier `N/hooks/useAskReplacesLiveMatch.tsx`, `N/NewMatch.scoreOnly.test.tsx`.

- [ ] **Étape 1** : test : `does not answer the question when Enter is pressed twice` (aucun bouton n'a le focus, rien n'est envoyé).
- [ ] **Étape 2** : remplacer `<OkBtn />` par un `Button type="primary"` qui résout `false` puis ferme la fenêtre, comme son voisin ; retirer
      `focusable`, `okText` et `onOk`.
- [ ] **Étape 3** : vérifier, puis commit `fix(live-match): leave the replacement question unanswered on a double Enter`.

### Tâche 19 : garder le score en attente après l'enregistrement d'un autre match

En `score-unknown`, après « C'est un autre match », la saisie se vide et le rappel ne propose plus que « Abandonner la partie ». Le brief demande de
pouvoir renvoyer le score seul.

**Fichiers** : modifier `N/NewMatch.tsx`, `N/NewMatch.scoreOnly.test.tsx`, `docs/architecture/live-match.md`.

- [ ] **Étape 1** : tests : `brings the pending score back once another match is saved` (joueurs de la partie remis, bandeau de succès affiché) ;
      `empties the entry once the match has replaced the live match`.
- [ ] **Étape 2** : après un succès, si la partie préremplie est toujours gardée avec `isScoreOnly`, remettre `getPrefilledValues`, comme le fait un
      rechargement ; sinon vider la saisie, comme aujourd'hui.
- [ ] **Étape 3** : le décrire dans `live-match.md`. Vérifier, puis commit
      `fix(new-match): bring the pending score back after another match`.

### Tâche 20 : ne pas changer de page quand l'abandon est confirmé après « Retour »

La fenêtre d'abandon reste ouverte après « Retour ». La confirmer appelle `emptyEntry`, qui navigue vers « Nouveau match » depuis n'importe quelle page.

**Fichiers** : modifier `N/NewMatch.tsx`, `N/NewMatch.scoreOnly.test.tsx`.

- [ ] **Étape 1** : test : `stays on the current page when the loss is confirmed after leaving`.
- [ ] **Étape 2** : dans `handleAbandoned`, ne rien faire si la page n'est plus affichée (`isDisplayed`).
- [ ] **Étape 3** : vérifier, puis commit `fix(new-match): stay on the page when a late abandon is confirmed`.

### Tâche 21 : pas de session rouverte juste après « Déconnexion »

`logout` efface la session, puis attend le serveur jusqu'à 3 s. Un renouvellement déjà parti peut se terminer pendant cette attente et enregistrer un nouvel
utilisateur. Trouvé à la lecture, pas reproduit.

**Fichiers** : modifier `src/auth/client.ts`, `src/auth/client.test.ts`.

- [ ] **Étape 1** : test : `stays signed out when a renewal ends during the logout`.
- [ ] **Étape 2** : effacer de nouveau la session après le `Promise.allSettled`.
- [ ] **Étape 3** : vérifier, puis commit `fix(auth): stay signed out when a renewal ends during the logout`.

### Tâche 22 : media queries

Choix de l'utilisateur : corriger le seuil de 767 px, documenter celui de 359 px.

**Fichiers** : modifier `src/components/player-panel/components/player-panel-steps/PlayerPanelSteps.tsx`, `.style.tsx`,
`docs/conventions/styling.md`, `docs/architecture/styling.md`.

- [ ] **Étape 1** : remplacer `@media (max-width: 767px)` de `PlayerPanelStepLabel` par une prop filtrée `isMobile`, lue avec `useBreakpoint`.
- [ ] **Étape 2** : dans `conventions/styling.md`, écrire l'exception : `@media (max-width: 359px)` est permis pour les plus petits téléphones, car antd n'a
      pas de seuil sous `sm`. Corriger « Il n'y a pas de media queries » dans `architecture/styling.md`.
- [ ] **Étape 3** : vérifier, puis commit `refactor(player-panel): read the phone breakpoint from antd`.

## Corrections après la troisième vérification

Problèmes G, H et I de [4-verification.md](4-verification.md) ; l'utilisateur a choisi de corriger les trois. Les contraintes globales s'appliquent.
Chaque tâche commence par le test qui échoue, sauf la tâche 25, qui est un changement de style.

### Tâche 23 : un double appui sur le dixième but ne touche pas les boutons du bilan

Le bilan remplace l'écran de jeu dès le premier appui. Le second appui tombe, au même endroit, sur « Enregistrer » (le match part sans que le bilan ait
été lu), « Annuler le dernier but » (le dixième but disparaît sans message) ou « Se connecter » (la page est quittée).

**Fichiers** : modifier `P/components/match-summary/MatchSummary.tsx`, `MatchSummary.test.tsx`, `P/LiveMatch.test.tsx`,
`docs/architecture/live-match.md`.

- **Règle** : pendant les 500 ms qui suivent l'affichage du bilan, un appui sur ses boutons du bas ne fait rien. Les boutons gardent leur aspect : ni
  grisés, ni en chargement, pour ne pas clignoter.
- **Mesure** : `performance.now()`, lu dans un effet au montage puis dans le clic. Pas `Date.now()`, qui peut reculer, ni un double-clic détecté par
  `event.detail`, que tous les téléphones ne donnent pas.
- **Q17 du brief** (« aucun toucher ignoré ») vise les buts et ne change pas : au dixième but, plus rien ne se note.

- [ ] **Étape 1** : tests : `sends nothing when the tenth goal is pressed twice` et `keeps the tenth goal when it is pressed twice` (second appui immédiat
      sur « Enregistrer », puis sur « Annuler le dernier but ») ; `sends the match once the summary has been there for a while`.
- [ ] **Étape 2** : la garde. Les tests qui appuient sur un bouton du bilan dès son affichage doivent d'abord laisser passer ce délai, par une seule
      aide dans `LiveMatch.testHelpers.tsx`, sans attente réelle de 500 ms par test.
- [ ] **Étape 3** : le décrire dans `live-match.md`. Vérifier, et refaire le double appui dans le navigateur, en 360 × 640 avec un puis deux buteurs, et
      en 1280 × 800. Puis commit `fix(live-match): ignore a double tap on the tenth goal`.

### Tâche 24 : un double Entrée laisse la question de remplacement ouverte

Dans un vrai navigateur, antd met le focus sur le premier élément qui peut le recevoir : la croix. Le second Entrée ferme donc la fenêtre, et l'utilisateur
ne voit rien se passer. jsdom ne place pas ce focus, d'où un test qui passait.

**Fichiers** : modifier `N/hooks/useAskReplacesLiveMatch.tsx`, `N/NewMatch.scoreOnly.test.tsx`.

- [ ] **Étape 1** : dans `does not answer the question when Enter is pressed twice`, vérifier en plus que le texte de la question a le focus et que la
      fenêtre est encore ouverte après le second Entrée.
- [ ] **Étape 2** : donner le focus au texte de la fenêtre à son ouverture (`tabIndex={-1}`), comme au titre du bilan. Tab mène ensuite aux boutons.
- [ ] **Étape 3** : vérifier, et refaire le double Entrée, Tab puis Échap **dans le navigateur** : le test seul ne suffit pas ici. Puis commit
      `fix(new-match): keep the replacement question open on a double Enter`.

### Tâche 25 : la croix ne recouvre plus le titre de « Reprendre la partie en cours ? »

À 360 px, le titre finit à 320 px et la croix commence à 316 px.

**Fichiers** : modifier `src/hooks/useOpenLiveMatch.tsx` ; créer `src/hooks/useOpenLiveMatch.style.tsx`.

- [ ] **Étape 1** : réserver la place de la croix à droite du titre, avec un token d'antd ; le titre passe à la ligne s'il le faut. Contrôler aussi, à
      360 px, « Ce match remplace-t-il la partie en direct ? », l'autre fenêtre avec une croix.
- [ ] **Étape 2** : vérifier, avec une capture à 360 px, puis commit `fix(live-match): keep the cross off the title of the resume dialog`.

## Corrections après la quatrième vérification

Constats J, K et L de [4-verification.md](4-verification.md) ; l'utilisateur a choisi de corriger les trois. Les contraintes globales s'appliquent.
Chaque tâche commence par le test qui échoue.

### Tâche 26 : un double appui juste avant l'écran de jeu ne note pas de but

L'écran de jeu remplace la page dès le premier appui sur « Coup d'envoi », « Annuler le dernier but » ou « Reprendre ». Le second appui tombe, au même
endroit, sur une case : un but est noté sans que personne n'ait marqué.

**Fichiers** : créer `P/hooks/useIgnoreDoubleTap.ts` ; modifier `P/components/match-summary/MatchSummary.tsx`, `P/components/play-screen/PlayScreen.tsx`,
`P/LiveMatch.testHelpers.tsx`, `P/LiveMatch.test.tsx`, `PlayScreen.test.tsx` et les tests qui utilisent l'aide, `docs/architecture/live-match.md`.

- **Règle** : la garde de 500 ms de la tâche 23 devient un hook de la page. Elle est posée une fois sur les deux colonnes de l'écran de jeu
  (`onClickCapture` sur `TeamColumns`) et reste où elle est dans le bilan. « Quitter », « Annuler » et le menu répondent tout de suite.
- **Q17 du brief** (« aucun toucher ignoré ») ne change pas : la garde ne court qu'à l'affichage de l'écran, où personne ne marque. Deux touchers
  rapprochés en cours de jeu restent deux buts.

- [ ] **Étape 1** : tests dans `LiveMatch.test.tsx` : `starts at 0 - 0 when the kick-off is pressed twice` et `only undoes the tenth goal when the button is
  pressed twice` (second appui immédiat sur une case) ; `counts a goal once the game has been there for a while`.
- [ ] **Étape 2** : le hook, et son usage aux deux endroits. `skipSummaryDelay` devient `skipDoubleTapDelay` ; les tests qui notent un but dès
      l'affichage l'appellent d'abord.
- [ ] **Étape 3** : `live-match.md`. Vérifier, refaire dans le navigateur les départs du constat J et « Reprendre », puis commit
      `fix(live-match): ignore a double tap that opens the game`.

### Tâche 27 : le bilan dit que le serveur est injoignable

Tant que la session se vérifie, « Enregistrer » est en chargement. Pendant une panne, cela dure sans un mot.

**Fichiers** : créer `src/hooks/useServerUnreachable.ts` ; modifier `src/components/withProtectionRoute/WithProtectionRoute.tsx`,
`P/components/match-summary/MatchSummary.tsx`, `MatchSummary.test.tsx`, `docs/architecture/live-match.md`, `docs/tech-debt.md`.

- **Règle** : quand la session se vérifie depuis 5 s et que le bouton d'envoi est affiché, le bilan montre l'alerte « Serveur injoignable, nouvel essai en
  cours ». Elle disparaît dès que le serveur répond. Le délai est celui de `WithProtectionRoute`, partagé par le hook.
- **Hors périmètre** : « Nouveau match » a le même défaut, antérieur à la branche ; l'inscrire en dette.

- [ ] **Étape 1** : test `says that the server is unreachable when the session takes too long` : rien avant 5 s, l'alerte après.
- [ ] **Étape 2** : le hook et l'alerte ; `WithProtectionRoute` garde son comportement et ses tests.
- [ ] **Étape 3** : doc et dette. Vérifier, refaire la panne dans le navigateur (backend en pause, puis relancé), puis commit
      `fix(live-match): say that the server is unreachable on the summary`.

### Tâche 28 : un double Entrée n'efface pas une partie illisible

antd met le focus sur « Abandonner » à l'ouverture de la fenêtre ; le second Entrée confirme.

**Fichiers** : modifier `P/LiveMatch.tsx`, `P/LiveMatch.test.tsx`.

- [ ] **Étape 1** : test `keeps an unreadable match when Enter is pressed twice`.
- [ ] **Étape 2** : `focusable: { autoFocusButton: 'cancel' }`, comme dans `useAbandonLiveMatch`.
- [ ] **Étape 3** : vérifier, refaire le double Entrée dans le navigateur, puis commit
      `fix(live-match): keep an unreadable match on a double Enter`.
