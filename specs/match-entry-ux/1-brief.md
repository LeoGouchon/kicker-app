# Brief : ergonomie de l'enregistrement d'un match

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Branche** : `feat/match-entry-ux`
- **Date** : 2026-12-23

Les points marqués _(défaut)_ n'ont pas été posés à l'utilisateur : ils sont proposés par le cadrage et validés avec ce
brief. Le détail des échanges est dans `cadrage/tours.md`.

## Besoin

Enregistrer un match est pénible sur tout le parcours, surtout sur mobile, debout et juste après la partie. Un 2 contre 2
demande environ 11 touchers, 4 ouvertures du clavier et 2 à 3 glissements (estimé d'après le code) : quatre listes avec
recherche, une rangée de scores où 8, 9 et 10 sont hors de l'écran, un bouton d'envoi en bas de page.

Deux pages font la même chose, l'une pour les connectés, l'autre avec un code d'accès, et rien n'empêche deux joueurs
d'enregistrer chacun le même match.

C'est résolu quand on enregistre un 2 contre 2 vite, d'une main, sur un seul écran et sans clavier imposé, connecté ou
non.

## Solution retenue

**Une seule page**, `/new-match`, ouverte à tous. Elle demande le code d'accès seulement si on n'est pas connecté.
`/public-new-match` disparaît et redirige vers `/new-match`, pour que les anciens liens marchent _(défaut)_. Le menu et
l'accueil mènent tout le monde à la même adresse.

1. **Choix 1 contre 1 ou 2 contre 2** visible en haut, sur « 2 contre 2 » au départ.
2. **Une carte par équipe**, A puis B, l'une sous l'autre. Chaque carte contient les joueurs de l'équipe **et son score** :
   une rangée de 0 à 10, en grands boutons, ouverte directement du côté du 10.
3. **Panneau de joueurs**, ouvert en touchant une case : « Derniers à avoir joué », puis tous les autres joueurs, avec une
   recherche facultative. Après un choix, il passe à la case vide suivante et se ferme quand la composition est complète.
4. **Code d'accès**, après les scores, **seulement sans connexion**, avec un lien « Se connecter » _(défaut)_.
5. **« Enregistrer »** toujours visible, collé en bas de l'écran sur mobile.
6. **Bandeau fin, collé en haut de l'écran**, après l'enregistrement : on reste sur la page. Il tient sur une ligne : le
   match enregistré, en texte défilant sur mobile, puis un lien « Historique » et une croix, fixes à droite.
7. **Vérification des doublons** à l'enregistrement : si un match similaire vient d'être enregistré, l'app prévient et
   demande confirmation, sans bloquer.

```
[ Enregistré - Léa M / M…  Historique  x ]
 [1 contre 1] [2 contre 2 ✓]        Panneau de joueurs
+- Équipe A -------------------+   +--------------------------+
| [ Léa M     ] [ Max D     ]  |   | Équipe B, joueur 2       |
| Score                        |   | [ Rechercher...        ] |
| ░6] [ 7 ] [ 8 ] [ 9 ] [10✓]  |   | Derniers à avoir joué    |
+- Équipe B -------------------+   | [~Léa M~] [Ana R] [Zoé L]|
| [ Tom B     ] [ + Joueur 2 ] |   | [Équipe A]               |
| Score                        |   | Tous les joueurs         |
| ░6] [7✓] [ 8 ] [ 9 ] [10 ]   |   | [Alix P] [Bob T] ...     |
+------------------------------+   +--------------------------+
 Code d'accès  (sans connexion)
 [ SUMMER123                 ]
+------------------------------+
| [       Enregistrer        ] |
+------------------------------+
```

Le croquis montre tout à la fois (`~Léa M~` = nom barré) ; en vrai, le bandeau apparaît après l'envoi, sur un formulaire
vidé. Le parcours est le même sur ordinateur, avec plus de place.

## Rôles et accès

Personne ne gagne de droit : un anonyme enregistre toujours avec un code, un connecté toujours sans. Seul l'écran est
commun. Le backend reste le seul garant.

| Rôle                         | Voit                                   | Peut faire                                        | Est refusé                   |
| ---------------------------- | -------------------------------------- | ------------------------------------------------- | ---------------------------- |
| Anonyme                      | la page, avec le champ du code d'accès | enregistrer un match avec un code d'accès valide  | tout code absent ou invalide |
| `USER`, `MODERATOR`, `ADMIN` | la page, sans le champ du code         | enregistrer un match sans code, même sans y jouer | rien                         |

- Tant que la connexion se vérifie, le champ du code n'apparaît pas et l'envoi attend : pas de champ qui clignote pour un
  connecté _(défaut)_.
- Changer d'état de connexion sur la page ajoute ou retire le champ du code. Un code saisi n'est jamais envoyé une fois
  connecté _(défaut)_.

## Scénarios

1. En tant que joueur connecté, je veux enregistrer sur mon téléphone le match que je viens de finir, afin que l'ELO et le
   classement soient à jour tout de suite.
2. En tant qu'anonyme muni d'un code d'accès, je veux la même saisie rapide, afin d'enregistrer un match sans compte.
3. En tant que joueur, je veux voir clairement les équipes et le score avant d'enregistrer, car seul un admin peut
   supprimer un match erroné.
4. En tant qu'utilisateur qui n'a pas joué, je veux enregistrer le match des autres sans devoir me retirer d'une équipe.
5. En tant que joueur, je veux savoir si un autre a déjà enregistré notre match, afin de ne pas fausser l'ELO.

## Données et contrats

Tous les échanges existent déjà ; aucun changement dans hubscore.

- **Enregistrer un match, connecté** et **avec un code d'accès** : existants, contrat inchangé. Un 1 contre 1 s'envoie
  sans second joueur. La réponse contient le match, ce qui suffit au bandeau.
- **Lister les joueurs** : existant, public, 50 par page au plus, sans recherche ni ordre garanti. L'app charge toutes les
  pages, retire les doublons, trie et cherche elle-même.
- **Lister les matchs** : existant, public, du plus récent au plus ancien. Source des « Derniers à avoir joué », de la
  vérification des doublons, avec ou sans connexion.
- **Rien n'est stocké sur l'appareil**, ni code d'accès, ni joueurs.

## Règles métier et cas limites

### Joueurs

- Tout joueur peut être choisi, au-delà du 50e. Limite acceptée : sans ordre garanti côté API, un joueur peut en théorie
  manquer entre deux pages.
- **Derniers à avoir joué** : tous les joueurs des **5 derniers matchs** enregistrés, par n'importe qui et quelle que soit
  leur date, du plus récent au plus ancien et sans doublon (2 à 20 joueurs). Ils ne réapparaissent pas dans la liste complète. Sans match, ou si les matchs ne se
  chargent pas, la liste complète s'affiche seule, sans erreur bloquante _(défaut)_.
- Aucun joueur n'est prérempli, pas même celui du compte connecté.
- Un joueur déjà placé reste visible mais non sélectionnable : son nom est barré, avec un tag « Équipe A » ou « Équipe B ».
- Toucher une case remplie permet de changer le joueur. Une **croix** dans la case, celle d'antd, le retire d'un toucher, sans
  ouvrir le panneau ni modifier les autres cases ou le score.
- La recherche ignore la casse et les accents, dans les deux sens : « leo » et « LÉO » trouvent « Léo » _(défaut)_.
- Un joueur s'affiche « Prénom N ». Seuls les homonymes de même initiale s'affichent avec leur nom complet, déjà public
  sur leur fiche _(défaut)_.

### 1 contre 1 ou 2 contre 2

- Il faut 2 joueurs en 1 contre 1, 4 en 2 contre 2, tous distincts.
- Repasser en 1 contre 1 retire les seconds joueurs, qui ne sont jamais envoyés. Les premiers et le score restent
  _(défaut)_.
- L'écran écrit « 1 contre 1 » et « 2 contre 2 », sans parler de « mode » ni de « format ».

### Score

- Les choix de 0 à 10 restent disponibles pour chaque équipe, en ordre croissant. La rangée s'ouvre côté 10 ; les petits
  scores s'atteignent en glissant. Aucun score n'est choisi d'avance _(défaut)_.
- Boutons de 48 × 48 px, espacés de 8 px. À 360 px, 6 à 10 sont visibles en entier au départ (estimé). Un fondu signale
  qu'il reste des scores à gauche. Sur grand écran, les 11 boutons tiennent sans défiler _(défaut)_.
- La rangée ne bouge pas quand on choisit un score et revient côté 10 quand il est vidé _(défaut)_.
- Valide si **exactement un** des deux scores vaut 10. Un 0 est un score saisi, pas un score absent. Un score invalide
  peut être saisi, mais rien n'est envoyé.

| Équipe A | Équipe B   | Attendu                                                      |
| -------- | ---------- | ------------------------------------------------------------ |
| 10       | 0          | accepté                                                      |
| 0        | 10         | accepté                                                      |
| 10       | 9          | accepté                                                      |
| 10       | 10         | refusé (l'API l'accepterait)                                 |
| 0        | 0          | refusé (le formulaire actuel le laisse passer, l'API refuse) |
| 7        | 0          | refusé (le formulaire actuel le laisse passer, l'API refuse) |
| 0        | 7          | refusé                                                       |
| 7        | 3          | refusé                                                       |
| 10 ou 0  | non choisi | refusé, score à compléter                                    |

### Doublons

- **Match similaire** : mêmes joueurs dans chaque équipe et même score, enregistré il y a moins d'une heure, parmi les 5
  derniers matchs _(défaut)_. L'ordre des joueurs dans l'équipe et le côté A ou B ne comptent pas : Léa et Max 10 - 7 Tom
  et Ana est similaire à Ana et Tom 7 - 10 Max et Léa.
- Les derniers matchs sont **redemandés à l'API juste avant l'envoi** (refetch), sans se fier au cache : quelqu'un
  a pu enregistrer le match sur un autre appareil.
- Un match similaire **prévient sans bloquer** : une revanche peut finir sur le même score. Une fenêtre de confirmation
  dit qu'un match entre les mêmes joueurs, avec le même score, a été enregistré récemment. Elle montre ce match et depuis
  quand, et propose « Enregistrer quand même » ou « Annuler », qui garde la saisie.
- L'auteur du match trouvé n'est pas affiché : hubscore l'enregistre pour un match saisi connecté, mais ne le renvoie pas.
- Si la vérification échoue, l'enregistrement continue _(défaut)_. Deux envois au même instant peuvent encore passer :
  seul le backend pourrait l'empêcher.

### Après l'enregistrement

- Joueurs et score sont vidés tout de suite, donc un nouvel appui ne crée pas de doublon. Le choix 1 contre 1 ou 2 contre 2
  et le code d'accès restent _(défaut)_.
- Le bandeau (`Alert` d'antd) fait une ligne d'environ 44 px, sous l'en-tête, sur toute la largeur. Il reste visible quand
  la page défile. Il dit « Enregistré - Léa M / Max D 10-7 Tom B / Ana R ». Sur mobile, ce texte défile en
  boucle ; toucher ou survoler le bandeau le met en pause. Sur grand écran, il est fixe. Si l'utilisateur réduit les
  animations, il ne défile pas et passe à la ligne si besoin.
- Sa seule action est le lien « Historique », qui reste fixe à droite. Pour saisir un autre match, le formulaire est déjà vide.
- Le bandeau ne disparaît jamais seul : il part avec la croix ou une nouvelle saisie _(défaut)_.

### Code d'accès

- Il est gardé tant qu'on reste sur la page, après un succès comme après un échec, et reste modifiable. Il est perdu au
  rechargement ou en quittant la page, y compris vers l'historique.
- Il n'apparaît ni dans une URL, ni dans un message, ni dans la console (il y est écrit aujourd'hui en cas d'échec).

## États et erreurs

- **Chargement des joueurs** : squelette de même taille, sans saut de mise en page.
- **Échec du chargement des joueurs**, même d'une seule page : message et « Réessayer », saisie gardée. Jamais de liste
  incomplète sans le dire.
- **Vide** : « Aucun joueur trouvé » pour une recherche sans résultat ; texte distinct s'il n'y a aucun joueur.
- **Saisie incomplète ou invalide** : le bouton reste actif ; l'appui montre l'erreur à côté du champ et y amène.
  « Un des deux scores doit être égal à 10 » ; pour 10 - 10, le texte précise qu'une seule équipe peut avoir 10.
- **Envoi en cours** (vérification des doublons comprise) : bouton en chargement ; un double appui ne crée qu'un match.
- **Succès** : bandeau décrit plus haut, annoncé aux lecteurs d'écran.
- **Échec de l'envoi** : bandeau d'erreur au même endroit, sur plusieurs lignes si besoin, toute la saisie gardée, aucun nouvel envoi automatique. Le
  texte est en français, jamais celui de l'API :

| Cause                             | Le message dit                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Code refusé (401, sans connexion) | le code n'est pas accepté, sans dire s'il est inconnu, expiré ou révoqué ; signalé sur le champ du code |
| Trop d'essais (429)               | patienter avant de réessayer, sans dire que le code est faux                                            |
| Saisie refusée par l'API (400)    | le match est refusé, vérifier les joueurs et le score                                                   |
| Pas de réponse (réseau)           | vérifier l'historique (avec le lien) avant de réessayer : le match a pu être créé                       |
| Autre erreur                      | impossible d'enregistrer le match, réessayer                                                            |

Connecté, une session expirée garde le comportement actuel de l'app.

**Accessibilité** _(défaut)_ :

- chaque case et chaque rangée annonce son équipe (« Score de l'équipe A ») ; une rangée se parcourt aux flèches ;
- cibles tactiles d'au moins 44 px ; le score choisi se distingue aussi sans la couleur ;
- ouvrir le panneau n'ouvre pas le clavier ; à sa fermeture, le focus revient à la case, ou va au score si la composition
  est complète ;
- le bandeau est annoncé sans prendre le focus ; pas de défilement animé si l'utilisateur réduit les animations ;
- texte des champs à 16 px sur mobile, pour éviter le zoom automatique de Safari iOS (petite exception aux 14 px de
  l'identité visuelle).

## Tests

- **Tests unitaires** (logique pure) : règle de score (tout le tableau), composition 1 contre 1 ou 2 contre 2, joueurs
  disponibles, ordre et dédoublonnage de la liste, homonymes, match similaire, recherche, réunion des pages de joueurs, texte d'erreur
  selon la cause.
- **Tests de composant** (API simulée) : envoi des bons joueurs et scores, changement de composition, panneau, échec avec
  saisie gardée, succès et son bandeau, code d'accès selon la connexion, avertissement de doublon.
- La mise en page (débordement, tailles, bouton visible) ne se prouve que dans le navigateur.

## Critères d'acceptation

« Services locaux » = API et identity server locaux. Aucun match de test sur l'API de production : il y modifierait
l'ELO. « Session » = être connecté dans le navigateur.

- [ ] La règle de score donne le résultat attendu pour chaque ligne du tableau : prouvé par test unitaire ; moyens :
      aucun.
- [ ] À l'écran, 7 - 0 et 0 - 0 affichent le message de score et n'envoient rien ; corriger en 10 - 0 envoie 10 et 0, quel
      que soit l'ordre de saisie : prouvé par test de composant ; moyens : aucun.
- [ ] Sans connexion, le champ du code est affiché et obligatoire ; connecté, il est absent et le match part sans code ;
      pendant la vérification de la connexion, il n'apparaît pas : prouvé par test de composant ; moyens : aucun.
- [ ] `/public-new-match` mène à `/new-match`, et le menu comme l'accueil y mènent, connecté ou non : prouvé dans le
      navigateur ; moyens : session.
- [ ] La croix d'une case retire ce joueur seul, sans ouvrir le panneau, et il redevient sélectionnable ; une case vide n'a
      pas de croix : prouvé par test de composant ; moyens : aucun.
- [ ] Dans le panneau, un joueur déjà placé est barré, porte le tag de son équipe et ne peut pas être choisi : prouvé par
      test de composant ; moyens : aucun.
- [ ] Chaque score est dans la carte de son équipe, avec ses joueurs, et un lecteur d'écran annonce « Score de l'équipe A »
      ou « Score de l'équipe B » : prouvé par test de composant, puis dans le navigateur ; moyens : aucun.
- [ ] Un match est reconnu similaire avec les côtés et l'ordre des joueurs inversés ; il ne l'est pas avec un autre score,
      un autre joueur ou plus d'une heure d'écart : prouvé par test unitaire ; moyens : aucun.
- [ ] Un match similaire affiche l'avertissement : « Annuler » n'envoie rien et garde la saisie, « Enregistrer quand même »
      envoie ; si la vérification échoue, le match est envoyé : prouvé par test de composant ; moyens : aucun.
- [ ] À 360 px, à l'ouverture, 8, 9 et 10 sont entièrement visibles pour chaque équipe, aucun score n'est choisi, et 0
      s'atteint en glissant : prouvé dans le navigateur ; moyens : session.
- [ ] La page s'ouvre sur « 2 contre 2 », sans joueur prérempli : prouvé par test de composant ; moyens : aucun.
- [ ] Un 2 contre 2 incomplet n'envoie rien et montre ce qui manque ; après passage en 1 contre 1, seuls deux joueurs sont
      envoyés : prouvé par test de composant ; moyens : aucun.
- [ ] Le panneau passe à la case vide suivante, se ferme une fois la composition complète et ne permet pas de placer deux
      fois un joueur : prouvé par test de composant ; moyens : aucun.
- [ ] « Derniers à avoir joué » contient les joueurs des 5 derniers matchs, pas ceux du 6e, et vient en premier, puis tous
      les autres, sans doublon ; si les derniers matchs sont absents
      ou en erreur, la liste complète s'affiche : prouvé par test unitaire et de composant ; moyens : aucun.
- [ ] Un 51e joueur peut être trouvé et choisi : prouvé par test avec deux pages simulées ; moyens : aucun.
- [ ] « leo » et « LÉO » trouvent « Léo », et deux homonymes de même initiale se distinguent : prouvé par test unitaire ;
      moyens : aucun.
- [ ] Si une page de joueurs échoue, un message et « Réessayer » s'affichent : prouvé par test de composant, puis dans le
      navigateur, API coupée ; moyens : services locaux.
- [ ] Les réponses 400, 401 (sans connexion), 429, 500 et l'absence de réponse affichent chacune le texte prévu et gardent
      joueurs, score et code : prouvé par test unitaire et de composant ; moyens : aucun (429 prouvé par simulation
      seulement).
- [ ] Sans réponse de l'API, le message invite à vérifier l'historique et rien n'est renvoyé seul : prouvé par test de
      composant, puis dans le navigateur, API coupée ; moyens : services locaux.
- [ ] Après un échec sans connexion, le code d'accès n'apparaît pas dans la console : prouvé par test de composant
      (code « SECRET123 »), puis dans le navigateur ; moyens : services locaux.
- [ ] Après un succès, le bandeau reste affiché et le formulaire est vide ; le lien mène à l'historique : prouvé par test de composant ; moyens : aucun.
- [ ] À 360 px, le bandeau de succès tient sur une ligne en haut de l'écran, son texte défile, « Historique » et la croix ne
      bougent pas, et il reste visible quand la page défile : prouvé
      dans le navigateur ; moyens : services locaux.
- [ ] Un double appui, ou un nouvel appui après un succès, ne crée pas de second match : prouvé par test de composant ;
      moyens : aucun.
- [ ] Le code d'accès reste après un succès, est vide après rechargement et n'est dans aucun
      stockage du navigateur : prouvé par test de composant, puis dans le navigateur ; moyens : services locaux, un code
      actif.
- [ ] À 360 px, connecté ou non et dans les deux thèmes : pas de défilement horizontal de la page, « Enregistrer »
      toujours visible hors panneau ouvert, boutons de score et cases d'au moins 44 px, ouvrir le panneau n'ouvre pas le
      clavier : prouvé dans le navigateur ; moyens : session.
- [ ] Un match saisi connecté, puis un autre avec un code, apparaissent dans l'historique avec les bons joueurs et scores : prouvé dans le
      navigateur ; moyens : services locaux, un compte utilisateur, 4 joueurs, un code actif.
- [ ] Un code invalide est refusé avec le texte prévu, sans perdre la saisie : prouvé dans le navigateur ; moyens :
      services locaux.
- [ ] La saisie est confortable d'une main, clavier du téléphone compris : prouvé par la checklist de l'utilisateur ;
      moyens : un vrai téléphone sur la préversion, sans enregistrer si elle pointe vers la production.
- [ ] La convention sur l'`Alert` est dans la documentation : prouvé par relecture du diff ; moyens : aucun.
- [ ] `npm run lint`, `npm run build` et `npm test` passent : prouvé par ces commandes ; moyens : aucun.

## Hors périmètre

- **Modes de jeu** (1 contre 1 et 2 contre 2 classiques compris) et leur entrée au glossaire : prochaine feature. Rien n'est
  préparé pour eux dans le code.
- « Rejouer avec les mêmes joueurs » après un enregistrement (retiré au tour 8).
- Compter le score en direct pendant la partie.
- Tout changement de hubscore : tri stable et recherche des joueurs, refus de 10 - 10 ou 12 - 10, blocage des doublons par
  l'API, et nom de l'auteur d'un match dans la réponse, à afficher dans l'avertissement s'il y est ajouté un jour.
- Placer d'office le joueur du compte connecté ; mémoriser le code d'accès sur l'appareil.
- Modifier un match enregistré, élargir le droit de le supprimer, choisir sa date, créer un joueur depuis la saisie
  _(défaut)_.
- Migration de la page vers `src/pages/` : réservée à une PR dédiée par la convention.

## Décisions

- **Une seule page pour tous** (tour 3, remplace Q1), sur l'ensemble du parcours (Q2) : seul le code d'accès diffère, et il
  n'est demandé que sans connexion.
- **Avertissement de doublon, sans liste des derniers matchs** (tour 4, remplace Q17) : la liste faisait trop d'informations.
  Le refetch attrape un match saisi sur un autre appareil. La liste du jour de l'ancienne page publique disparaît aussi.
- **Score dans la carte de son équipe** (tour 4) : une bordure et un fond communs font percevoir un groupe, et la proximité
  un lien ([Common Region](https://lawsofux.com/law-of-common-region/),
  [Proximity](https://lawsofux.com/law-of-proximity/)).
- **On reste sur la page, avec un bandeau** (Q3, Q12), fin et collé en haut (tour 7) : la page est prête pour le match
  suivant et le bandeau ne prend pas la place de la saisie. Sa seule action est le lien vers l'historique (tour 8).
- **Kicker-app seul** (Q4) : l'ergonomie se livre sans attendre le backend. Dette à noter côté hubscore : liste des joueurs
  sans tri stable, scores 10 - 10 et 12 - 10 acceptés.
- **Textes d'erreur français selon la cause** (Q5) : **écart accepté** à la convention, qui demande le message de l'API ;
  ceux de hubscore sont en anglais.
- **Tous les joueurs** (Q6), **panneau de joueurs** (Q7), **2 contre 2 au départ** (Q9), **sans préremplissage** (Q10).
- **Choix de 0 à 10 conservés, ouverts côté 10 et agrandis** (Q8, Q11) : choix de l'utilisateur, préféré à « le vainqueur,
  puis le score du perdant ». Un score invalide reste donc possible, d'où le contrôle avant l'envoi.
- **Joueurs des 5 derniers matchs, enregistrés par n'importe qui** (Q14, tour 6) : même règle avec ou sans compte.
- **Code gardé tant qu'on reste sur la page** (Q15) : pas de ressaisie, rien de laissé sur un appareil partagé.
- **Nouvelle convention de feedback** (Q16), ajoutée à la doc dans la même PR : « Un retour qui propose une action ou un
  lien, ou qui doit rester visible, s'affiche dans une `Alert` collée en haut de la page. Un retour bref sans
  action reste un `message`. » Le bandeau n'est donc pas un écart.
- **Dettes soldées au passage**, imposées par les conventions pour le code touché : formulaire importé d'une page à l'autre,
  type du match à créer en double, champs en français dans le code, échec muet de la page connectée.
- Aucune nouvelle librairie, aucun ADR.
- **Une seule PR** (ajouté à la planification) : environ 1 000 lignes ajoutées, au-delà du repère de 400. L'écran forme un
  tout ; la relecture se fait commit par commit, un par tâche.
- **Bandeau collé tout en haut de l'écran, en-tête mobile non collant** (ajouté à la planification) : l'`overflow-x: hidden`
  de la mise en page générale empêche aujourd'hui tout élément de rester collé. Il devient `clip`, et le `sticky` sans effet
  de l'en-tête mobile est retiré pour que les autres pages ne changent pas. « Sous l'en-tête » décrit donc la place du
  bandeau en haut de page ; au défilement, l'en-tête part et le bandeau se cale au bord haut.
- **Texte défilant dans le bandeau de succès** (ajouté à la planification, demande de l'utilisateur) : sur mobile, le match
  enregistré défile, et l'action, réduite à « Historique », reste fixe à droite. On voit ainsi ce qui a été enregistré sans
  agrandir le bandeau. **Écart accepté** à la convention `styling.md`, qui veut des animations courtes : celle-ci tourne en boucle,
  avec une pause au toucher.
- **Croix d'une case** (ajouté à la planification) : `faCircleXmark` de FontAwesome, même dessin et même place que le
  `allowClear` d'antd, car la convention n'admet que les icônes FontAwesome.

## Glossaire

- **Derniers à avoir joué** : ajouté à `docs/glossary.md`. Le glossaire étant commun avec hubscore, le terme est à y
  reporter.
- L'écran s'aligne sur le glossaire : « Équipe A » et « Équipe B » remplacent « Equipe 1 » et « Equipe 2 », et « match
  invité » disparaît de l'écran.
