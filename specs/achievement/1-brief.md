# Brief : Succès sur la fiche joueur

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Branche** : `feat/achievement`
- **Date** : 2026-12-11

Entrée du cadrage : [backend-contract.md](backend-contract.md) (ce que hubscore a livré). Journal des questions :
[cadrage/tours.md](cadrage/tours.md) (Q1 à Q32).

## Besoin

Les joueurs ne mesurent leur parcours qu'avec l'ELO, le taux de victoire et le classement. Le backend hubscore attribue
désormais des **succès** à niveaux, mais rien ne les montre : un joueur ne sait ni ce qu'il a obtenu, ni ce qu'il lui
reste à faire. Le besoin est résolu quand n'importe qui voit, sur la fiche d'un joueur, tout le catalogue de ses
succès, son niveau de succès, la date de chaque niveau et la progression vers le seuil suivant, à jour dès qu'un match
est enregistré ou corrigé.

## Solution retenue

- **Où** : une section « Succès » sur la fiche joueur, la même pour tous les rôles, dans la colonne principale, entre
  les cartes « % Victoire / ELO actuel » et la courbe d'ELO. Sur mobile, elle garde ce rang. Pas de nouvelle URL, ni
  menu, ni fil d'Ariane (Q2, Q7).
- **Contenu** : tout le catalogue reçu, succès non obtenus compris. Un code inconnu de l'interface n'est pas affiché
  (Q1). Les succès les plus avancés d'abord (niveau décroissant), l'ordre du backend départageant les niveaux égaux.
- **Voir plus** (ajouté au test du 2026-12-11, pour un catalogue qui grandira) : deux lignes de la grille par défaut,
  quelle que soit sa largeur ; au-delà, un bouton « Voir les N autres succès » (« Voir 1 autre succès ») déplie le
  reste, puis devient « Voir moins ». Pas de bouton quand tout tient sur deux lignes. Sur mobile, quatre lignes
  compactes (test du 2026-12-13).
- **Carte compacte** par succès (Q8) :
    - icône, nom ludique en titre, libellé du glossaire en sous-titre (Q22) ;
    - niveau atteint (« Niveau 2 / 7 » : « niveau » seul est toléré dans l'affichage d'un succès, Q5) ;
    - date d'obtention du niveau atteint, alignée à droite de la ligne du niveau ;
    - pastille « Nouveau » à cheval sur le bord haut, à gauche, si un palier a été débloqué dans les 7 derniers jours
      glissants (7 × 24 h avant maintenant) ; une date illisible n'est jamais récente (test du 2026-12-13) ;
    - valeur actuelle face au prochain seuil (« 37 / 50 ») et barre de progression depuis le dernier seuil atteint,
      dans la couleur de rareté de la carte (gris neutre au niveau 0) ;
    - niveau 0 : carte atténuée, icône comprise, « Non obtenu » écrit, objectif visible (« 0 / 10 ») (Q1) ;
    - niveau maximal : « Niveau maximal » à la place de la progression, avec la valeur actuelle ;
    - **couleur de rareté** du niveau atteint, sur la bordure, un fond léger et l'icône : niveau 1 gris, 2 vert,
      3 bleu, 4 violet, 5 magenta, 6 rouge, 7 or, et or au-delà. Une seule couleur par carte, sans dégradé. Le niveau 0
      garde son style atténué. Les succès les plus avancés se repèrent d'un coup d'œil ;
    - **icône en filigrane**, en haut à droite, grande (quatre fois la hauteur d'un contrôle antd), très atténuée,
      légèrement floutée et coupée au quart par les bords de la carte : le texte passe devant ;
    - **badge** de la même icône, petit et carré aux coins légèrement arrondis, au premier plan dans le coin en haut à droite, dans la couleur de
      rareté ; le nom et le libellé ne passent jamais dessous ;
    - nom et libellé resserrés en un seul bloc, séparés par un écart plus grand du bloc du niveau et de la
      progression (loi de proximité, retours du test du 2026-12-11).
- **Sur mobile** (sous 768 px, test du 2026-12-13) : une ligne compacte par succès, sur une colonne, à la place de la
  carte :
    - sans badge d'icône ; le filigrane reste, centré sur le bord droit ;
    - à gauche le nom et le libellé, à droite le niveau et la valeur face au prochain seuil (la valeur seule au niveau
      maximal), barre fine dessous ;
    - la date et « Niveau maximal » ne sont que dans la fenêtre de détail ;
    - un nom ou un libellé trop long est coupé par des points de suspension ;
    - la fenêtre de détail y a une marge intérieure réduite (`--ant-padding`).
- **Fenêtre de détail**, ouverte au clic ou au clavier (Q8), dans le style de la carte (revue au test du 2026-12-11) :
    - en-tête : grand badge de l'icône dans la couleur de rareté, nom ludique, libellé ;
    - description d'une ligne ;
    - encadré teinté comme la carte : valeur actuelle en grand, « Niveau 2 / 3 » ou « Non obtenu », barre dans la
      couleur de rareté et ce qu'il reste pour le niveau suivant (« Encore 3 victoires pour le niveau 3 »), ou
      « Niveau maximal atteint » ;
    - tous les niveaux : marqueur coché dans la couleur de rareté de ce niveau s'il est atteint, cadenas atténué
      sinon, seuil avec son unité (« 40 victoires »), date ou « Non obtenu », et la part des joueurs qui l'ont obtenu
      (« 5 victoires · 61 % des joueurs », « Aucun joueur » à 0 ; arrondi à l'unité, sans jamais afficher 0 % ni
      100 % pour un niveau qu'une partie seulement des joueurs a : « < 1 % », « > 99 % »). La part vient du backend
      (`unlockedRatio`, révision hubscore du 2026-12-13 : joueurs ayant au moins un match, toutes teams).
- **Catalogue affiché** (Q4, Q22, Q30, Q31). Icônes de FontAwesome, la bibliothèque du projet, jamais d'emoji. Les
  noms ludiques sont des textes d'interface, hors du glossaire.

    | Code                | Nom (titre)     | Libellé (sous-titre)   | Valeur affichée   | Icône           | Description (détail)                                                                                                                   |
    | ------------------- | --------------- | ---------------------- | ----------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
    | `MATCHES_PLAYED`    | Habitué         | Matchs joués           | 37 / 50 matchs    | ballon          | Jouer des matchs, en 1 contre 1 ou en 2 contre 2.                                                                                      |
    | `WINS`              | Cible à abattre | Victoires              | 37 / 50 victoires | cible           | Gagner des matchs, en 1 contre 1 ou en 2 contre 2.                                                                                     |
    | `DISTINCT_PARTNERS` | Libertin        | Partenaires différents | 4 / 5 partenaires | poignée de main | Jouer en 2 contre 2 avec des partenaires différents ; un match ensemble suffit, gagné ou perdu.                                        |
    | `ELO_PEAK`          | Vers l'infini…  | Sommet d'ELO           | 1 642 / 1 700     | fusée           | Atteindre un ELO global élevé ; la valeur est le plus haut ELO global atteint.                                                         |
    | `SEASON_CHAMPION`   | Le patron       | Champion de saison     | 1 / 2 saisons     | couronne        | Finir 1er du classement d'une saison terminée ; des ex æquo partagent la place.                                                        |
    | `SEASON_TOP_TWO`    | Finaliste       | Top 2 de saison        | 1 / 3 saisons     | dame d'échecs   | Finir une saison terminée à la 2e place ou mieux : un titre de champion compte aussi ; des ex æquo partagent la place.                 |
    | `SEASON_TOP_THREE`  | Médaillé        | Top 3 de saison        | 1 / 3 saisons     | tour d'échecs   | Finir une saison terminée à la 3e place ou mieux : un titre de champion ou une 2e place compte aussi ; des ex æquo partagent la place. |

    Les icônes prennent la couleur de rareté du niveau atteint, comme leur carte : les succès de podium n'ont pas de
    couleur de médaille (retour du test du 2026-12-11). Les sous-titres n'emploient jamais « vice-champion » ni
    « troisième de saison » (glossaire).

- **Lecture seule** : aucune action dans la section, aucune annonce « succès obtenu » après un match (Q3).
- **Corrections de la fiche joueur**, là où la feature la touche :
    - l'identifiant de l'URL doit être, en entier, un UUID ; aucun appel avant cette vérification ; sinon, page
      introuvable (Q17) ;
    - si les stats du joueur échouent, joueur inconnu compris : « Impossible de charger la fiche du joueur » avec
      « Réessayer », au lieu du spinner sans fin (Q19) ;
    - la fiche d'un joueur sans match s'affiche au lieu de planter (Q27, Q28) ;
    - la valeur « Saison » des cartes « % Victoire » et « ELO actuel » lit la saison en cours, et non plus la dernière
      saison jouée (Q29, Q32).
- **Textes existants modifiés** :
    - sous-titre de la carte « Partenaires » : « Au moins 5 matchs ensemble, du + au - performant » (Q6) ;
    - recalcul de l'ELO : « Recalcul de l'ELO effectué », et « Impossible de recalculer l'ELO » en cas d'échec, par le
      feedback de la convention (`App.useApp()`) (Q11, Q20) ;
    - création d'un joueur : « Joueur créé » (Q25).
- **Fraîcheur** : les actions qui changent les succès rafraîchissent aussi les données dérivées de la fiche (Q14).

## Rôles et accès

Les succès se lisent sans compte et ne s'écrivent jamais depuis l'interface : tous les rôles voient la même chose, au
même endroit (Q2). Seuls changent les gestes, déjà existants, qui font évoluer les succès.

| Rôle        | Voit                                         | Peut faire (directement ou par effet)                                                                                                                                       | Est refusé                                                                                       |
| ----------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Anonyme     | la section Succès de la fiche de tout joueur | avec un code d'accès actif : enregistrer un match, ce qui fait évoluer les succès des joueurs du match                                                                      | toute action sur les succès (aucune n'existe) ; enregistrer un match sans code valide (existant) |
| `USER`      | idem                                         | enregistrer un match, même sans y jouer, avec le même effet                                                                                                                 | supprimer un match, recalculer l'ELO (existant) ; toute action sur les succès                    |
| `MODERATOR` | idem                                         | idem `USER`                                                                                                                                                                 | idem `USER`                                                                                      |
| `ADMIN`     | idem                                         | supprimer un match ou recalculer l'ELO : les succès de **tous** les joueurs sont réévalués, un niveau peut être retiré ; voit la réussite ou l'échec du recalcul (Q11, Q20) | attribuer ou retirer un succès à la main (aucun moyen côté backend)                              |

- Un joueur sans compte a ses succès comme les autres : ils dépendent du joueur, pas de l'utilisateur.
- Aucun accès privilégié à ses propres succès : on atteint sa fiche comme aujourd'hui (classement, historique).
- Masquer les succès dans l'interface ne protégerait rien : l'API les sert à tous. Aucune donnée de compte n'est lue ni
  affichée ; tout se déduit de données déjà publiques.
- Avant la mise en production du backend, la section est masquée pour tous les rôles, de la même façon (Q18).

## Scénarios

1. En tant que joueur, je veux voir sur ma fiche les succès que j'ai obtenus, à quel niveau de succès et depuis quand,
   afin de mesurer mon parcours.
2. En tant que joueur, je veux voir ma valeur actuelle face au prochain seuil (37 victoires sur 50), afin de savoir ce
   qu'il me reste à faire.
3. En tant que visiteur, anonyme ou connecté quel que soit son rôle, je veux voir les succès de n'importe quel joueur,
   afin de comparer les parcours.
4. En tant que joueur, je veux que ma fiche montre mes succès à jour dès que j'y reviens après un match, sans recharger
   la page.
5. En tant que joueur débutant, même sans aucun match, je veux voir ma fiche et tout le catalogue, afin de savoir quoi
   viser (Q27).
6. En tant que joueur, je veux que la colonne « Saison » de ma fiche parle de la saison en cours, et reste vide si je
   n'y ai pas encore joué, afin de ne pas lire les chiffres d'une saison passée (Q29).
7. En tant que champion d'une saison, je veux trouver sur ma fiche, au plus une heure après la fin de la saison, mes
   succès Champion, Top 2 et Top 3 de saison avancés d'une saison.
8. En tant qu'admin, je veux qu'après la suppression d'un match ou un recalcul de l'ELO les fiches montrent aussitôt les
   succès corrigés de tous les joueurs, et savoir si le recalcul a échoué afin de le relancer.
9. En tant que joueur ancien, je veux retrouver dès la mise en production mes succès historiques, datés du moment où je
   les ai obtenus.
10. En tant que visiteur, je veux que la fiche reste utilisable quand le backend des succès n'est pas encore déployé, et
    qu'une vraie panne me le dise avec un moyen de réessayer, afin de ne pas croire mes succès perdus (Q18).

## Données et contrats

- **Lecture des succès** (API hubscore) : `GET /api/v1/kicker/players/{playerId}/achievements`. **Existant** sur la
  branche hubscore `feat/achievement`, **pas encore en production**. Contrat **confirmé tel quel** (Q12) : public,
  sans pagination, une lecture par joueur.
    - `200` : tout le catalogue, dans l'ordre d'affichage, même pour un joueur sans match :

        ```json
        [
            {
                "code": "WINS",
                "level": 2,
                "currentValue": 37,
                "levels": [
                    { "level": 1, "threshold": 10, "unlockedAt": "2025-03-04T12:31:00Z" },
                    { "level": 2, "threshold": 25, "unlockedAt": "2025-06-18T17:02:00.495Z" },
                    { "level": 3, "threshold": 50, "unlockedAt": null }
                ]
            }
        ]
        ```

    - `level` : plus haut niveau obtenu, `0` si aucun. `currentValue` : nombre, ou `null` pour `ELO_PEAK` avant le
      10e match. `unlockedAt` : instant ISO 8601 en UTC, ou `null` si non obtenu.
    - Erreurs : joueur inconnu → `404` « Player not found » ; identifiant mal formé → `400`.
    - Codes actuels : `MATCHES_PLAYED`, `WINS`, `DISTINCT_PARTNERS`, `ELO_PEAK`, `SEASON_CHAMPION`, `SEASON_TOP_TWO`,
      `SEASON_TOP_THREE`. Depuis la révision du backend du 2026-12-11, `SEASON_RUNNER_UP` et `SEASON_THIRD` ne sont
      plus renvoyés ; l'interface ne les connaît pas. D'autres codes arriveront : un code inconnu est ignoré.
- **Écarts constatés avec le contrat écrit**, à gérer :
    - `unlockedAt` a parfois six décimales de secondes (`2026-04-04T00:00:00.000220Z`), pas seulement « avec ou sans
      millisecondes » : la lecture accepte 0, 3 ou 6 décimales ;
    - « aucun `401` » n'est vrai qu'une fois l'endpoint en production et sans jeton refusé. Avant le déploiement, la
      route absente répond `401` à un anonyme (refus par défaut de Spring Security, avant le routage) et `404` à un
      connecté. Un connecté dont l'API refuse le jeton reçoit aussi `401`.
- **Déploiement** : le front peut partir en production avant le backend, puisque la section est alors masquée (Q13,
  Q18). Cela remplace la mention « le front ne part pas en production avant le backend » de `backend-contract.md`.
- **Session** : cette lecture ne déclenche jamais de renouvellement de session ni de déconnexion, ni à la première
  lecture ni sur « Réessayer » (convention des endpoints publics). Sinon, chaque anonyme serait renvoyé vers
  l'identity server tant que l'endpoint n'existe pas.
- **Stats du joueur** (existant, inchangé) : pour un joueur sans match, l'API renvoie une liste de saisons vide et des
  victoires et défaites à `null`, pas à `0`. Pour un joueur inconnu à l'UUID bien formé, elle répond `400` « Player
  not found ». La liste des saisons commence par la dernière saison jouée, pas par la saison en cours.
- **Côté interface** : nom ludique, libellé du glossaire, icône, unité et description sont définis par code. Seuils,
  niveaux, valeurs et dates viennent toujours de la réponse : aucun seuil n'est codé en dur, ils peuvent changer à un
  déploiement.
- **Rafraîchissement** (Q14), avec une fabrique de clés par ressource :
    - après l'enregistrement d'un match (connecté ou par code d'accès) : les succès des joueurs du match, et les
      données dérivées (stats joueur, classements général et saisonnier, duos) ;
    - après la suppression d'un match ou un recalcul de l'ELO : les succès de tous les joueurs et les mêmes données
      dérivées.
- **Aucune écriture** ; les autres contrats sont inchangés.

## Règles métier et cas limites

- **Catalogue** : tous les succès renvoyés, les plus avancés d'abord. Un code inconnu n'est pas affiché ; un succès
  connu de l'interface mais absent de la réponse non plus.
- **Seuil atteint** : une valeur égale au seuil suffit (le 10e match donne le niveau 1 de Matchs joués).
- **Prochain seuil** : celui du premier niveau sans date. Si tous les niveaux sont datés, le niveau maximal est atteint
  et la valeur continue de croître.
- **Progression** : la barre part du dernier seuil atteint (de 0 au niveau 0) vers le prochain seuil. Exemple : Sommet
  d'ELO 1 562 entre 1 550 et 1 600 → 24 %.
- **Plusieurs niveaux d'un coup** (rattrapage, gros gain d'ELO) : chaque niveau garde sa date, parfois la même ; une
  même saison peut faire avancer trois succès de podium à la même date.
- **Sommet d'ELO** : ELO global seulement, compté à partir du 10e match (glossaire). La valeur est le sommet, pas
  l'ELO actuel ; elle ne baisse jamais en jouant.
    - Valeur vide (avant le 10e match) : « Non obtenu », sans valeur ni progression (Q23).
    - Niveau 0 avec une valeur : « 1 464 / 1 550 » écrit, **sans barre** (une barre partie de 0 serait presque pleine
      et trompeuse) ; la barre apparaît dès le niveau 1 (Q26).
    - L'interface ne mentionne ni n'explique la règle du 10e match ni l'écart avec la courbe d'ELO (Q10).
- **Partenaires différents** : un match ensemble en 2 contre 2 suffit, gagné ou perdu ; un 1 contre 1 n'en ajoute
  aucun ; un partenaire retrouvé ne compte qu'une fois.
- **Champion, top 2 et top 3 de saison** :
    - champion : saisons terminées à la 1re place ; top 2 : à la 2e place ou mieux ; top 3 : à la 3e place ou mieux ;
    - un champion avance les trois succès, un vice-champion le top 2 et le top 3, un troisième le top 3 seul ;
    - ex æquo : les places suivantes sont sautées (1, 1, 3 : les deux champions comptent pour les trois succès, le 3e
      pour le top 3 seul) ; la saison en cours ne compte jamais ;
    - un niveau est daté de la fin de la saison qui l'a fait franchir et apparaît au plus une heure après ;
    - la valeur compte les saisons et peut monter sans nouveau niveau ; l'interface ne calcule rien, elle affiche ce
      que l'API renvoie.
- **Dates** : date seule, `jj/mm/aaaa`, pour tous les succès, podiums compris (Q9), dans le fuseau `Europe/Paris` quel
  que soit le navigateur (Q15 bis). Un instant UTC proche de minuit change de jour (`2026-03-31T22:30:00Z` →
  01/04/2026). Les autres dates de l'application restent au fuseau du navigateur (dette, Q21).
- **Nombres** au format français (« 1 642 »), seuils jusqu'à 5 000.
- **Un succès ne se perd jamais en jouant.** Il peut disparaître après une correction par un admin ou un changement du
  catalogue : la fiche montre l'état actuel, sans signaler le retrait.
- **Joueur sans match** (Q27, Q28) : la fiche s'affiche, catalogue au niveau 0, Sommet d'ELO sans valeur, aucune date,
  « Aucun succès obtenu pour l'instant » en tête de section. « % Victoire » affiche « — » en Général et en Saison (ni
  « 0 % », ni valeur non numérique) ; « ELO actuel » garde son « ??? », comme tout joueur de moins de 10 matchs. L'ELO
  de départ n'est jamais affiché (glossaire). La courbe, l'historique, Partenaires et Adversaires gardent leurs états
  vides existants.
- **Saison de la fiche** (Q29, Q32) : « Saison » désigne la saison en cours (trimestre civil), cherchée dans la liste
  quel que soit son ordre. Un joueur qui n'y a pas joué voit « — » pour le pourcentage et « ??? » pour l'ELO. La saison
  en cours se calcule **en UTC**, comme le découpage actuel du backend, pour ne jamais contredire l'historique du
  joueur : le 1er jour d'un trimestre, entre 0 h et 1 h ou 2 h à Paris, la fiche peut encore montrer la saison
  précédente alors que le classement et l'accueil (fuseau du navigateur) montrent déjà la nouvelle. Ce décalage est
  accepté et noté en dette, lié à la dette de fuseau hubscore.
- **Vocabulaire** : « Succès » ne s'emploie qu'au sens du glossaire, dans toute l'application (Q11, Q25).
  « Vice-champion » et « troisième de saison » sont des places, pas des succès.

## États et erreurs

« Nominal » désigne ici le cas où tout marche, pour ne pas confondre avec le terme métier **succès**.

- **Nominal** : la section affiche les cartes décrites plus haut ; le détail s'ouvre au clic, à Entrée ou Espace, se
  ferme par « Fermer », Échap ou un clic à côté, et rend le focus à la carte d'origine.
- **Vide** :
    - aucun succès obtenu : tout le catalogue, cartes atténuées « Non obtenu », et « Aucun succès obtenu pour
      l'instant » en tête de section (Q1) ;
    - rien à afficher après le filtrage des codes inconnus (cas théorique) : « Aucun succès à afficher ».
- **Erreur de la lecture des succès** (Q18) :
    - `401` ou `404` (endpoint absent avant le déploiement du backend, ou joueur inconnu) : la section disparaît
      aussitôt, sans nouvelle tentative ; le reste de la fiche s'affiche ;
    - tout autre échec (erreur serveur, réseau, `400`) : « Impossible de charger les succès » avec « Réessayer », dans
      la section seule, après les nouvelles tentatives par défaut ;
    - jamais de renouvellement de session ni de déconnexion.
- **Erreur de la fiche** :
    - identifiant qui n'est pas, en entier, un UUID (lien piégé compris) : page introuvable, sans aucun appel à l'API
      (Q17) ;
    - échec des stats, joueur inconnu compris : « Impossible de charger la fiche du joueur » avec « Réessayer » (Q19),
      après environ 7 s de nouvelles tentatives.
- **Erreur du recalcul de l'ELO** : « Impossible de recalculer l'ELO » (Q20).
- **Chargement** : la fiche comme aujourd'hui ; la section, un squelette à la forme de la grille de cartes (des lignes
  compactes sur mobile), sans saut de mise en page. Sur `401` / `404`, le squelette apparaît un instant puis disparaît.
- **Confirmation** : aucune dans la section (lecture seule). Après le recalcul : « Recalcul de l'ELO effectué » ; après
  la création d'un joueur : « Joueur créé ».
- **Accessibilité** : chaque carte est focalisable avec un focus visible ; la fenêtre garde le focus ; « Non obtenu »
  et « Niveau maximal » sont écrits ; une barre a toujours sa valeur en texte ; le style atténué reste lisible en
  thème clair et sombre ; sous 768 px, ni débordement ni texte coupé, dans la grille comme dans la fenêtre, hormis les
  points de suspension d'une ligne compacte (le texte entier est dans la fenêtre).

## Tests

Règle du profil : toute logique pure créée ou modifiée a un test colocalisé. Aucun test ne dépend de l'API, du fuseau
de la machine (suite en UTC) ni de la date du jour. Les données de test reprennent des réponses réelles réduites, avec
leurs propres instants et des **seuils différents du catalogue actuel**.

- **Logique pure** :
    - sélection et ordre : niveau décroissant, ordre de la réponse entre niveaux égaux ; code inconnu ignoré (dont `SEASON_RUNNER_UP`,
      `SEASON_THIRD`) ; code connu absent non affiché ; liste vide ;
    - catalogue : chacun des 7 codes a son nom ludique, son libellé, son icône et son unité ;
    - prochain seuil, niveau maximal, valeur au seuil exact, progression depuis le dernier seuil atteint ;
    - Sommet d'ELO : valeur vide → « Non obtenu » sans valeur ni barre ; niveau 0 avec valeur → sans barre ; niveau 1
      → barre ;
    - « aucun succès obtenu » vrai seulement si tous les succès affichés sont au niveau 0 ;
    - couleur de rareté : aucune au niveau 0, puis gris, vert, bleu, violet, magenta, rouge et or du niveau 1 au
      niveau 7, or au-delà ;
    - dates : lecture avec 0, 3 et 6 décimales ; format `jj/mm/aaaa` en `Europe/Paris` aux instants qui changent de
      jour, en heure d'été et d'hiver (`2026-07-01T00:00:00Z` → 01/07/2026, `2026-12-31T23:30:00Z` → 01/01/2027) ;
    - tri des erreurs de lecture : `401` et `404` → masquer sans nouvelle tentative ; `400`, `500`, `503`, erreur
      réseau → état d'erreur ;
    - identifiant de la fiche : UUID valide accepté ; UUID entouré d'autres caractères, chaîne vide et UUID en
      majuscules refusés ;
    - % de victoire d'un joueur sans match → « — », jamais « NaN » ;
    - saison en cours, en UTC, horloge figée : milieu de trimestre (`2026-11-15T12:00:00Z` → T4 2026), premier instant
      (`2027-01-01T00:00:00Z` → T1 2027), dernier instant (`2026-12-31T23:59:59.999Z` → T4 2026), Paris déjà au
      trimestre suivant (`2026-12-31T23:30:00Z` → T4 2026 ; `2026-06-30T22:30:00Z` → T2 2026). Ces cas tournent aussi
      sous un fuseau fixé autre qu'UTC (par exemple `Europe/Paris`), puis restauré : sous UTC seul, un calcul local et
      un calcul UTC donnent le même résultat ;
    - valeur « Saison » : joueur qui a joué cette saison → ses valeurs ; absent cette saison → « — » et « ??? » ;
      saisons dans un ordre quelconque.
- **Composants**, à partir de données fournies au test (pas de mock HTTP sans ADR) : carte obtenue, carte « Non
  obtenu » atténuée, niveau maximal, Sommet d'ELO sans valeur et au niveau 0, phrase « Aucun succès obtenu pour
  l'instant », ouverture du détail au clic et au clavier, chargement, erreur avec « Réessayer », section absente.
- **Hooks de données** : pas de test (convention) ; clés, invalidations, absence de nouvelle tentative sur `401` /
  `404` et absence de renouvellement de session se prouvent à la relecture du diff.

## Critères d'acceptation

Moyens communs des vérifications réelles : l'API lancée depuis le worktree hubscore `feat-achievement` (port 8080), le
front sur 5173 (`make dev`), un navigateur sans session. Le seed dépend du jour de sa construction : chaque vérification
compare la fiche à la réponse de l'endpoint et au classement de saison affiché ; les joueurs cités valent pour la base
actuelle (construite le 2026-12-11).

- [ ] La section « Succès » est entre les cartes et la courbe d'ELO, avec les 7 succès, les plus avancés d'abord, chacun
      avec son nom ludique, son libellé, son icône, son niveau, sa valeur et son seuil tels que l'API les donne ; les
      couleurs de rareté restent lisibles en thème clair et sombre : prouvé par les tests de logique pure,
      puis en conditions réelles sur Lewis Hamilton (champion 1, top 2 et top 3 à 2) ; moyens : communs.
- [ ] Les dates s'affichent en `jj/mm/aaaa` à l'heure de Paris, podiums compris : prouvé par les tests de format (seuls
      à couvrir un changement de jour), puis en conditions réelles (Hamilton : champion, top 2 et top 3 au même jour ;
      Sommet d'ELO 1 550 et 1 600 au même jour dans le détail) ; moyens : communs.
- [ ] La progression s'affiche « valeur / prochain seuil » avec sa barre depuis le dernier seuil atteint, et le niveau
      maximal est dit : prouvé par les tests (aucun joueur du seed au niveau maximal), puis en conditions réelles
      (Nicolas Sarkozy 22 / 25 victoires ; Hamilton top 2 à 2 / 3) ; moyens : communs.
- [ ] Les places ex æquo s'affichent comme l'API les donne : prouvé par test seulement (aucun ex æquo dans la base) ;
      moyens : aucun.
- [ ] Aucun seuil n'est codé en dur : prouvé par la relecture du diff et les tests à seuils fictifs ; moyens : aucun.
- [ ] Le Sommet d'ELO sans valeur affiche « Non obtenu » sans valeur ni barre, et au niveau 0 avec une valeur, valeur et
      seuil sans barre : prouvé par les tests et en conditions réelles (Lou de Saint-Croix ; John Doe 1 464 / 1 550) ;
      moyens : communs.
- [ ] Un joueur sans succès voit « Aucun succès obtenu pour l'instant » et toutes les cartes « Non obtenu » : prouvé
      par test de composant et en conditions réelles sur Lou de Saint-Croix ; moyens : communs.
- [ ] La fiche d'un joueur sans match s'affiche sans plantage, catalogue à 0, « — » pour les deux pourcentages et
      « ??? » pour l'ELO : prouvé par les tests et en conditions réelles sur Elise Belleplace (Colin Dalaska aussi après
      `make rebuild`) ; moyens : communs.
- [ ] La valeur « Saison » est celle de la saison en cours, ou « — » et « ??? » si le joueur n'y a pas joué : prouvé
      par les tests, puis en conditions réelles comparé aux stats du joueur (Lou de Saint-Croix, Lahad Miqloo, Adiboo
      Padidé : « — » ; Hamilton : 77 % sur le T4 2026) ; moyens : communs.
- [ ] La saison en cours se calcule en UTC, y compris quand Paris est déjà au trimestre suivant : prouvé seulement par
      les tests de frontière, qui tournent aussi sous un fuseau autre qu'UTC ; moyens : aucun.
- [ ] Le détail d'un succès s'ouvre au clic et au clavier et liste tous ses niveaux (seuil, date ou « Non obtenu ») :
      prouvé par test de composant et en conditions réelles ; moyens : communs.
- [ ] Après un match enregistré par code d'accès qui franchit un seuil, la fiche est à jour sans rechargement : prouvé
      par la relecture des invalidations et en conditions réelles, en trois temps : `make rebuild` dans le worktree
      hubscore (Niki Lauda revient à 9 matchs), 10e match de Niki Lauda par le code `PUBLIC` (Matchs joués au niveau 1
      daté du jour, Sommet d'ELO avec une valeur), puis `make rebuild` pour remettre le seed (Q16) ; moyens : code
      `PUBLIC` du seed, accord de l'utilisateur pour `make rebuild`.
- [ ] Après un match, une suppression ou un recalcul, les succès et les données dérivées (stats joueur, classements,
      duos) sont invalidés : prouvé par la relecture du diff ; moyens : aucun.
- [ ] Même parcours pour un match enregistré connecté : en conditions réelles avec la session ouverte, sinon checklist
      de l'utilisateur ; moyens : compte `USER` du seed, identity server local (8081).
- [ ] Suppression d'un match et recalcul de l'ELO : les fiches sont à jour et le recalcul affiche « Recalcul de l'ELO
      effectué » : prouvé en conditions réelles avec une session admin, sinon checklist de l'utilisateur ; l'échec
      (« Impossible de recalculer l'ELO ») par la relecture du diff ; moyens : compte admin du seed, identity server
      local.
- [ ] Lecture des succès en `401` ou `404` : section absente aussitôt, fiche utilisable, personne déconnecté ni
      redirigé : prouvé par le test du tri des erreurs, un test de composant et la relecture (ni nouvelle tentative, ni
      renouvellement de session) ; si le front part en production avant le backend, checklist de l'utilisateur (une
      fiche ouverte en anonyme puis connecté) ; moyens : accès à la production.
- [ ] Autre échec de la lecture des succès : « Impossible de charger les succès » et « Réessayer » dans la section, le
      reste de la fiche affiché : prouvé par le test du tri des erreurs et un test de composant (non provocable seul en
      conditions réelles) ; moyens : aucun.
- [ ] Un UUID bien formé mais inconnu (`00000000-0000-0000-0000-000000000000`) affiche « Impossible de charger la fiche
      du joueur » et « Réessayer », jamais un spinner sans fin : prouvé en conditions réelles ; moyens : communs.
- [ ] Un lien piégé (`/player/..%2F..%2Fadmin%2Fkicker-match-codes%23<uuid>`) ou un identifiant invalide mène à la page
      introuvable sans appel à l'API : prouvé par le test de la vérification, la relecture et en conditions réelles ;
      moyens : communs.
- [ ] La carte « Partenaires » a pour sous-titre « Au moins 5 matchs ensemble, du + au - performant » : prouvé en
      conditions réelles ; moyens : communs.
- [ ] Le message de création d'un joueur est « Joueur créé » : prouvé par la relecture du diff ; moyens : aucun.
- [ ] Un visiteur anonyme voit les succès : prouvé en conditions réelles sans session ; moyens : communs.
- [ ] La fiche passe la vérification du profil : thème clair et sombre, largeur mobile sous 768 px (section visible en
      lignes compactes, rien de coupé hormis les points de suspension), chargement, vide, navigation et rechargement
      sur l'URL : prouvé en conditions réelles ; moyens :
      port 5173 libre.
- [ ] Dette et doc à jour : prouvé par la relecture du diff de `docs/` ; moyens : aucun.
    - Lignes P1 soldées et retirées : invalidations après les mutations (Q14), spinner sans fin et identifiant non
      vérifié de la fiche (Q17, Q19), échec muet du recalcul (Q20).
    - Lignes ajoutées : dates existantes au fuseau du navigateur alors que les dates de succès sont en `Europe/Paris`
      (Q21) ; saison en cours calculée en UTC, liée à la dette de fuseau hubscore (Q32) ; aucun filet d'erreur de
      rendu (une erreur de rendu démonte toute l'app) ; le type des stats joueur déclare un classement que l'API ne
      renvoie pas.
    - Ligne P3 existante des 6 copies du calcul de la saison en cours : elle pointe vers la nouvelle fonction partagée
      (Q29).
- [ ] `npm run lint` → 0 erreur, `npm run build` → exit 0, `npm test` → 0 échec, CI de la PR verte ; moyens : aucun.

## Hors périmètre

- Toute annonce d'un niveau de succès obtenu, après un match ou ailleurs (Q3).
- Le bouton « Voir ma fiche » en haut de l'écran : évolution portée par une issue GitHub avec un brief rapide (besoin,
  idée du bouton, lien vers ce brief), créée à la validation de ce brief (Q2, Q24 bis). Le lien entre l'utilisateur
  connecté et son joueur viendra de son profil, jamais d'un paramètre modifiable.
- Les succès ailleurs que sur la fiche joueur (classement, historique, duo, accueil) : le contrat ne permet qu'une
  lecture par joueur (Q2, Q12) ; qui a obtenu un succès, rareté, total ou classement des succès.
- Expliquer la règle du 10e match du Sommet d'ELO ou son écart avec la courbe d'ELO (Q10).
- La page introuvable pour un joueur inconnu à l'UUID bien formé : il tombe dans l'état d'erreur de la fiche (Q19).
- Les écarts de convention P2 des fichiers touchés (styles inline, `React.memo`, import interne d'antd,
  `message.useMessage()` de la création d'un joueur) : PR de migration (Q19). La fiche joueur reste dans son dossier
  actuel.
- Remplacer les 6 copies existantes du calcul de la saison en cours : dette P3 (Q29).
- Changer le « ??? » de l'ELO actuel des joueurs de moins de 10 matchs (Q28).
- Toute action sur les succès dans l'interface : attribuer, retirer, masquer les siens ; avertir l'admin, avant une
  suppression ou un recalcul, que des succès peuvent être retirés.
- Tout changement du backend : notification, lecture groupée, fuseau de la fin de saison, `404` pour un joueur inconnu
  sur les stats ; le choix et le calage des seuils.
- Le passage des dates existantes en `Europe/Paris` (dette, Q21) ; un filet d'erreur de rendu global.

## Décisions

- **Q1 a** : catalogue complet, niveau, date, progression, détail à la demande ; non obtenus atténués avec « Non
  obtenu » ; phrase si aucun succès ; ordre du backend, remplacé au test du 2026-12-11 par le niveau décroissant
  avec l'ajout du « Voir plus ».
- **Q2 a, Q24 bis a** : fiche joueur seulement, pareil pour tous les rôles ; bouton « Voir ma fiche » porté par une
  issue GitHub avec un brief rapide (`specs/` est une archive, et un dossier `specs/<kebab>/` déjà sur `dev` passerait
  pour une feature livrée).
- **Q3 d** : pas d'annonce « succès obtenu » dans cette feature.
- **Q4, Q22 a, Q30 c, Q31 a** : icônes FontAwesome, pas d'emoji ; nom ludique en titre, libellé du glossaire en
  sous-titre ; noms Habitué, Cible à abattre, Libertin, Vers l'infini…, Le patron, Finaliste, Médaillé ;
  icônes ballon, cible, poignée de main, fusée, couronne, dame d'échecs, tour d'échecs. « Finaliste » et « Médaillé »
  incluent le champion, comme les succès. Révisé au test du 2026-12-11 : noms de podium (« Sur le trône »,
  « Famille royale », « À la cour » refusés) et couleurs de médaille remplacées par la couleur de rareté du niveau.
- **Q5 d** : « niveau » seul toléré dans l'affichage d'un succès (glossaire mis à jour).
- **Q6** : sous-titre de la carte « Partenaires » aligné sur son filtre.
- **Q7 a, Q8 a** : section entre les cartes et la courbe d'ELO ; cartes compactes, détail dans une fenêtre.
- **Q9 b, Q15 bis a, Q21 a** : date seule pour tous ; dates de succès en `Europe/Paris` ; dette front seule pour les
  autres dates (renvoyer des instants UTC est la convention de l'API).
- **Q10** : aucune mention ni explication de la règle du 10e match, malgré la demande du brief backend.
- **Q11 a, Q20 a, Q25 a** : « Recalcul de l'ELO effectué », « Impossible de recalculer l'ELO », « Joueur créé » :
  « succès » n'a qu'un sens dans l'application.
- **Q12 a** : contrat confirmé tel quel, une lecture par joueur.
- **Q13, Q18 a** : le front peut partir avant le backend ; section masquée sur `401` / `404` sans nouvelle tentative,
  erreur standard avec « Réessayer » sinon. Ce n'est pas un écart à la convention de feedback : une route absente
  n'est pas une panne, et toute vraie panne garde l'état d'erreur.
- **Q14 a** : les mutations invalident les succès et les données dérivées, avec des fabriques de clés.
- **Q16 a** : la vérification écrit dans la base locale hubscore, puis `make rebuild`.
- **Q17 a** : UUID entier exigé, aucun appel avant la vérification (ferme une traversée de chemin par l'identifiant).
- **Q19 a, Q27 b** : état d'erreur de la fiche, joueur inconnu compris ; fiche d'un joueur sans match corrigée ; les
  P2 des fichiers touchés attendent la PR de migration.
- **Q23 a, Q26 a** : Sommet d'ELO vide → « Non obtenu » ; pas de barre au niveau 0 pour ce succès seulement.
- **Q28 b** : « — » pour les deux pourcentages du joueur sans match ; « ELO actuel » garde « ??? ».
- **Q29 a, Q32 a** : « Saison » lit la saison en cours, vide si le joueur n'y a pas joué ; fonction partagée et
  testée, calculée en UTC comme le backend (décalage accepté de 1 à 2 h par trimestre avec le classement et l'accueil,
  noté en dette).
- **Conventions** : un seul écart accepté, ajouté à la planification. Quand le recalcul de l'ELO échoue, le texte fixe
  « Impossible de recalculer l'ELO » s'affiche, sans le message de l'API. La règle « message de l'API d'abord » de
  `docs/conventions/ui-feedback.md` ne s'applique donc pas ici, car les messages de hubscore sont en anglais. Le
  nouveau code suit les conventions ; les écarts du code existant touché restent en dette (Q19).
- **Aucun ADR** : aucune décision difficile à défaire ni nouvelle librairie.

## Glossaire

- Ajoutés : **Podium de saison** (`SEASON_CHAMPION`), **Top 2 de saison**, **top 3 de saison** (`SEASON_TOP_TWO`,
  `SEASON_TOP_THREE`), **Sommet d'ELO** (`ELO_PEAK`), et la section **Succès** : **Succès** (`Achievement`), **Niveau
  de succès** (`level`). Alignés sur le glossaire hubscore, révision top 2 / top 3 comprise.
- Exception propre à l'interface (Q5) : « niveau » seul est toléré à l'intérieur de l'affichage d'un succès. Reportée
  dans le glossaire hubscore (commit sur sa branche `feat/achievement`).
- Les noms ludiques sont des textes d'interface, hors du glossaire.
