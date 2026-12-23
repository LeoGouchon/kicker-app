# Rapport de vérification : éclaircir le vert forêt en thème clair

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...6bff620`

## Verdict

Prêt pour la PR : rapport validé par l'utilisateur le 2026-12-23.

## Preuves automatiques

| Commande        | Résultat                                      |
| --------------- | --------------------------------------------- |
| `npm run lint`  | exit 0 : 0 erreur, 43 avertissements          |
| `npm run build` | exit 0                                        |
| `npm test`      | exit 0 : 546 tests passés, 2 ignorés, 0 échec |

## Critères d'acceptation

| Critère du brief                                            | Preuve                                                                                                      | Statut          |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------- |
| Thème clair : fond `#13261c`, bordure `#274231`             | Test `uses the expected forest colours in light mode` (valeurs en dur) ; mêmes couleurs lues dans la page   | ok              |
| Thème sombre : toujours `#0c1a12` et `#24392b`              | Même test en `dark` ; mêmes couleurs lues dans la page                                                      | ok              |
| Contraste d'au moins 4,5:1 sur le vert dans les deux thèmes | Tests `contrast (text, >= 4.5)` et `getPanelThemeConfig`, chaque thème avec son vert                        | ok              |
| Toutes les surfaces en clair, changement de thème immédiat  | Navigateur, voir plus bas                                                                                   | ok              |
| Vert visuellement équilibré en thème clair                  | Rendu validé par l'utilisateur à la fin de l'implémentation (journal) ; à confirmer sur les écrans restants | ok, à confirmer |
| `lint`, `build` et `test` passent                           | Tableau ci-dessus                                                                                           | ok              |

Règles métier : le fond du menu actif vaut `#394221` en clair et `#333819` en sombre (test et navigateur). Le texte, le
texte secondaire, le jaune et le rouge posés sur le vert sont inchangés (diff de `src/utils/theme.ts`).

## Revue de code

Revue par un sous-agent au contexte neuf : aucun constat, verdict « prêt ». Les deux points de vigilance du plan sont
conformes : `Layout.siderBg` suit le thème, et l'avatar du compte garde un contraste de 9,5:1 en clair et 10,7:1 en
sombre.

- **Corrigés** : aucun.
- **Non traités** : aucun.

## Vérification en conditions réelles

Navigateur intégré d'Orca, sans compte connecté, sur le serveur de ce worktree (port 5173). Couleurs lues dans la page.

| Vérification                                    | Résultat                                                                          |
| ----------------------------------------------- | --------------------------------------------------------------------------------- |
| Menu latéral ouvert et replié, thème clair      | ok : `#13261c`, élément actif `#394221`                                           |
| Carte « nouveau match », thème clair            | ok : `#13261c`, bordure `#274231`                                                 |
| En-tête et tiroir mobiles (390 px), thème clair | ok : `#13261c`, pas de débordement                                                |
| Page plein écran, thème clair, 1280 et 390 px   | ok : `#13261c` (page `/auth/logout-callback`, en état d'erreur)                   |
| Changement de thème sans rechargement           | ok : clair → sombre → clair sur l'accueil, clair → sombre sur la page plein écran |
| Thème sombre, menu ouvert et carte              | ok : `#0c1a12`, bordure `#24392b`                                                 |
| Thème sombre, en-tête et tiroir mobiles         | non vérifié dans le navigateur ; même `Panel`, valeurs couvertes par le test      |
| Avatar du compte                                | non vérifié : connexion requise ; contraste couvert par le test                   |
| États chargement, vide et erreur, navigation    | sans objet : aucun composant ni requête ne change                                 |

## À faire par l'utilisateur

- [ ] **Connecté, thème clair** : l'avatar du compte, en bas du menu latéral et dans l'en-tête mobile, est lisible.
- [ ] Le vert paraît équilibré aussi dans le tiroir mobile et sur une page plein écran.

## Dette et documentation

- **Ajouté à `docs/tech-debt.md`** : rien (aucun raccourci, aucun écart accepté).
- **Retiré de `docs/tech-debt.md`** : rien.
- **Doc mise à jour** : `docs/architecture/styling.md`, faite avec la tâche 1 et contrôlée (97 lignes). Rien à compléter.
