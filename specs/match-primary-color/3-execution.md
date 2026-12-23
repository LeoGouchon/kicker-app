# Journal d'exécution : éclaircir le vert forêt en thème clair

- **Statut** : à valider (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

- **Tâche 1** : faite. Commit `style(theme): lighten the forest green in light mode`. Vérification : `npm run lint`
  (0 erreur, 43 avertissements), `npm run build` (exit 0), `npm test` (546 tests passés, 2 ignorés, 0 échec), plus aucun
  usage de `SIDER_PALETTE` dans `src`.

## Décisions

Aucun écart au plan.

## Raccourcis

Aucun.

## Bilan

La surface forêt a une palette par thème (`SIDER_PALETTES`) : fond `#13261c` et bordure `#274231` en thème clair, thème
sombre inchangé. Aucun composant ne change. Les tests fixent ces valeurs et vérifient les contrastes de chaque thème.

À regarder en priorité pendant la vérification, dans le navigateur (rien n'y a encore été vérifié) :

- le nouveau vert sur toutes les surfaces en thème clair : menu latéral ouvert et replié, en-tête et tiroir mobiles,
  page plein écran, carte « nouveau match » ;
- le changement de thème, qui doit appliquer le vert aussitôt ;
- l'équilibre visuel du vert, à juger par l'utilisateur.
