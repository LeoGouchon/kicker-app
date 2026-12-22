# Brief : chargement de la page Classement, skeleton et cascade

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Branche** : `fix/ranking-skeleton-page-2`
- **Date** : 2026-12-22

## Besoin

Sur la page Classement, une seule barre grise remplace le titre et les deux tableaux pendant le chargement : la page
saute à l'arrivée des données. À chaque passage à une saison absente du cache, le classement disparaît au profit de cette
barre, ce qui clignote quand la réponse est rapide. Le besoin est résolu quand le chargement ne fait ni sauter ni
clignoter la page, pour tous ses visiteurs.

## Solution retenue

- **Premier chargement** : un skeleton qui a la forme de la page (sélecteur de saison, titres, lignes de tableau),
  affiché seulement si l'attente dépasse 200 ms.
- **Changement de saison** : l'ancien classement reste affiché, puis s'atténue si l'attente dépasse 200 ms.
- **Arrivée d'un classement** : les lignes des joueurs classés entrent en cascade, comme les classements en ligne de
  Mario Kart Wii. C'est la première animation du projet.
- **Erreurs** : le classement et la liste des saisons ont chacun un message et un bouton « Réessayer ».
- **Dette voisine** : clé des lignes du tableau des classés et largeur de la colonne d'évolution du rang.

## Rôles et accès

La page est publique. Aucun droit ne change.

| Rôle                             | Voit                        | Peut faire               | Est refusé |
| -------------------------------- | --------------------------- | ------------------------ | ---------- |
| Anonyme, User, Modérateur, Admin | Classement général, saisons | Changer de saison, trier | Rien       |

## Scénarios

1. En tant que visiteur, je veux que la page garde sa forme pendant le chargement, afin de ne pas perdre mes repères.
2. En tant que visiteur, je veux passer d'une saison à l'autre sans voir le classement disparaître, afin de comparer.
3. En tant que visiteur, je veux voir les lignes arriver une par une, afin que le classement soit plus vivant.
4. En tant que visiteur, je veux savoir qu'un chargement a échoué et pouvoir réessayer.

## Données et contrats

- `GET /kicker/stats/global`, `GET /kicker/stats/season/{année}/{trimestre}` et `GET /kicker/stats/season` : existants,
  inchangés.
- Le classement général déjà chargé par l'accueil est réutilisé par la page Classement : aujourd'hui, la même donnée est
  gardée sous deux clés de cache différentes.

## Règles métier et cas limites

- **Délai** : rien ne s'affiche pendant les 200 premières ms, mais l'espace est réservé. Pas de durée minimale : une
  donnée arrivée n'est jamais retardée.
- **Changement de saison** : le bouton de la saison choisie est actif tout de suite. Le titre, les libellés et les
  colonnes restent ceux de l'ancien classement jusqu'à l'arrivée du nouveau.
- **Changements rapides** : seul le classement de la dernière saison choisie s'affiche à la fin.
- **Saison vide** : le message actuel « La saison sélectionnée n'existe pas ou n'a pas encore de statistiques. » reste,
  sans cascade (sa faute d'accent est corrigée).
- **Cascade, déclenchement** : à l'arrivée sur la page et à chaque changement de saison, même en cache. Jamais lors d'un
  tri, d'un défilement ou d'une actualisation en arrière-plan.
- **Cascade, mouvement** : du 1er au dernier, chaque ligne glisse de la gauche vers la droite avec un fondu et ralentit
  en arrivant (`ease-out`).
- **Cascade, rythme** : la succession des lignes ralentit aussi (`ease-out`). L'écart entre deux lignes passe de 20 ms à
  60 ms, par pas de 5 ms, soit des départs à 0, 20, 45, 75, 110, 150, 195, 245, 300 et 360 ms. À partir de la 10e, les
  lignes partent ensemble à 360 ms. L'ensemble dure environ 0,6 s.
- **Réduction des animations** demandée par le système : pas de cascade, les lignes apparaissent d'un coup.
- **Non classés** : leur tableau apparaît sans cascade.

## États et erreurs

- **Succès** : le classement apparaît en cascade.
- **Vide** : message existant.
- **Erreur** : message et « Réessayer » dans le bloc concerné ; l'autre bloc reste utilisable. Si une nouvelle saison
  échoue, l'erreur remplace l'ancien classement, pour ne pas le faire passer pour celui de la saison choisie. Une
  actualisation en arrière-plan qui échoue laisse le classement déjà affiché.
- **Chargement** : skeleton ou atténuation après 200 ms.

## Tests

- **Logique pure** : délai d'entrée d'une ligne selon son index (0 ms pour la 1re, 20 ms pour la 2e, 45 ms pour la
  3e, 360 ms à partir de la 10e).
- **Délai de 200 ms** : rien avant, indicateur après, rien si la donnée arrive à temps (minuteurs simulés).
- **Composants** : ancien classement et ancien titre conservés pendant un changement de saison ; erreur et
  « Réessayer » sur chaque bloc ; saison vide ; aucune ligne animée après un tri.

## Critères d'acceptation

- [ ] Une réponse en moins de 200 ms n'affiche aucun skeleton : prouvé par `npm test` ; moyens : aucun.
- [ ] En réseau lent, le skeleton a la forme de la page et le contenu ne saute pas : prouvé par le navigateur ; moyens :
      réseau ralenti, thèmes clair et sombre, largeur mobile.
- [ ] Au changement de saison, l'ancien classement reste avec son titre et ses colonnes : prouvé par `npm test` et le
      navigateur ; moyens : réseau ralenti.
- [ ] Les lignes arrivent en cascade à l'arrivée et au changement de saison, pas au tri ni au défilement : prouvé par le
      navigateur ; moyens : aucun.
- [ ] Sans animation si le système le demande : prouvé par le navigateur ; moyens : émulation de
      `prefers-reduced-motion`.
- [ ] L'échec d'une requête affiche message et « Réessayer », sans bloquer l'autre bloc : prouvé par `npm test` ;
      moyens : aucun.
- [ ] De l'accueil au classement général, la donnée en cache s'affiche sans skeleton : prouvé par le navigateur ;
      moyens : aucun.
- [ ] Sous 768 px, « New » et « = 0 » tiennent sur une ligne : prouvé par le navigateur ; moyens : largeur mobile.
- [ ] Le warning React « unique key » du tableau des classés a disparu : prouvé par `npm test` ; moyens : aucun.
- [ ] `npm run lint`, `npm run build` et `npm test` passent.

## Hors périmètre

- Le skeleton de l'accueil, de l'historique et des autres pages : ils pourront reprendre le délai plus tard.
- Les mises à jour optimistes : elles anticipent une action, alors que cette page ne fait que lire.
- La migration de la page vers `src/pages/` et le reste de sa dette.
- Animer les changements de position d'un joueur.

## Décisions

- **Q1** : garder l'ancien classement, atténué. Rien ne disparaît et titre et données restent cohérents.
- **Q2** : 200 ms sans durée minimale. On ne ralentit pas des données déjà arrivées.
- **Q3** : corriger les deux cas d'erreur ici, comme l'exige la convention.
- **Q4** : la page Classement, un délai réutilisable et la dette voisine.
- **Q5, Q6** : cascade à chaque classement affiché, du 1er au dernier.
- **Q7** : gauche vers droite, idée de l'utilisateur. Partir de la droite risquerait un débordement horizontal.
- **`ease-out`** au lieu de l'`ease-in` d'abord demandé, accepté par l'utilisateur : une ligne arrive vite et se pose en
  douceur. À sa demande, la succession des lignes suit la même courbe.
- **Durée totale** d'environ 0,6 s, validée par l'utilisateur : l'effet se voit sans faire attendre.
- **Sans librairie** : l'animation est en CSS via emotion, déjà installé. Pas d'ADR : le choix est facile à défaire.
- **Documentation** : une règle courte sur les animations est ajoutée à `docs/conventions/styling.md`.
- **Tableau non virtuel** (ajouté à la planification) : la prop `virtual` du tableau des classés est sans effet, car antd
  ne virtualise qu'avec un `scroll.y` numérique, absent ici. Toutes les lignes sont créées d'emblée : le défilement ne
  peut pas rejouer la cascade, et le point de vigilance ci-dessous est levé.

## Point de vigilance pour le plan

Le tableau des classés est virtuel : il peut créer des lignes pendant le défilement, ce qui ne doit pas rejouer la
cascade.

## Glossaire

- Aucun.
