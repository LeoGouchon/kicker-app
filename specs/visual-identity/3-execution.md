# Journal d'exécution : nouvelle identité visuelle

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

Une ligne par tâche, ajoutée quand la tâche est faite. Une tâche absente n'est pas faite.

- **Tâche 1** : faite. Commit `feat(theme): add WCAG contrast and sRGB mix helpers`. Vérification :
  `npx vitest run src/utils/contrast.test.ts` (9 tests, `#e6f2e4` sur `#13251a` = 13,91), lint (0 erreur, 32
  avertissements existants), build, `npm test` ok (244 tests, 2 ignorés déjà en dette).

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

- **Général** : la maquette non commitée (`theme.ts`, `theme.test.ts`, `ThemeProvider.tsx`, `main.tsx`,
  `package.json`, `package-lock.json`, styles de l'habillage et de l'accueil) est commitée avec la tâche qui la
  reprend : tâche 2 (`theme.ts` et son test), tâche 3 (`ThemeProvider`, `main.tsx`, dépendances Fontsource), tâche 5
  (habillage), tâche 14 (accueil). Les sous-agents ne commitent pas : chaque commit est fait à la main, fichier par
  fichier, pour ne pas embarquer la maquette d'une tâche suivante ; un commit intermédiaire peut donc ne pas compiler
  seul, seul l'état de la branche après chaque tâche est prouvé.

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code :

## Bilan

À remplir quand toutes les tâches sont faites.
