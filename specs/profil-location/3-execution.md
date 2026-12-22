# Journal d'exécution : le compte en bas du menu vertical

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

Une ligne par tâche, ajoutée quand la tâche est faite. Une tâche absente n'est pas faite.

- **Tâche 1** : faite. Commit `feat(account): add account name, initial and role label helpers`. Vérification : lint,
  build et tests ok.
- **Tâche 2** : faite. Commit `fix(auth): keep the session initializing during the login callback`. Vérification : lint,
  build et tests ok.
- **Tâche 3** : faite. Commit `feat(account): add the shared account menu`. Vérification : lint, build et tests ok.

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

- **Tâche 2** : `loadCurrentProfile` lit `globalThis.location.search`, pas `useLocation` ; la lecture se fait dans une
  fonction asynchrone, hors du rendu, et le plan pose l'URL de test par `window.history` ; si c'est faux, il suffit de
  passer `search` à la fonction.
- **Tâche 3** : `ResizeObserver` simulé dans `src/test/setup.ts`, et noté dans `testing.md` ; `Avatar` d'antd en a
  besoin et jsdom ne l'a pas ; aucun effet hors des tests.
- **Tâche 3** : animations antd coupées dans `AccountMenu.test.tsx` ; jsdom ne termine jamais l'animation de fermeture,
  la modale resterait dans le DOM ; l'animation réelle se vérifie dans le navigateur.

## Raccourcis

- Aucun.

## Bilan

À remplir quand toutes les tâches sont faites.
