# Rapport de vérification : chargement de la page Classement, skeleton et cascade

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...04b958d`

## Verdict

Bloqué : le critère « le contenu ne saute pas » est en échec à plusieurs largeurs d'écran. Tous les autres critères sont
tenus.

L'utilisateur a choisi de corriger les trois constats, ajoutés à la fin de [2-plan.md](2-plan.md) :

- **Tâche 8** : sauts au chargement ;
- **Tâche 9** : ancien classement qui revient après l'échec d'une saison ;
- **Tâche 10** : protections inutiles du sélecteur.

## Preuves automatiques

| Commande        | Résultat                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------ |
| `npm run lint`  | exit 0 : 0 erreur, 36 avertissements                                                             |
| `npm run build` | exit 0 (avertissement de taille de bundle)                                                       |
| `npm test`      | 31 fichiers, 495 tests passés, 2 ignorés, 0 échec ; lancé en deux moitiés (`vitest run --shard`) |

Un premier `npm test` a échoué au chargement des 31 fichiers, sans exécuter de test (« failed to find the current
suite »). Relancée depuis `C:/Users/...` (C majuscule), la même suite passe. Cause probable, non isolée : la casse du
lecteur ou le dossier de lancement.

## Critères d'acceptation

| Critère du brief                                    | Preuve                                                                                                                    | Statut    |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------- |
| Moins de 200 ms : aucun skeleton                    | Tests `useDelayedFlag`, `SeasonStats`, `SeasonChoice` ; navigateur : le skeleton du classement reste masqué               | ok        |
| Réseau lent : forme de la page, sans saut           | Navigateur, réponses retardées : stable à 390, 1100 et 1280 px (classement général) ; **sauts ailleurs**, voir ci-dessous | **échec** |
| Changement de saison : ancien classement conservé   | Test `keeps the previous ranking, title and columns…` ; navigateur : ancien titre, opacité 0,5, puis nouveau classement   | ok        |
| Cascade à l'arrivée et au changement, pas au tri    | Navigateur : animée à l'arrivée et au changement (en cache ou non), rien au tri ni au défilement                          | ok        |
| Sans animation si le système le demande             | Navigateur, `prefers-reduced-motion: reduce` : aucune animation de ligne                                                  | ok        |
| Échec d'une requête : message, « Réessayer », isolé | Tests ; navigateur, réponses 500 : chaque bloc échoue seul, « Réessayer » recharge le classement                          | ok        |
| Accueil → classement général sans skeleton          | Navigateur, réseau retardé de 1,5 s : 27 lignes dès la première image, aucune requête `/stats/global`                     | ok        |
| Sous 768 px, « New » et « = 0 » sur une ligne       | Navigateur, 390 px : 17 et 22 px de haut, lignes de 41 px (« New » provoqué en modifiant la réponse)                      | ok        |
| Plus de warning « unique key »                      | Test `gives every ranked row a stable key` ; absent de la console du navigateur                                           | ok        |
| Lint, build et tests passent                        | Voir plus haut                                                                                                            | ok        |

Règles et états : dernière saison choisie affichée après deux changements rapides, saison vide sans cascade, tableau des
non classés sans cascade (test) : ok. Chaque logique pure du plan a son test, avec les valeurs du brief.

### Sauts mesurés au chargement

| Largeur             | Page               | Saut des lignes                  | Cause                                                            |
| ------------------- | ------------------ | -------------------------------- | ---------------------------------------------------------------- |
| 768, 850 et 1000 px | Classement général | +40 px (+68 px en tout à 768 px) | Le vrai sélecteur passe sur deux lignes, pas son skeleton        |
| 850 px              | Saison passée      | +46 px                           | Idem, plus la liste de saisons (38 px au lieu de 32)             |
| 1600 et 1920 px     | Classement général | −17,6 px                         | L'en-tête tient sur une ligne (37 px), le skeleton en réserve 55 |
| 1280 px             | Saison passée      | +6 px puis −17,6 px              | Liste de saisons, puis en-tête                                   |

## Revue de code

- **Corrigés** : aucun.
- **À traiter**, renvoyés à la phase Implémenter (tâches 8, 9 et 10, dans cet ordre) :
    1. **À corriger** : le skeleton du sélecteur est plus étroit que le contenu réel (`SeasonChoice.skeleton.tsx:25`).
       Confirmé dans le navigateur (tableau ci-dessus). La mesure a aussi révélé l'écart de hauteur de l'en-tête
       (`SeasonStats.style.tsx`, `RANKED_HEADER_HEIGHT`).
    2. **À améliorer** : après l'échec d'une saison, revenir sur l'onglet remplace l'erreur par l'ancien classement, qui
       rejoue sa cascade, puis l'erreur revient environ 7 s plus tard. Confirmé dans le navigateur. Le titre reste juste,
       mais le brief veut que l'erreur remplace l'ancien classement. Le journal n'accepte ce retour que pour « Réessayer ».
    3. **Optionnel** : `?? []` et `previousSeasonOptions?.` devenus inutiles (`SeasonChoice.tsx`).
- **Points de vigilance du plan** : les cinq sont conformes. L'enchaînement A → B → A du point 5 n'est testé qu'au niveau du
  hook.

## Vérification en conditions réelles

Serveur Vite de ce worktree sur le port 5173, API locale réelle, Edge headless, sans connexion. Réponses retardées ou mises
en échec par le navigateur ; aucune donnée écrite.

| Vérification             | Résultat                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| Thèmes clair et sombre   | Skeleton et classement lisibles dans les deux                                                           |
| Largeur mobile (390 px)  | Aucun débordement de page ; le tableau défile dans son cadre                                            |
| Chargement, vide, erreur | Provoqués et conformes, hors sauts ci-dessus                                                            |
| Navigation               | Breadcrumb et menu actif corrects, ouverture directe sur l'URL d'une saison ; bouton retour non vérifié |
| Accueil (grille)         | De 390 à 1600 px, deux thèmes, menu replié et déplié (à 850 px) : cartes alignées, rien ne déborde      |

## À faire par l'utilisateur

- [ ] Juger à l'œil le rythme de la cascade.
- [ ] Accueil connecté (« Bonjour … ») : cartes alignées. Non vérifié : connexion requise.
- Aucun contrôle par rôle : la page est publique et aucun droit ne change.

## Dette et documentation

- **Ajouté à `docs/tech-debt.md`** : `virtual` sans effet (fait pendant l'implémentation). Aucun raccourci dans le code.
- **Retiré de `docs/tech-debt.md`** : colonne d'évolution trop étroite, `rowKey` manquant (fait pendant l'implémentation).
- **Doc mise à jour** : `data-fetching.md`, `styling.md` et le sommaire des conventions sont à jour ; rien à compléter.
