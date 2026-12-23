# Brief : éclaircir le vert forêt en thème clair

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Branche** : `chore/match-primary-color`
- **Date** : 2026-12-23

## Besoin

Le vert forêt est le même dans les deux thèmes (`#0c1a12`). Entouré du fond clair de la page, il paraît plus sombre
qu'en thème sombre. En thème clair, il doit être un peu plus clair pour donner une impression plus proche de celle du
thème sombre.

## Solution retenue

En thème clair, la surface forêt prend un vert et une bordure un peu plus clairs. Le thème sombre ne change pas.

| Couleur            | Thème sombre (inchangé) | Thème clair |
| ------------------ | ----------------------- | ----------- |
| Fond forêt         | `#0c1a12`               | `#13261c`   |
| Bordure            | `#24392b`               | `#274231`   |
| Fond du menu actif | `#333819`               | `#394221`   |

Le fond du menu actif n'est pas une couleur choisie : il découle du fond forêt, teinté à 16 % par le jaune d'action.

## Rôles et accès

Aucun changement : tous les visiteurs, connectés ou non, voient la nouvelle couleur.

## Scénarios

1. En tant que visiteur en thème clair, je veux un vert un peu moins sombre, afin que l'interface me paraisse aussi
   équilibrée qu'en thème sombre.
2. En tant que visiteur qui change de thème, je veux que le vert s'adapte aussitôt, sans recharger la page.

## Règles métier et cas limites

- La couleur s'applique à **toutes** les surfaces forêt : menu latéral (ouvert et replié), barre d'en-tête et tiroir sur
  mobile, décor des pages plein écran, carte « nouveau match » de l'accueil.
- Le texte, le texte secondaire, le jaune d'action et le rouge posés sur le vert gardent leurs couleurs actuelles.
- Tous les textes posés sur le vert gardent un contraste d'au moins 4,5:1.

Contrastes calculés en thème clair :

| Texte                                       | Contraste |
| ------------------------------------------- | --------- |
| Texte secondaire sur le fond forêt          | 7,5:1     |
| Texte secondaire sur la bordure (sélecteur) | 5,2:1     |
| Rouge sur le fond forêt                     | 5,1:1     |
| Jaune sur le fond du menu actif             | 7,7:1     |

## Tests

- Les tests de contraste de la surface forêt vérifient chaque thème avec **son** vert, et non plus un vert commun.
- Un test fixe les valeurs du fond et de la bordure de chaque thème, dont celles du thème sombre, inchangées.

## Critères d'acceptation

- [ ] En thème clair, le fond forêt vaut `#13261c` et sa bordure `#274231` : prouvé par un test ; moyens : aucun.
- [ ] En thème sombre, ils valent toujours `#0c1a12` et `#24392b` : prouvé par un test ; moyens : aucun.
- [ ] Les textes posés sur le vert ont un contraste d'au moins 4,5:1 dans les deux thèmes : prouvé par les tests de
      contraste ; moyens : aucun.
- [ ] Le menu latéral, l'en-tête et le tiroir mobiles, une page plein écran et la carte « nouveau match » montrent le
      nouveau vert en thème clair, et le changement de thème l'applique aussitôt : prouvé dans le navigateur ; moyens :
      serveur local sur le port 5173, et un compte connecté si l'écran le demande.
- [ ] Le vert paraît visuellement équilibré en thème clair : prouvé par la checklist de l'utilisateur ; moyens : aucun.
- [ ] `npm run lint`, `npm run build` et `npm test` passent : prouvé par ces commandes ; moyens : aucun.

## Hors périmètre

- Le thème sombre et les autres couleurs du thème clair (encre, vert positif, jaune, framboise…).
- La page de maintenance, qui a ses propres couleurs (déjà listée dans `docs/tech-debt.md`).
- L'ajout d'un outil de calcul de couleurs au projet : le calcul a servi au cadrage seulement.

## Décisions

- **Méthode** : le modèle d'apparence CIECAM16 (bibliothèque `colorjs.io`, hors du projet) a donné trois équivalents
  selon la luminosité supposée autour du vert : `#1a3326`, `#1d3e2d` et `#11472f`.
- **Valeur** : `#13261c`, choisi à l'œil par l'utilisateur, plus sombre que ces trois équivalents. Il est à mi-chemin
  entre le vert actuel et `#1a3326` (interpolation en OKLCH).
- **Portée** : toutes les surfaces forêt, car l'effet d'optique est le même partout.
- **Couleurs posées sur le vert** : l'ajustement était accepté si nécessaire. Seule la bordure change ; le rouge actuel
  reste lisible sur le vert retenu.
- **Pas d'ADR** : le choix est facile à défaire.

## Glossaire

- Aucun terme ajouté ni modifié.
