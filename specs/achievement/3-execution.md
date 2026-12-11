# Journal d'exécution : Succès sur la fiche joueur

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

Une ligne par tâche, ajoutée quand la tâche est faite. Une tâche absente n'est pas faite.

- **Tâche 1** : faite. Commit `feat(season): add shared UTC current season helper`. Vérification :
  `npx vitest run src/utils/currentSeason.test.ts` (11 tests, dont le contrôle du fuseau `Europe/Paris`), lint
  (0 erreur), build, `npm test` ok.
- **Tâche 2** : faite. Commit `feat(achievement): add player achievements query`. Vérification :
  `npx vitest run src/utils/apiError.test.ts` (8 tests), lint (0 erreur), build, `npm test` ok.
- **Tâche 3** : faite. Commit `fix(api): invalidate stats and achievements after match mutations`. Vérification :
  `grep "queryKey: \['"` sur `useStats.ts` et `useMatch.ts` sans résultat, lint (0 erreur), build, `npm test` ok
  (`SeasonStats.test.tsx` vert).
- **Tâche 4** : faite. Commit `fix(feedback): report ELO recalculation outcome and align texts`. Vérification :
  `grep -rni "succès" src` sans résultat, lint (0 erreur ; 2 avertissements `quotes` ajoutés sur les chaînes avec
  apostrophe de `Logged.tsx`, conflit ESLint/Prettier déjà en dette « Outillage »), build, `npm test` ok.
- **Tâche 5** : faite. Commit `fix(player): validate player id and handle stats errors and empty players`.
  Vérification : `npx vitest run src/modules/player` (14 tests), lint (0 erreur), build, `npm test` ok ; aucun nouveau
  `style={{}}` dans `Player.tsx` (8 avant, 8 après).
- **Tâche 6** : faite. Commit `feat(achievement): add achievement catalogue and display rules`. Vérification :
  `npx vitest run src/modules/player/components/achievement-section` (37 tests), lint (0 erreur ; 5 avertissements
  `quotes` sur des chaînes avec apostrophe, dette « Outillage »), build, `npm test` ok.

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

- **Tâche 4** : sous-titre de `PartnerList` écrit en interpolation JSX (`Au moins {MINIMUM_GAME_WITH_PLAYER} matchs…`)
  plutôt qu'en gabarit de chaîne ; Prettier coupait le gabarit sur trois lignes, et le texte rendu est identique ;
  aucun coût.
- **Tâche 6** : `ACHIEVEMENT_CODES` et `AchievementCode` vivent dans `src/types/PlayerAchievement.type.ts`, pas dans
  `AchievementSection.utils.tsx`. Dans un `.tsx`, `react-refresh/only-export-components` (0.4.26) prend un export en
  SCREAMING_SNAKE_CASE initialisé par `[...] as const` pour un composant, puis signale tous les autres exports du
  fichier (5 erreurs). Le fichier de types suit le précédent de `UserRole` (`User.type.ts`) sans désactiver de règle.
  La tâche 8 importe ces deux noms depuis le fichier de types, et un ré-export depuis le `.utils.tsx` relancerait
  l'erreur. Si c'est faux, il suffit de les redéplacer.

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code :

## Bilan

À remplir quand toutes les tâches sont faites : ce qui a été construit en trois lignes, et ce que la vérification doit
regarder en priorité.
