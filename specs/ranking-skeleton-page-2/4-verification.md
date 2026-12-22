# Rapport de vérification : chargement de la page Classement, skeleton et cascade

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...87c7fc9` (troisième vérification, après les tâches 11 à 13)

## Verdict

Prêt pour la PR : checklist validée par l'utilisateur le 2026-12-23. Tous les critères du brief sont prouvés et les trois points qui bloquaient la deuxième
vérification sont corrigés : retour de l'ancien classement après un échec, media queries en pixels, saison passée peu
lisible en thème clair.

## Preuves automatiques

Relancées après les deux changements issus de la revue.

| Commande        | Résultat                                                   |
| --------------- | ---------------------------------------------------------- |
| `npm run lint`  | exit 0 : 0 erreur, 36 avertissements                       |
| `npm run build` | exit 0                                                     |
| `npm test`      | exit 0 : 31 fichiers, 497 tests passés, 2 ignorés, 0 échec |

Suite de tests lancée en trois parts (`--shard`), qui couvrent ensemble tous les fichiers. Un premier `npm test` a échoué au
démarrage des 31 fichiers (« failed to find the current suite ») : il partait d'un chemin en `c:` minuscule. Depuis `C:`, tout
passe. C'est lié au terminal, pas à la branche.

## Critères d'acceptation

| Critère du brief                                    | Preuve                                                                                                                                                                   | Statut |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| Moins de 200 ms : aucun skeleton                    | Tests `useDelayedFlag`, `SeasonStats`, `SeasonChoice` ; navigateur : skeleton resté masqué sur un chargement rapide                                                      | ok     |
| Réseau lent : forme de la page, sans saut           | Navigateur : 108 cas, écart de 0 px, aucun débordement (détail ci-dessous)                                                                                               | ok     |
| Changement de saison : ancien classement conservé   | Test `keeps the previous ranking, title and columns…` ; navigateur : ancien titre, opacité 0,5, puis nouveau classement, y compris vers une saison qui avait déjà échoué | ok     |
| Cascade à l'arrivée et au changement, pas au tri    | Navigateur : animée à l'arrivée et au changement (en cache ou non), rien au tri ni au défilement ; test pour le tri pendant la cascade                                   | ok     |
| Sans animation si le système le demande             | Navigateur, `prefers-reduced-motion: reduce` : aucune animation de ligne                                                                                                 | ok     |
| Échec d'une requête : message, « Réessayer », isolé | Tests ; navigateur, réponses 500 : chaque bloc échoue seul, l'autre reste utilisable, « Réessayer » le recharge                                                          | ok     |
| Accueil → classement général sans skeleton          | Navigateur, réseau retardé de 1,5 s : 27 lignes tout de suite, sans skeleton du classement                                                                               | ok     |
| Sous 768 px, « New » et « = 0 » sur une ligne       | Navigateur, 390 px : 18 et 22 px de haut, lignes de 41 px (valeurs provoquées en modifiant la réponse)                                                                   | ok     |
| Plus de warning « unique key »                      | Test `gives every ranked row a stable key` ; absent de la console en développement                                                                                       | ok     |
| Lint, build et tests passent                        | Voir plus haut                                                                                                                                                           | ok     |

**Règles et états** : dernière saison choisie affichée après deux changements rapides, saison vide sans cascade, actualisation
en échec qui garde le classement, non classés sans cascade (test) : ok.

**Mesure des sauts** : titres et première ligne, entre le skeleton et le contenu, à 390, 767, 768, 850, 1000, 1100, 1280,
1600 et 1920 px, menu replié et déplié, sur `/ranking`, la saison en cours et une saison passée, quel que soit le bloc qui
répond en premier. Mesure faite une fois les polices chargées : au tout premier chargement, leur arrivée peut encore déplacer
un titre qui change de nombre de lignes (jusqu'à 66 px relevés à la deuxième vérification, non remesuré).

**Après l'échec d'une saison B** (tâche 11), au navigateur : choisir C → skeleton puis C, jamais A ; revenir sur A puis
choisir B → A reste, atténuée ; « Réessayer » et retour sur l'onglet → skeleton, jamais A.

## Revue de code

- **Corrigé** : import interne `antd/es/grid/hooks/useBreakpoint` dans `SeasonChoice.skeleton.tsx`, interdit par
  `docs/conventions/code-style.md` ; remplacé par `Grid` d'`antd`. Commit `d09215a`, les trois preuves relancées.
- **Corrigé, à la demande de l'utilisateur** : `errorUpdateCount`, que le composant ne lit plus depuis la tâche 11, retiré de
  `SeasonStats.test.tsx`. Commit `87c7fc9`, les trois preuves relancées.
- **Points de vigilance du plan** : 1, 2, 4 et 5 conformes ; 3 conforme dans sa version révisée par les tâches 9 et 11.
- **Limite connue, déjà dans le journal** : une actualisation qui réordonne les lignes dans les 1,5 s après leur arrivée peut
  rejouer leur entrée.

## Vérification en conditions réelles

Edge headless, sans connexion, API locale réelle ; réponses retardées, modifiées ou mises en échec par le navigateur, aucune
donnée écrite. Les mesures portent sur le build de production, servi sous l'origine `http://localhost:5173`. Le serveur de
développement a servi pour la console et une partie des parcours, dont ceux de la tâche 11.

| Vérification             | Résultat                                                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thèmes clair et sombre   | Skeleton et classement lisibles. Saison passée choisie : contraste de 14,9:1 en clair et 15,3:1 en sombre, 32 px de haut, titre au même pixel avant et après le choix                             |
| Largeur mobile (390 px)  | Aucun débordement de page                                                                                                                                                                         |
| Chargement, vide, erreur | Provoqués ; conformes                                                                                                                                                                             |
| Navigation               | Breadcrumb, menu actif, bouton retour et rechargement sur l'URL d'une saison corrects                                                                                                             |
| Accueil (grille)         | 390, 767, 768, 850, 1000, 1280 et 1600 px, menu replié et déplié, deux thèmes : cartes alignées, rien ne déborde                                                                                  |
| Console                  | Aucun avertissement dû à la branche. Restent `ismobile` (`AppContent`, `Header`), `Divider type` et `scroll.y` du tableau virtuel : les deux premiers existent sur `dev`, le dernier est en dette |

## Checklist de l'utilisateur

- [x] Juger à l'œil le rythme de la cascade.
- [x] Juger le contour de la saison passée choisie en thème clair : vert encre, alors que celui des cartes est jaune.
- [x] Accueil connecté (« Bonjour … ») : cartes alignées. Non vérifié par l'agent : connexion requise.
- Aucun contrôle par rôle : la page est publique et aucun droit ne change.

## Dette et documentation

- **Ajouté à `docs/tech-debt.md`** : `virtual` sans effet (fait pendant l'implémentation). Aucun raccourci dans le code.
- **Retiré de `docs/tech-debt.md`** : colonne d'évolution trop étroite, `rowKey` manquant, `@ts-expect-error` de
  `SeasonChoice.tsx` (faits pendant l'implémentation).
- **Mis à jour** : l'import interne d'antd ne concerne plus que 7 fichiers.
- **Doc** : `data-fetching.md`, `styling.md` et le sommaire des conventions sont à jour ; aucun fichier de `docs/` au-delà de
  200 lignes.
