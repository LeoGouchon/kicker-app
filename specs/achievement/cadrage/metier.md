# Persona Métier : Succès

## Ce que je retiens

À jour des réponses des tours 1 à 3 et de la révision du backend du 2026-12-11 (`tours.md`).

### Besoin

Les joueurs ne mesurent aujourd'hui leur parcours qu'avec l'ELO, le taux de victoire et le classement. Le backend
attribue désormais des **succès** à niveaux, mais rien ne les montre : un joueur ne sait ni ce qu'il a obtenu, ni ce
qu'il lui reste à faire. C'est résolu quand n'importe qui peut voir sur la fiche d'un joueur tout le catalogue de ses
succès, leur niveau de succès, la date d'obtention de chaque niveau et la progression vers le seuil suivant, à jour
dès qu'un match est enregistré ou corrigé.

### Solution retenue (angle métier)

- Une section « Succès » sur la fiche joueur, dans la colonne principale, entre les cartes « % Victoire / ELO actuel »
  et la courbe d'ELO (Q7). Aucune nouvelle page, aucun menu (Q2, Q7).
- Tout le catalogue, dans l'ordre du backend, y compris les succès non obtenus : atténués, avec « Non obtenu » écrit ;
  une phrase en tête de section si le joueur n'en a aucun (Q1).
- Une carte compacte par succès : icône, nom ludique en titre, libellé du glossaire en sous-titre (Q22), niveau de
  succès atteint, valeur face au prochain seuil (« 37 / 50 victoires ») et barre de progression ; un clic ou Entrée
  ouvre une fenêtre avec le nom, le libellé, la description et tous les niveaux, leur seuil et leur date (ou « non
  obtenu ») (Q1, Q8, Q22).
- Aucune annonce « succès obtenu » après un match dans cette feature (Q3).
- Lecture en échec (Q18) : la section est masquée seulement si l'endpoint n'existe pas encore (`401` ou `404`), sans
  nouvelle tentative ; tout autre échec affiche « Impossible de charger les succès » avec « Réessayer ».
- La fiche elle-même gagne un état d'erreur « Impossible de charger la fiche du joueur » avec « Réessayer », joueur
  inconnu compris (Q19), et s'affiche pour un joueur sans match, stats vides et catalogue à 0 (Q27, Q28).
- Les valeurs « Saison » des cartes « % Victoire » et « ELO actuel » portent sur la saison en cours, et non plus sur
  la dernière saison jouée (Q29).
- Messages hors de la section : « Recalcul de l'ELO effectué » (Q11), « Impossible de recalculer l'ELO » (Q20),
  « Joueur créé » (Q25) ; sous-titre de la carte Partenaires « Au moins 5 matchs ensemble, du + au - performant » (Q6).

### Rôles et accès

Les succès se lisent sans compte et ne s'écrivent jamais depuis l'interface : tous les rôles voient la même chose, au
même endroit (Q2 a). Seuls changent les gestes, déjà existants, qui font évoluer les succès.

| Rôle        | Voit                                         | Peut faire (directement ou par effet)                                                                                                                                                  | Est refusé                                                                                               |
| ----------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Anonyme     | la section Succès de la fiche de tout joueur | avec un code d'accès actif : enregistrer un match, ce qui fait évoluer les succès des joueurs du match                                                                                 | toute action sur les succès (aucune dans l'interface) ; enregistrer un match sans code valide (existant) |
| `USER`      | idem                                         | enregistrer un match, même sans y jouer, avec le même effet                                                                                                                            | supprimer un match, recalculer l'ELO (existant) ; toute action sur les succès                            |
| `MODERATOR` | idem                                         | idem `USER`                                                                                                                                                                            | idem `USER`                                                                                              |
| `ADMIN`     | idem                                         | supprimer un match ou recalculer l'ELO : les succès de **tous** les joueurs sont réévalués, et un niveau de succès peut être retiré ; voit le succès ou l'échec du recalcul (Q11, Q20) | attribuer ou retirer un succès à la main (aucun moyen côté backend)                                      |

- Un joueur sans compte a ses succès comme les autres : ils dépendent du joueur, pas de l'utilisateur.
- Aucun accès privilégié à ses propres succès : on atteint sa fiche comme aujourd'hui (classement, historique). Le
  bouton « Voir ma fiche » est une évolution, hors de cette feature, portée par une issue GitHub (Q2, Q24 bis).
- Avant la mise en production du backend, la section est masquée pour tous les rôles, de la même façon (`401` pour un
  anonyme, `404` pour un connecté) (Q18).

### Scénarios

1. En tant que joueur, je veux voir sur ma fiche les succès que j'ai obtenus, à quel niveau de succès et depuis
   quand, afin de mesurer mon parcours.
2. En tant que joueur, je veux voir ma valeur actuelle face au prochain seuil (37 victoires sur 50), afin de savoir
   ce qu'il me reste à faire.
3. En tant que visiteur, anonyme ou connecté quel que soit son rôle, je veux voir les succès de n'importe quel
   joueur, afin de comparer les parcours.
4. En tant que joueur, je veux que ma fiche montre mes succès à jour dès que j'y reviens après un match, sans
   recharger la page.
5. En tant que joueur débutant, même sans aucun match, je veux voir ma fiche et tout le catalogue, afin de savoir quoi
   viser (Q27).
6. En tant que joueur, je veux que la colonne « Saison » de ma fiche parle de la saison en cours, et reste vide si je
   n'y ai pas encore joué, afin de ne pas lire les chiffres d'une saison passée (Q29).
7. En tant que champion d'une saison, je veux trouver sur ma fiche, dès le début de la saison suivante (au plus une
   heure après la fin de saison), mes succès Champion, Top 2 et Top 3 de saison avancés d'une saison.
8. En tant qu'admin, je veux qu'après la suppression d'un match ou un recalcul de l'ELO les fiches montrent aussitôt
   les succès corrigés de tous les joueurs, y compris ceux qui n'étaient pas dans le match, et savoir si le recalcul a
   échoué afin de le relancer.
9. En tant que joueur ancien, je veux retrouver dès la mise en production mes succès historiques, datés du moment où
   je les ai obtenus.
10. En tant que visiteur, je veux que la fiche reste utilisable quand le backend des succès n'est pas encore déployé,
    et qu'une vraie panne me le dise avec un moyen de réessayer, afin de ne pas croire mes succès perdus (Q18).

### Règles métier et cas limites

- **Catalogue** : tous les succès renvoyés, dans l'ordre du backend. Un succès dont le code est inconnu de
  l'interface n'est pas affiché ; les anciens codes `SEASON_RUNNER_UP` et `SEASON_THIRD` ne sont plus renvoyés et ne
  sont pas gérés. Les seuils ne sont jamais supposés par l'interface : ils peuvent changer à un déploiement.
- **Seuil atteint** : une valeur égale au seuil suffit (le 10e match donne le niveau 1 de Matchs joués).
- **Prochain seuil** : celui du premier niveau de succès non obtenu. Niveau maximal atteint : tous les niveaux sont
  datés, il n'y a plus de prochain seuil, la valeur continue de croître.
- **Plusieurs niveaux d'un coup** (rattrapage, gros gain d'ELO) : chaque niveau de succès garde sa date, parfois la
  même.
- **Joueur sans match** : la fiche s'affiche (Q27), tout le catalogue au niveau 0, valeur 0, Sommet d'ELO sans valeur,
  aucune date ; la section le dit en tête (Q1). « % Victoire » affiche « — » en Général et en Saison (ni « 0 % », ni
  valeur non numérique) ; « ELO actuel » garde son « ??? », comme tout joueur de moins de 10 matchs (Q28). L'ELO de
  départ n'est jamais affiché (glossaire).
- **Saison de la fiche** : « Saison » désigne la saison en cours (trimestre civil). Un joueur qui n'y a pas encore joué
  voit « — » pour le pourcentage et « ??? » pour l'ELO, comme un joueur sans match (Q29). À chaque début de saison, ces
  valeurs se vident pour tous jusqu'à leur premier match. La saison en cours se calcule en UTC, comme le découpage du
  backend, pour ne jamais contredire l'historique du joueur (Q32) : le 1er jour d'un trimestre, entre 0 h et 1 h ou
  2 h à Paris, la fiche peut encore montrer la saison précédente alors que le classement et l'accueil montrent déjà la
  nouvelle. Écart noté en dette, lié à la dette de fuseau hubscore.
- **Sommet d'ELO** : ELO global seulement, compté à partir du 10e match (glossaire). La valeur est le sommet, pas
  l'ELO actuel ; elle ne baisse jamais en jouant. L'interface ne mentionne ni n'explique la règle du 10e match ni
  l'écart avec la courbe (Q10, écart assumé à la demande du brief backend). Valeur vide (avant le 10e match) :
  « Non obtenu », sans valeur ni progression (Q23). Au niveau 0 avec une valeur : « 1 464 / 1 550 » écrit, sans barre ;
  la barre apparaît dès le niveau 1 (Q26).
- **Partenaires différents** : un match ensemble en 2 contre 2 suffit, gagné ou perdu ; un 1 contre 1 n'en ajoute
  aucun ; un partenaire retrouvé ne compte qu'une fois. La carte « Partenaires » le distingue par son sous-titre (Q6).
- **Champion, top 2 et top 3 de saison** (révision du backend) :
    - champion : saisons terminées à la 1re place ; top 2 : à la 2e place ou mieux ; top 3 : à la 3e place ou mieux ;
    - une même saison fait avancer plusieurs succès : un champion avance les trois, un vice-champion le top 2 et le
      top 3, un troisième le top 3 seul ;
    - ex æquo : les places suivantes sont sautées. 1, 1, 3 : les deux champions comptent pour les trois succès, le 3e
      pour le top 3 seul. 1, 2, 2, 4 : le champion et les deux 2es comptent pour le top 2 et le top 3, le 4e pour rien ;
    - moins de 3 joueurs classés : seules les places existantes comptent ; saison sans classé : rien ; la saison en
      cours ne compte jamais ;
    - un niveau de succès est daté de la fin de la saison qui l'a fait franchir (1er jour du trimestre suivant) et
      apparaît au plus une heure après, même si personne n'a joué ;
    - la valeur compte les saisons et peut monter sans nouveau niveau (4e titre de champion avec des seuils 1, 2, 3,
      5, 8 ; 2e saison dans le top 2 avec des seuils 1, 3, 5, 8, 12).
- **Dates** : date seule, au format de l'application, pour tous les succès (Q9), dans le fuseau `Europe/Paris` quel
  que soit le navigateur (Q15 bis) ; les autres dates de l'application restent au fuseau du navigateur, noté en dette
  front (Q21).
- **Un succès ne se perd jamais en jouant**. Il peut disparaître après une correction par un admin (suppression d'un
  match, recalcul de l'ELO) ou un changement du catalogue au déploiement : la fiche montre simplement l'état actuel,
  sans signaler le retrait.
- **Fraîcheur** : après l'enregistrement d'un match, les succès des joueurs du match sont à jour ; après une
  suppression ou un recalcul, ceux de tous les joueurs, avec les autres données dérivées de la fiche (stats joueur,
  classements, duos) (Q14). La fiche les montre à jour à la prochaine visite, sans rechargement.
- **Vocabulaire à l'écran** : « niveau » seul est permis à l'intérieur de l'affichage d'un succès (Q5). « Succès » ne
  s'emploie qu'au sens du glossaire, dans toute l'application (Q11, Q25). « Vice-champion » et « troisième de saison »
  ne nomment plus de succès : ce sont des places (glossaire).

### Catalogue affiché

Noms ludiques (Q22, Q30) en titre, libellé du glossaire en sous-titre et dans la fenêtre. Icônes de la bibliothèque du
projet (Q4, Q30, Q31). Pas de mention du 10e match (Q10).

| Code                | Nom (titre)     | Libellé (sous-titre)   | Valeur affichée   | Icône                 | Description (fenêtre de détail)                                                                                                       |
| ------------------- | --------------- | ---------------------- | ----------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `MATCHES_PLAYED`    | Habitué         | Matchs joués           | 37 / 50 matchs    | ballon                | Jouer des matchs, en 1 contre 1 ou en 2 contre 2.                                                                                     |
| `WINS`              | Cible à abattre | Victoires              | 37 / 50 victoires | cible                 | Gagner des matchs, en 1 contre 1 ou en 2 contre 2.                                                                                    |
| `DISTINCT_PARTNERS` | Libertin        | Partenaires différents | 4 / 5 partenaires | poignée de main       | Jouer en 2 contre 2 avec des partenaires différents ; un match ensemble suffit, gagné ou perdu.                                       |
| `ELO_PEAK`          | Vers l'infini…  | Sommet d'ELO           | 1 642 / 1 700     | fusée                 | Atteindre un ELO global élevé ; la valeur est le plus haut ELO global atteint.                                                        |
| `SEASON_CHAMPION`   | Sur le trône    | Champion de saison     | 1 / 2 saisons     | couronne or           | Finir 1er du classement d'une saison terminée. Des ex æquo partagent la place : deux champions possibles.                             |
| `SEASON_TOP_TWO`    | Famille royale  | Top 2 de saison        | 1 / 3 saisons     | dame d'échecs, argent | Finir une saison terminée à la 2e place ou mieux : un titre de champion compte aussi. Des ex æquo partagent la place.                 |
| `SEASON_TOP_THREE`  | À la cour       | Top 3 de saison        | 1 / 3 saisons     | tour d'échecs, bronze | Finir une saison terminée à la 3e place ou mieux : un titre de champion ou une 2e place compte aussi. Des ex æquo partagent la place. |

« Famille royale » et « À la cour » incluent le champion, comme les succès eux-mêmes ; la couleur marque la place la
plus basse comptée (argent ou mieux, bronze ou mieux). Le sous-titre n'emploie jamais « vice-champion » ni « troisième
de saison » (glossaire).

### Hors périmètre

- Toute annonce d'un niveau de succès obtenu, après un match ou ailleurs (Q3) ; prévenir un joueur absent de l'écran.
- Le bouton « Voir ma fiche » : évolution portée par une issue GitHub avec un brief rapide (besoin, idée du bouton,
  lien vers ce brief), créée par le PO à la validation du brief (Q2, Q24 bis).
- Les succès ailleurs que sur la fiche joueur (classement, historique, duo, accueil) : le contrat ne permet qu'une
  lecture par joueur (Q2, Q12).
- Expliquer la règle du 10e match du Sommet d'ELO ou son écart avec la courbe d'ELO (Q10).
- La page introuvable pour un joueur inconnu : il tombe dans l'état d'erreur de la fiche (Q19).
- Les écarts de convention P2 des fichiers touchés (styles inline, `React.memo`, import interne d'antd) : PR de
  migration (Q19).
- Remplacer les 6 copies existantes du calcul de la saison en cours (classement, accueil, courbe saisonnière…) : dette
  P3 (Q29).
- Changer l'affichage « ??? » de l'ELO actuel des joueurs de moins de 10 matchs (Q28).
- Toute action sur les succès dans l'interface : attribuer, retirer, masquer les siens.
- Qui a obtenu un succès, sa rareté, un total ou un classement des succès.
- Avertir l'admin, avant une suppression ou un recalcul, que des succès peuvent être retirés.
- Le niveau de compte ; le choix et le calage des seuils (backend, par déploiement).
- La correction du fuseau de la fin de saison (dette hubscore) et le passage des dates existantes en `Europe/Paris`
  (dette front, Q21).

### Décisions

- Q1 a : catalogue complet, niveau, date, progression, détail à la demande ; non obtenus atténués avec « Non
  obtenu » ; phrase si aucun succès ; ordre du catalogue.
- Q2 a, Q24 bis a : fiche joueur seulement, pareil pour tous les rôles ; bouton « Voir ma fiche » porté par une issue
  GitHub avec un brief rapide.
- Q3 d : pas d'annonce dans cette feature.
- Q4, Q22 a, Q30 c, Q31 a : icônes de la bibliothèque du projet, pas d'emoji ; nom ludique en titre, libellé du
  glossaire en sous-titre ; noms Habitué, Cible à abattre, Libertin, Vers l'infini…, Sur le trône, Famille royale,
  À la cour ; icônes ballon, cible, poignée de main, fusée, couronne, dame d'échecs argent, tour d'échecs bronze.
- Q5 d : « niveau » seul toléré dans l'affichage d'un succès (glossaire mis à jour).
- Q6 : sous-titre de la carte Partenaires « Au moins 5 matchs ensemble, du + au - performant ».
- Q9 b : date seule pour tous. Q15 bis a : dates de succès en `Europe/Paris`. Q21 a : dette front seule.
- Q10 : aucune mention ni explication de la règle du 10e match (écart assumé à la demande du brief backend).
- Q11 a, Q20 a, Q25 a : « Recalcul de l'ELO effectué », « Impossible de recalculer l'ELO », « Joueur créé ».
- Q13, Q18 a : section masquée sur `401` / `404` sans nouvelle tentative, sinon erreur standard avec « Réessayer ».
- Q14 a : les mutations invalident les succès et les données dérivées.
- Q19 a : état d'erreur de la fiche, joueur inconnu compris. Q27 b : fiche d'un joueur sans match corrigée.
- Q28 b : « — » pour les deux pourcentages du joueur sans match ; « ELO actuel » garde « ??? ».
- Q29 a : « Saison » lit la saison en cours, vide si le joueur n'y a pas joué ; fonction partagée et testée.
- Q32 a : cette saison en cours se calcule en UTC, comme le backend ; décalage d'1 à 2 h avec le classement et
  l'accueil en début de trimestre, noté en dette.
- Q23 a : Sommet d'ELO à valeur vide → « Non obtenu », sans valeur ni progression. Q26 a : pas de barre au niveau 0
  pour le Sommet d'ELO.

### Glossaire

- Conformes : **Succès**, **Niveau de succès** (« niveau » seul toléré dans l'affichage d'un succès), **Podium de
  saison** (`SEASON_CHAMPION` seul), **Top 2 de saison**, **top 3 de saison**, **Sommet d'ELO**, **Partenaire**.
- Les noms ludiques sont du texte d'interface, hors du glossaire (Q22).
- Podiums comptés en « saisons » ; « titre » n'est pas employé comme unité. « Succès » réservé au sens du glossaire
  (Q11, Q25).
- **Taux de victoire** et **ELO** d'un joueur sans match : « — » et « ??? », ni « 0 % » ni ELO de départ (Q28).
  **Saison** : la saison en cours, trimestre civil (Q29). Glossaire inchangé.
- À signaler, hors de cette feature : la fiche affiche un « ELO actuel » avant 10 matchs, alors que le glossaire
  (**Joueur classé**) dit que l'ELO n'est montré qu'à partir de 10 matchs ; le contexte est le classement.

## Faits trouvés

- La fiche joueur `/player/:uuid` est publique, sans garde de rôle (`src/routes/index.tsx:41-45`).
- La fiche montre le nom, le taux de victoire, l'ELO actuel global et saisonnier, la courbe d'ELO, l'historique des
  parties, puis les cartes Partenaires et Adversaires (`src/modules/player/Player.tsx:33-96`).
- Taux de victoire calculé comme victoires / (victoires + défaites), général et sur la première saison renvoyée
  (`src/modules/player/Player.tsx:49,59-60`) : pour 0 match, la division donne une valeur non numérique. ELO actuel
  affiché `'???'` sans historique (`src/modules/player/Player.tsx:76,82`).
- Aucun lien « ma fiche » : on atteint une fiche par un nom de joueur (`src/components/linkPlayer/LinkPlayer.tsx:25`) ;
  le joueur lié à un compte est facultatif (`src/types/User.type.ts:14`).
- Aucun endroit du dépôt ne recense les évolutions futures (`docs/README.md`, « Où écrire » ; `specs/README.md`,
  « Différence avec `docs/` ») : d'où l'issue GitHub (Q24 bis).
- Selon Tech (Q29) : la fiche lit la première saison renvoyée par l'API, qui est la dernière saison jouée, pas la
  saison en cours ; trois joueurs du seed affichent leur T2 2026 en plein T4. Le calcul de la saison en cours existe
  en 6 copies.
- Cas limite de fuseau : le backend découpe les saisons à 0 h UTC (dette hubscore). Tranché par Q32 : la fiche suit
  l'UTC ; le classement et l'accueil, au fuseau du navigateur, changent de saison 1 ou 2 h plus tôt.
- Révision du backend : `SEASON_TOP_TWO` (seuils 1, 3, 5, 8, 12) et `SEASON_TOP_THREE` (seuils 1, 3, 5, 10, 15)
  remplacent `SEASON_RUNNER_UP` et `SEASON_THIRD`, qui ne sont plus renvoyés (`specs/achievement/backend-contract.md:37-43,125-127`).
  Règles d'ex æquo du top 2 et du top 3 : hubscore `specs/achievement/1-brief.md:150-156`.
- Glossaire aligné : **Podium de saison** ne porte que `SEASON_CHAMPION` ; **Top 2 de saison**, **top 3 de saison**
  écarte « vice-champion » et « troisième de saison » pour ces succès (`docs/glossary.md:124-131`).
- Seed actuel (base construite le 2026-12-11, podiums relatifs au jour de `make rebuild`) : champion → Hamilton 1,
  Zidane 1 ; top 2 → Hamilton 2, Zidane 2 ; top 3 → Hamilton 2, Zidane 2, Rabiot 1, Sarkozy 1 ; tous au niveau 1
  (`specs/achievement/backend-contract.md:170-176`).
- Messages qui employaient « succès » au sens de réussite : `src/components/header/components/logged/Logged.tsx:34`
  (Q11) et `src/modules/newMatch/components/createPlayer/CreatePlayer.tsx:23` (Q25).
- Suppression d'un match réservée à l'admin dans l'interface (`src/modules/history/components/MatchCard.tsx:152`) ;
  recalcul de l'ELO réservé à l'admin (`src/components/header/components/logged/Logged.tsx:43-46`). Backend : les deux
  `ADMIN` (hubscore `specs/achievement/1-brief.md:42-43`).
- La carte Partenaires filtre les partenaires d'au moins 5 matchs ensemble et les trie par performance
  (`src/modules/player/components/PartnerList.tsx:15-17,25`, `src/constants.tsx:4`).
- Courbe d'ELO global : rien sous 10 points, sinon tout l'historique, 9 premiers matchs compris
  (`src/modules/player/components/Elo/GlobalElo.tsx:207-210`) ; l'ELO actuel s'affiche quel que soit le nombre de
  matchs (`src/modules/player/Player.tsx:69-77`).
- Un niveau obtenu par un match est daté du `createdAt` de ce match (hubscore `KickerEloRepository.java:65`) : utile si
  l'annonce revient un jour.
- Le backend exclut explicitement : annonce dans la réponse de création, lecture transverse, libellés et icônes,
  masquage, attribution manuelle, niveau de compte (hubscore `specs/achievement/1-brief.md`, « Hors périmètre »).

## Questions ouvertes

- Aucune.
