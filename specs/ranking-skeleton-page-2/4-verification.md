# Rapport de vérification : chargement de la page Classement, skeleton et cascade

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...569acdb` (deuxième vérification, après les tâches 8 à 10)

## Verdict

Bloqué : après l'échec d'une saison, l'ancien classement revient si l'on choisit une **autre** saison. Les sauts au
chargement, qui bloquaient la première vérification, ont disparu.

L'utilisateur a choisi de corriger trois points, ajoutés à la fin de [2-plan.md](2-plan.md) :

- **Tâche 11** : ancien classement qui revient après un échec ;
- **Tâche 12** : media queries en pixels du sélecteur ;
- **Tâche 13** : saison passée choisie peu lisible en thème clair.

## Preuves automatiques

| Commande        | Résultat                                                   |
| --------------- | ---------------------------------------------------------- |
| `npm run lint`  | exit 0 : 0 erreur, 36 avertissements                       |
| `npm run build` | exit 0                                                     |
| `npm test`      | exit 0 : 31 fichiers, 495 tests passés, 2 ignorés, 0 échec |

## Critères d'acceptation

| Critère du brief                                    | Preuve                                                                                                                                                                            | Statut            |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Moins de 200 ms : aucun skeleton                    | Tests `useDelayedFlag`, `SeasonStats`, `SeasonChoice` ; navigateur : skeleton resté masqué sur 3 chargements rapides                                                              | ok                |
| Réseau lent : forme de la page, sans saut           | Navigateur : 96 cas, écart de 1 px au plus, aucun débordement (détail ci-dessous)                                                                                                 | ok                |
| Changement de saison : ancien classement conservé   | Test `keeps the previous ranking, title and columns…` ; navigateur : ancien titre, opacité 0,5, puis nouveau classement. **Exception** : une saison qui a déjà échoué (constat 1) | **échec** partiel |
| Cascade à l'arrivée et au changement, pas au tri    | Navigateur : animée à l'arrivée et au changement (en cache ou non), arrêtée net par un tri, rien au défilement                                                                    | ok                |
| Sans animation si le système le demande             | Navigateur, `prefers-reduced-motion: reduce` : aucune animation de ligne                                                                                                          | ok                |
| Échec d'une requête : message, « Réessayer », isolé | Tests ; navigateur, réponses 500 : chaque bloc échoue seul et « Réessayer » le recharge                                                                                           | ok                |
| Accueil → classement général sans skeleton          | Navigateur, réseau retardé de 1,5 s : 27 lignes sans passer par le skeleton, actualisation en arrière-plan                                                                        | ok                |
| Sous 768 px, « New » et « = 0 » sur une ligne       | Navigateur, 390 px : 18 et 22 px de haut, lignes de 41 px (valeurs provoquées en modifiant la réponse)                                                                            | ok                |
| Plus de warning « unique key »                      | Test `gives every ranked row a stable key` ; absent de la console du navigateur                                                                                                   | ok                |
| Lint, build et tests passent                        | Voir plus haut                                                                                                                                                                    | ok                |

Règles et états : dernière saison choisie affichée après deux changements rapides, saison vide sans cascade, actualisation
en échec qui garde le classement, tableau des non classés sans cascade (test) : ok. Chaque logique pure du plan a son test,
avec les valeurs du brief.

**Mesure des sauts** : titres et première ligne, entre le skeleton et le contenu, à 390, 767, 768, 850, 1000, 1100, 1280,
1600 et 1920 px, menu replié et déplié, sur `/ranking`, la saison en cours et une saison passée, quel que soit le bloc qui
répond en premier. Mesure faite une fois les polices chargées : au tout premier chargement, leur arrivée peut encore
déplacer un titre qui change de nombre de lignes (jusqu'à 66 px relevés). Cause déduite : l'écart disparaît quand on attend les polices.

## Revue de code

- **Corrigés** : aucun.
- **À corriger**, confirmés et renvoyés à la phase Implémenter (tâches 11 et 12) :
    1. **L'ancien classement revient après un échec** (`SeasonStats.tsx`, `isPreviousRankingHidden`). `errorUpdateCount`
       compte les échecs de la saison demandée, pas ce qui est à l'écran. Reproduit dans le navigateur :
        - A affichée, B échoue, clic sur C : l'erreur est remplacée par A, qui rejoue sa cascade, puis s'atténue jusqu'à
          l'arrivée de C ;
        - B a échoué, retour sur A, nouveau clic sur B : A disparaît au profit du skeleton, alors qu'elle était à l'écran.
          Le plan (tâche 9) l'implique, mais le brief demande de garder l'ancien classement.

        Correction proposée : retenir qu'aucun classement n'est à l'écran après une erreur, au lieu de lire
        `errorUpdateCount`, avec un test par enchaînement.

    2. **Media queries en pixels** (`SeasonChoice.style.tsx`, quatre `@media (min-width: 768px)`), interdites par
       `docs/conventions/styling.md`. Correction proposée : une prop `isMobile` filtrée.
- **Points de vigilance du plan** : 1, 2, 4 et 5 conformes ; 3 (remplacé par la tâche 9) conforme pour « Réessayer » et le
  retour sur l'onglet, en échec quand on choisit une autre saison.
- **Accueil** : aucun constat.

## Vérification en conditions réelles

Serveur Vite de ce worktree sur le port 5173, API locale réelle, Edge headless, sans connexion. Réponses retardées,
modifiées ou mises en échec par le navigateur ; aucune donnée écrite.

| Vérification             | Résultat                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| Thèmes clair et sombre   | Skeleton et classement lisibles. En clair, la saison passée choisie est peu lisible (tâche 13) |
| Largeur mobile (390 px)  | Aucun débordement de page                                                                      |
| Chargement, vide, erreur | Provoqués ; conformes, hors constat 1                                                          |
| Navigation               | Breadcrumb, menu actif, bouton retour et rechargement sur l'URL d'une saison corrects          |
| Accueil (grille)         | 390, 850, 1000, 1280 et 1600 px, menu replié et déplié : cartes alignées, rien ne déborde      |

## À faire par l'utilisateur

- [ ] Juger à l'œil le rythme de la cascade.
- [ ] Accueil connecté (« Bonjour … ») : cartes alignées. Non vérifié : connexion requise.
- Aucun contrôle par rôle : la page est publique et aucun droit ne change.

## Dette et documentation

- **Ajouté à `docs/tech-debt.md`** : `virtual` sans effet (fait pendant l'implémentation). Aucun raccourci dans le code.
- **Retiré de `docs/tech-debt.md`** : colonne d'évolution trop étroite, `rowKey` manquant (faits pendant l'implémentation), `@ts-expect-error` de `SeasonChoice.tsx`.
- **À corriger, tâche 13** : en thème clair, texte `rgb(16, 41, 27)` sur fond `rgb(98, 105, 100)` pour la saison passée choisie, soit un
  contraste d'environ 2,7:1. Déjà présent sur `dev` (`--ant-color-primary-bg`).
- **Doc** : `data-fetching.md`, `styling.md` et le sommaire des conventions sont à jour ; aucun fichier au-delà de 200 lignes.
