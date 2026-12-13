# Tours de questions : Succès

## Demande

`/gouchon:feature` lancé sur la branche `feat/achievement`, sans autre texte. L'entrée est
`specs/achievement/backend-contract.md` : le backend hubscore a livré (branche `feat/achievement`, pas encore en
production) une mécanique de **succès** à niveaux (7 succès : matchs joués, victoires, partenaires différents, sommet
d'ELO, champion, vice-champion, troisième de saison) et un endpoint public
`GET /api/v1/kicker/players/{playerId}/achievements`. Le besoin du front reste à cadrer : où et comment afficher les
succès, libellés et icônes, rafraîchissement après un match, éventuelle notification « succès obtenu ».

## Préparation

- Glossaire : les termes **Podium de saison**, **Sommet d'ELO**, **Succès** et **Niveau de succès**, déjà validés
  dans le glossaire hubscore, ont été reportés dans `docs/glossary.md` avant le premier tour (les deux glossaires
  sont communs).

## Personas

- **Métier** : besoin, scénarios, règles métier, hors périmètre, vocabulaire ; branche du profil **Rôles** (anonyme,
  user, modérateur, admin).
- **Tech** : existant réutilisable, données et contrats, conventions, décision structurante.
- **QA** : états et erreurs, cas limites, tests, critères d'acceptation et leurs preuves.
- **Sécurité** : droits refusés, données exposées, entrées non fiables.
- **UX** : branches du profil **Écran et parcours** (page, URL, menu, breadcrumb, étapes) et **États de
  l'interface** (chargement, vide, erreur ; confirmation et retour après chaque action) ; accessibilité.

## Tour 1

Doublons regroupés par le PO : Métier et UX (contenu, emplacement, annonce, libellés, mot « niveau »), Métier, Tech et
UX (carte « Partenaires »), Tech et QA (mise en production). Quand les recommandations divergent, les deux sont
données. Q14 et Q15 (`[convention]`) sont posées avec `AskUserQuestion`.

> **[Métier, UX] - Q1 · Ce qu'on montre pour chaque succès sur la fiche**
> Le backend renvoie tout le catalogue pour chaque joueur, y compris les succès non obtenus (niveau de succès 0). Que
> doit voir un visiteur pour chaque succès ?
>
> - **a. Le catalogue complet, avec le niveau, la date, la progression et le détail à la demande** : les succès non
>   obtenus apparaissent aussi. Pour chaque succès : le niveau de succès actuel, la date où il a été obtenu, la valeur
>   actuelle face au prochain seuil (37 / 50 victoires) ou « niveau maximal atteint », et à la demande la liste de tous
>   les niveaux (seuil, date). Un débutant voit le catalogue à 0 avec ce qu'il lui reste à faire. _UX précise_ : les
>   succès au niveau 0 en style atténué, « Non obtenu » écrit (pas seulement suggéré par la couleur), « Aucun succès
>   obtenu pour l'instant » en tête de section si le joueur n'en a aucun, ordre du catalogue conservé.
> - **b. Seulement les succès obtenus (niveau 1 ou plus), avec le niveau et la date** : c'est plus sobre, mais on perd
>   « ce qu'il me reste à faire » et un joueur sans succès n'a qu'un état vide.
> - **c. Le catalogue complet avec le niveau et la progression, sans aucune date** : c'est plus léger, mais on perd
>   « depuis quand » et l'historique daté que le backend a construit.
> - **d. Deux groupes, « Obtenus » puis « À obtenir »** (UX) : met en avant ce qui est acquis, mais l'ordre du
>   catalogue est cassé et la section a deux sous-titres.
>
> 👉 **Reco : a** (Métier et UX), c'est le critère de réussite que fixe le brief backend (tout le catalogue, niveaux
> datés, progression), et la progression est ce qui motive à rejouer.

> **[Métier, UX] - Q2 · Où voir les succès, et raccourci vers sa propre fiche**
> Aujourd'hui, la fiche joueur est publique et rien ne mène directement à « ma fiche » : on y arrive en cliquant sur un
> nom (classement, historique). L'accueil dit « Bonjour <prénom> » sans lien, et le menu de l'avatar ne contient que
> l'e-mail, les actions admin et « Se déconnecter ». L'utilisateur peut être lié à un joueur, mais ce n'est pas
> obligatoire.
>
> - **a. Sur la fiche joueur seulement, pareil pour tous** (Métier) : anonyme, user, modérateur et admin voient les
>   succès de n'importe quel joueur. On retrouve sa propre fiche comme aujourd'hui ; le raccourci fera l'objet d'une
>   PR séparée.
> - **b. Fiche joueur, plus un bouton « Voir ma fiche » dans le menu de l'avatar** (UX), seulement si le compte est lié
>   à un joueur : ses succès en un clic, sur ordinateur et sur mobile. Peu de code, mais on touche l'en-tête.
> - **c. Fiche joueur, plus une carte « Mes succès » sur l'accueil** : plus visible, mais une requête de plus sur
>   l'accueil et une nouvelle carte à concevoir.
> - **d. Fiche joueur, plus à côté des noms dans le classement ou l'historique** : impossible sans nouvel endpoint
>   backend. Il n'existe aucune lecture transverse, il faudrait une requête par joueur affiché.
>
> 👉 **Reco Métier : a**, la fiche publique couvre tous les scénarios et tous les rôles ; l'accès direct à « ma fiche »
> est un besoin de navigation plus large, qui mérite sa propre feature.
> 👉 **Reco UX : b**, « voir mes succès » est le scénario principal, et ce bouton le rend direct pour un coût minime.

> **[Métier, UX] - Q3 · Annonce d'un niveau de succès obtenu après un match**
> Le backend n'annonce rien dans la réponse de création d'un match. Aujourd'hui, après un enregistrement connecté on
> revient à l'historique sans message ; par code d'accès, on reste sur la page avec « Match enregistré ». Pour annoncer,
> le front doit retrouver les niveaux gagnés : Métier note qu'un niveau obtenu grâce à un match est daté de ce match ;
> UX propose de lire les succès des 2 à 4 joueurs avant puis après l'envoi et de comparer (deux lectures de plus par
> joueur et par match).
>
> - **a. Oui, à la personne qui enregistre, pour tous les joueurs du match, connectée ou par code d'accès** (Métier) :
>   un seul message liste, par joueur, chaque succès qui a gagné un niveau, avec son nouveau niveau de succès (UX :
>   visible après la redirection vers l'historique, avec un lien vers la fiche). Les joueurs absents de l'écran ne sont
>   pas prévenus. Si on ne peut pas calculer l'annonce, rien n'est annoncé et le match reste enregistré.
> - **b. Oui, seulement pour un match enregistré connecté** (UX) : moins de cas à gérer, mais deux comportements
>   différents pour le même geste.
> - **c. Oui, seulement à l'utilisateur connecté qui est lui-même joueur du match, pour ses propres succès** (Métier) :
>   plus personnel, mais rien pour un enregistrement par code d'accès ni pour qui saisit le match des autres.
> - **d. Non, pas dans cette feature** : les succès sont à jour dès qu'on ouvre la fiche, le parcours d'enregistrement
>   ne change pas. L'annonce pourra suivre sans rien défaire.
>
> 👉 **Reco Métier : a**, c'est au moment de l'enregistrement que les joueurs sont réunis autour du baby-foot, et
> l'annonce marche pour les deux façons d'enregistrer un match.
> 👉 **Reco UX : d**, le backend n'a rien prévu pour ce signal, et cette première livraison reste centrée sur la fiche.

> **[Métier, UX] - Q4 · Libellés, descriptions, valeurs et icônes des 7 succès** [glossaire]
> Le backend ne fournit que des codes. Proposition (FontAwesome gratuit, seule bibliothèque d'icônes du projet ; or,
> argent et bronze déjà définis dans le thème clair et sombre pour le podium des duos) :
>
> | Code                | Libellé                | Valeur affichée                                                    | Icône            | Description (détail)                                                                             |
> | ------------------- | ---------------------- | ------------------------------------------------------------------ | ---------------- | ------------------------------------------------------------------------------------------------ |
> | `MATCHES_PLAYED`    | Matchs joués           | « 37 / 50 matchs »                                                 | ballon           | Jouer des matchs, en 1 contre 1 ou en 2 contre 2                                                 |
> | `WINS`              | Victoires              | « 37 / 50 victoires »                                              | drapeau à damier | Gagner des matchs, en 1 contre 1 ou en 2 contre 2                                                |
> | `DISTINCT_PARTNERS` | Partenaires différents | « 4 / 5 partenaires »                                              | poignée de main  | Jouer en 2 contre 2 avec des partenaires différents ; un match ensemble suffit, gagné ou perdu   |
> | `ELO_PEAK`          | Sommet d'ELO           | « 1 642 / 1 700 » ; avant le 10e match : « à partir du 10e match » | montagne         | Atteindre un ELO global élevé, compté à partir du 10e match ; l'ELO des 9 premiers ne compte pas |
> | `SEASON_CHAMPION`   | Champion de saison     | « 1 / 2 saisons »                                                  | couronne or      | Finir 1er du classement d'une saison terminée ; des ex æquo partagent la place                   |
> | `SEASON_RUNNER_UP`  | Vice-champion          | « 1 / 2 saisons »                                                  | médaille argent  | Finir 2e du classement d'une saison terminée ; des ex æquo partagent la place                    |
> | `SEASON_THIRD`      | Troisième de saison    | « 1 / 2 saisons »                                                  | médaille bronze  | Finir 3e du classement d'une saison terminée ; des ex æquo partagent la place                    |
>
> Le brief backend parle de « titres » (« 4 titres de champion »), un mot absent du glossaire : les podiums se comptent
> donc en « saisons ».
>
> - **a. Valider ce tableau** : même vocabulaire que le glossaire commun, chaque succès se reconnaît d'un coup d'œil,
>   le podium reprend les couleurs du classement. La couleur ne porte jamais seule le sens : le libellé reste écrit.
> - **b. Des noms ludiques (« Marathonien », « Conquérant »…), avec le libellé métier en sous-titre** (Métier) : plus de
>   personnalité, mais un second vocabulaire à tenir à jour dans les deux glossaires.
> - **c. Mêmes libellés, une seule icône pour tous** (UX) : plus sobre, mais les cartes se ressemblent.
> - **d. Tu fournis tes libellés ou tes icônes** : indique les lignes à changer.
>
> 👉 **Reco : a** (Métier et UX), un concept, un terme, et des icônes distinctes rendent la grille lisible sans tout
> lire, avec des couleurs déjà validées en thème clair et sombre.

> **[Métier, UX] - Q5 · Le mot « niveau » dans l'interface** [glossaire]
> Le glossaire interdit « niveau » seul, qu'il réserve à un futur niveau de compte : il faut écrire « niveau de
> succès ». Or une interface écrirait naturellement « Victoires, niveau 2 » ou « succès obtenu », même pour un niveau 2,
> alors que le succès était déjà obtenu et que c'est un nouveau niveau de succès qui l'est.
>
> - **a. Texte « Niveau de succès 2 / 7 » sur la carte** (UX), « Niveau de succès maximal » une fois le dernier
>   atteint : conforme au glossaire, clair, lu tel quel par un lecteur d'écran. Un peu long sur une carte étroite.
> - **b. Repère visuel sans le mot dans l'affichage compact** (Métier), par exemple 2 pastilles sur 7, et « niveau de
>   succès 2 » en toutes lettres dans le détail, l'annonce et le libellé accessible ; l'annonce dit « nouveau niveau de
>   succès ». UX note qu'il faut 11 pastilles pour le Sommet d'ELO.
> - **c. Le seuil atteint à la place du numéro (« 25 victoires atteintes »)** (UX) : parlant sans le mot « niveau » ;
>   le numéro du niveau de succès n'apparaît que dans le détail.
> - **d. Tolérer « niveau 2 » juste après le nom d'un succès** (Métier) : plus court, mais le glossaire doit noter
>   l'exception, et un futur niveau de compte affiché sur la même fiche créera l'ambiguïté qu'il voulait éviter.
>
> 👉 **Reco UX : a**, c'est le plus simple qui respecte le glossaire et l'accessibilité.
> 👉 **Reco Métier : b**, la convention l'emporte, et le repère visuel garde l'affichage court sans réutiliser le mot
> réservé.

> **[Métier, Tech, UX] - Q6 · Partenaires différents et carte « Partenaires » de la fiche** [glossaire]
> Le succès compte un partenaire dès un seul match ensemble en 2 contre 2, comme le glossaire (la définition des
> données est bien la même que celle de la fiche). Mais la carte « Partenaires » de la fiche n'affiche que les
> partenaires d'au moins 5 matchs ensemble, sans le dire (sous-titre « Du + performant au - performant »). Un joueur
> peut lire « 12 partenaires différents » et n'en voir que 3 dans la carte.
>
> - **a. Description du succès explicite (« un match ensemble suffit ») et sous-titre de la carte précisé** (« Au moins
>   5 matchs ensemble, du + au - performant ») : l'écart devient compréhensible. Une ligne de texte change hors de la
>   section, aucun comportement ne change.
> - **b. Description du succès seulement** : la carte « Partenaires » reste ambiguë.
> - **c. Ne rien expliquer** : l'écart sera vu comme un bug.
> - **d. Faire afficher tous les partenaires par la carte** : les chiffres s'alignent, mais un écran existant change
>   hors de la feature, la liste s'allonge de partenaires d'un seul match, et le tri par performance n'a plus de sens
>   sur 1 ou 2 matchs.
>
> 👉 **Reco : a** (Métier, Tech et UX), les deux notions sont légitimes, et une ligne de texte suffit à lever la
> contradiction.

> **[UX] - Q7 · Où afficher les succès sur la fiche**
> Sur ordinateur, la fiche joueur a deux colonnes. À gauche : nom, cartes « % Victoire » et « ELO actuel », courbe
> d'ELO, historique paginé. À droite : « Partenaires » et « Adversaires ». Sur mobile, tout s'empile et la colonne de
> droite passe sous l'historique. Où mettre les succès ?
>
> - **a. Section « Succès » sur la fiche, colonne principale, entre les cartes « % Victoire / ELO actuel » et la courbe
>   d'ELO** : visible sans défiler, sur ordinateur comme sur mobile. Pas de nouvelle URL, ni de menu, ni de breadcrumb.
>   La courbe et l'historique descendent d'un cran.
> - **b. Section sur la fiche, en haut de la colonne de droite (au-dessus de « Partenaires »)** : la courbe ne bouge
>   pas sur ordinateur. Mais sur mobile, les succès arrivent sous l'historique de 10 matchs, donc presque invisibles.
> - **c. Page dédiée `/player/<id>/achievements` (breadcrumb « Joueur > Succès »), avec un lien depuis la fiche** : de
>   la place pour un détail riche. En contrepartie : un clic de plus, une route et un breadcrumb à créer, et la fiche
>   elle-même ne montre aucun succès.
>
> 👉 **Reco : a**, c'est là que le joueur regarde déjà son parcours, et la section reste visible sur mobile.

> **[UX] - Q8 · Forme d'un succès à niveaux**
> Chaque succès a de 5 à 11 niveaux de succès (48 au total aujourd'hui), chacun avec un seuil et une date d'obtention.
> Comment les présenter ?
>
> - **a. Cartes compactes, détail dans une fenêtre** : une carte par succès avec icône, libellé, niveau de succès
>   atteint, valeur face au prochain seuil (« 37 / 50 victoires ») et une barre de progression depuis le dernier seuil
>   atteint. Un clic, ou Entrée au clavier, ouvre une fenêtre qui liste tous les niveaux de succès avec leur seuil et
>   leur date (ou « non obtenu »). Lisible d'un coup d'œil ; il faut une action pour voir les dates.
> - **b. Mêmes cartes, détail déplié dans la carte (accordéon)** : pas de fenêtre. Mais la grille se décale à chaque
>   ouverture, et une carte dépliée sur 11 niveaux (Sommet d'ELO) devient longue.
> - **c. Liste toujours dépliée** : une ligne par succès avec tous ses seuils, et la date sous chaque seuil obtenu. Tout
>   est visible sans clic, mais la section est très longue (48 niveaux de succès) et chargée sur mobile.
> - **d. Cartes compactes sans le détail des niveaux** : seulement le niveau atteint, la progression et la date du
>   dernier niveau. Le plus simple, mais on perd la date de chaque niveau (« depuis quand »), que le brief backend
>   prévoit.
>
> 👉 **Reco : a**, elle montre l'essentiel de tout le catalogue sans défiler, et donne toutes les dates en un geste, au
> clavier comme au doigt.

> **[UX] - Q9 · Dates d'obtention et podiums**
> Chaque niveau de succès a sa date d'obtention. Un niveau de podium est daté de la fin de saison : aujourd'hui 0 h UTC
> le 1er jour du trimestre suivant, soit 1 h ou 2 h à Paris. Comment afficher ces dates ?
>
> - **a. Date seule au format de l'app (jj/mm/aaaa, heure de Paris) ; pour les podiums, la saison à la place de la
>   date** : par exemple « Saison 2026-3 », comme les étiquettes de saison du classement, avec un clic vers le
>   classement de cette saison. Un titre se lit par sa saison, pas par un « 01/10/2026 ». La saison est déduite de la
>   date (calcul cadré par Tech, la frontière de saison a une dette de fuseau).
> - **b. Date seule pour tous, podiums compris** : le plus simple et uniforme. Un champion du 3e trimestre lit
>   « 01/10/2026 » et doit faire le lien lui-même.
> - **c. Date et heure** : précis, mais les podiums affichent « 01/10/2026 02:00 » à cause de la dette de fuseau, ce qui
>   intrigue.
>
> 👉 **Reco : a**, la saison est la vraie réponse à « depuis quand » pour un podium, et l'app sait déjà l'afficher et y
> renvoyer.

> **[UX] - Q10 · Expliquer le Sommet d'ELO**
> Le Sommet d'ELO ne compte qu'à partir du 10e match. Or la courbe d'ELO de la fiche, dès 10 matchs, trace tous les
> matchs depuis le 1er. Elle ne garde aussi que le dernier ELO de chaque jour, donc un sommet atteint en cours de
> journée peut ne pas y figurer. Le sommet peut ainsi être plus bas ou plus haut que le point le plus haut de la
> courbe. Comment l'expliquer ?
>
> - **a. Mention courte toujours visible, explication complète dans le détail** : la valeur porte la mention « depuis
>   le 10e match ». Le détail dit : « Plus haut ELO global atteint par le joueur à partir de son 10e match. Les matchs
>   précédents ne comptent pas, même s'ils apparaissent sur la courbe d'ELO. » Avant le 10e match, la carte affiche
>   « Compté à partir du 10e match » au lieu d'une valeur. L'information se voit sans action, sur mobile comme au
>   clavier.
> - **b. Icône d'aide (?) à côté du libellé, qui ouvre l'explication** : carte plus sobre. Mais l'information reste
>   cachée, et il faut l'ouvrir au clic ou au focus, car une infobulle au survol ne marche pas sur mobile.
> - **c. Option a, plus un repère sur la courbe d'ELO** (ligne « Sommet d'ELO », 9 premiers matchs atténués) : la
>   cohérence se voit sur la courbe elle-même. Mais on modifie le graphique de la fiche, avec plus de travail et de
>   vérifications visuelles.
>
> 👉 **Reco : a**, l'écart est expliqué là où on lit la valeur, sans toucher à la courbe.

> **[UX] - Q11 · Message du recalcul de l'ELO** [glossaire]
> Après un recalcul de l'ELO, l'admin voit « Recalcul des ELOs effectué avec succès ! ». Ce recalcul réévalue désormais
> aussi les succès des joueurs, donc « avec succès » devient ambigu.
>
> - **a. Reformuler en « Recalcul de l'ELO effectué »** : plus d'ambiguïté, et le texte suit la convention des messages
>   (participe passé, comme « Match enregistré »). Une ligne change hors de la section.
> - **b. Laisser tel quel** : seul l'admin voit ce message.
>
> 👉 **Reco : a**, une ligne suffit à garder « succès » pour le seul sens du glossaire.

> **[Tech] - Q12 · Contrat de l'endpoint des succès**
> J'ai vérifié le contrat de `backend-contract.md` dans le code hubscore `feat/achievement` (contrôleur, DTO, sécurité,
> test MockMvc) : aucun écart. Il est public, sans pagination, renvoie tout le catalogue dans l'ordre, avec `404`/`400`
> au format commun. `currentValue` peut valoir `null` (aujourd'hui seulement pour le Sommet d'ELO). Le contrat ne
> permet qu'une **lecture par joueur**. Est-ce qu'on s'appuie dessus ?
>
> - **a. Contrat confirmé tel quel** : les succès ne s'affichent que dans des écrans qui concernent un seul joueur
>   (fiche, ou les 2 à 4 joueurs d'un match, un appel chacun). Aucun travail backend en plus.
> - **b. Contrat confirmé, plus un endpoint groupé à créer côté hubscore** : nécessaire seulement si un écran qui liste
>   plusieurs joueurs (classement, historique) doit montrer des succès. C'est une nouvelle dépendance backend, avec un
>   contrat à convenir.
>
> 👉 **Reco : a**, le besoin exprimé (la fiche, et les joueurs d'un match) tient dans le contrat livré, et b ajouterait
> un aller-retour backend.

> **[Tech, QA] - Q13 · Mise en production avant le backend**
> L'endpoint n'existe que sur la branche hubscore (14 commits locaux, pas de PR, rien en production). Le process de
> release impose déjà « API déployée avant le front », et `dev` doit rester livrable. QA a vérifié qu'en local une
> route `GET` inexistante sous `/api/v1/kicker/` répond `401` (même configuration de sécurité en production) : en
> production avant le backend, la lecture échouerait pour tous, et avec le client HTTP actuel un anonyme serait renvoyé
> vers la déconnexion (la convention protège déjà le nouveau code de ce risque). Tech ne voit pas dans le dépôt quelle
> API l'environnement Vercel de `dev` appelle. Comment s'organise-t-on ?
>
> - **a. Développer et vérifier maintenant contre l'API locale hubscore, et merger dans `dev` seulement quand
>   l'endpoint est en production** : `dev` reste livrable à tout moment, sans code en plus. La PR attend le backend,
>   puis devra être rebasée. Preuve : ta checklist, avec un `GET` de l'endpoint en production qui répond `200` avant le
>   merge.
> - **b. Merger dans `dev` dès que la feature est vérifiée, et faire attendre la release vers `main`** : plus simple,
>   mais `dev` n'est plus livrable et toute autre mise en production attend le backend. L'environnement `dev` montre une
>   erreur si son API n'a pas l'endpoint.
> - **c. Merger derrière un interrupteur `VITE_*`, déclaré dans Vercel, qui masque les succès tant que le backend n'est
>   pas en production** : merge et release restent libres, mais c'est un nouveau pattern (aucun interrupteur dans le
>   projet), deux états à tester, une variable par environnement, puis du code à retirer.
>
> 👉 **Reco : a** (Tech et QA), le backend n'a plus que des contrôles à faire : attendre coûte peu et évite à la fois un
> interrupteur et une release bloquée.

> **[Tech] - Q14 · Dette des mutations de match touchées** [convention]
> Pour rafraîchir les succès, il faut compléter l'invalidation des 4 mutations : création connectée, création par code,
> suppression et recalcul de l'ELO. Ces lignes portent une dette P1 : elles n'invalident que les matchs ou
> `global-stats`, jamais les stats joueur, les classements saisonniers ni les duos, et le recalcul ne retourne pas sa
> promesse. Les conventions s'appliquent « au code qu'on modifie », et la relecture vérifie que les invalidations
> couvrent les données dérivées.
>
> - **a. Invalider les succès et les données dérivées** (stats joueur, classements général et saisonniers, duos), avec
>   des fabriques de clés pour les succès et les stats. Ça solde la ligne P1. Les autres dettes de ces fichiers (URL
>   concaténées, `try/catch` + `console.error`) restent pour la PR de migration. Le diff reste modéré et porte sur les
>   mêmes lignes.
> - **b. Invalider seulement les succès** : le diff est minimal, mais la P1 reste et le code modifié ne respecte
>   toujours pas la règle d'invalidation.
> - **c. a, plus une mise aux conventions complète des deux fichiers de hooks** (clés de toutes les queries, `params`
>   axios, plus de `try/catch`) : les fichiers sont propres, mais le diff est large, hors sujet, et recoupe la PR de
>   migration.
>
> 👉 **Reco : a**, ce sont les lignes qu'on modifie de toute façon, et la convention l'emporte pour le code touché.

✅ a. Invalider les succès et les données dérivées (stats joueur, classements général et saisonniers, duos), avec des
fabriques de clés ; la ligne P1 est soldée.

> **[Tech] - Q15 · Fuseau d'affichage des dates d'obtention** [convention]
> L'API renvoie des instants UTC. Toute l'app affiche les dates dans le fuseau du navigateur
> (`toLocaleDateString('fr-FR')`, sans fuseau). Le contrat backend demande `Europe/Paris`, et les tests tournent en
> UTC. Exemple : un podium daté `2026-07-01T00:00:00Z` s'affiche « 1er juillet » à Paris, mais « 30 juin » depuis un
> navigateur à Montréal.
>
> - **a. Forcer `Europe/Paris` pour les dates de succès**, avec un formateur partagé et testé. La règle est écrite dans
>   la doc des dates pour le nouveau code, et les dates existantes, restées au fuseau du navigateur, sont listées en
>   dette. Tout le monde voit la même date, et les tests ne dépendent pas de la machine.
> - **b. Garder le fuseau du navigateur, comme le reste de l'app** : cohérent avec l'existant et identique pour les
>   utilisateurs en France, mais un navigateur hors de France voit une autre date. Aucune règle nouvelle.
> - **c. a, plus passer en `Europe/Paris` les dates existantes** (historique, codes d'accès, courbe d'ELO) : la
>   cohérence est totale, mais c'est hors sujet.
>
> 👉 **Reco : a**, c'est ce que demande le contrat, ça garantit la même date du podium pour tous, et le reste de l'app
> ne bouge pas.

✅ Réponse libre : « noter dans les dettes le fait que les dates renvoyées soient en UTC alors que ce sont des dates
fr ». Le choix du fuseau d'affichage côté front reste à préciser (relance Q15 bis ci-dessous).

> **[PO] - Q15 bis · Fuseau d'affichage en attendant** (précision de la réponse à Q15)
> La dette « l'API renvoie en UTC des dates qui sont, pour le métier, des dates françaises » sera notée. Côté front,
> en attendant, comment affiche-t-on les dates de succès ?
>
> - **a. En `Europe/Paris`** (option a de Tech) : même date pour tous, quel que soit le navigateur.
> - **b. Dans le fuseau du navigateur, comme le reste de l'app** : rien de nouveau ; un navigateur hors de France voit
>   une autre date.
>
> 👉 **Reco : a**, c'est ce que demande le contrat backend, et c'est la seule façon d'afficher la bonne date française
> tant que l'API renvoie de l'UTC.

> **[QA] - Q16 · Écrire dans la base locale de hubscore pendant la vérification**
> Pour prouver en conditions réelles que les succès se mettent à jour après un match, il faut enregistrer un match.
> Dans le seed, seul le 10e match de Niki Lauda franchit un seuil en un seul match : Matchs joués passe au niveau 1 et
> le Sommet d'ELO prend une valeur. Ce match s'enregistre avec le code d'accès `PUBLIC`, sans compte. Il modifie la base
> de dev du worktree hubscore `feat-achievement`, qui appartient à un autre dépôt. Pendant la vérification du backend,
> des appels destructifs avaient été refusés par le mode de permission de l'agent. Qu'autorises-tu ?
>
> - **a. Écrire, puis remettre le seed** : enregistrer le match depuis l'app et constater la mise à jour, puis lancer
>   `make rebuild` dans le worktree hubscore, qui efface la base et remet le seed. La preuve est complète sans compte.
>   Toute autre donnée locale de ce worktree est perdue.
> - **b. Écrire sans remettre le seed** : même parcours, mais le match reste et Niki Lauda passe à 10 matchs (noté dans
>   le rapport). Une vérification suivante n'aura plus aucun joueur qui franchit un seuil en un seul match.
> - **c. Aucune écriture** : le parcours « match, puis succès à jour » passe dans ta checklist. Sans parcours réel, la
>   preuve se limite à la relecture des invalidations.
>
> 👉 **Reco : a**, c'est la seule preuve réelle et reproductible sans compte, et `make rebuild` remet exactement le
> seed décrit dans le contrat.

> **[Sécurité] - Q17 · Identifiant de joueur dans l'URL**
> Sur la fiche joueur, l'identifiant du joueur vient de l'URL. Aujourd'hui, la vérification se contente de trouver un
> UUID quelque part dans la chaîne (rien n'impose que toute la chaîne en soit un), et l'appel des stats part avant même
> cette vérification. J'ai vérifié par simulation qu'un lien piégé comme
> `/player/..%2F..%2Fadmin%2Fkicker-match-codes%23<uuid>` fait appeler par le navigateur de la victime un autre
> endpoint de l'API, avec son jeton si elle est connectée. L'impact actuel est faible : aucun `GET` n'a d'effet de bord
> et la réponse reste dans le navigateur de la victime. Mais un appel des succès construit de la même façon ouvrirait
> une deuxième porte. Si les succès ne s'affichent sur aucun écran dont l'URL porte l'identifiant, la question tombe.
>
> - **a. Corriger pour toute la fiche dans cette feature** : l'identifiant doit être un UUID en entier, et aucun appel
>   (stats comme succès) ne part avant cette vérification. Un identifiant invalide mène à la page introuvable. Le
>   changement sur le code existant est petit et retire une ligne de la dette P1.
> - **b. Corriger seulement pour l'appel des succès** : le nouvel appel attend une vérification stricte, et l'appel des
>   stats garde son défaut, ajouté à la dette P1. La fiche reste exposée par l'appel existant.
>
> 👉 **Reco : a**, le correctif est minime, il touche une page que la feature modifie déjà, et c'est la seule option qui
> ferme vraiment la faille.

### Réponses du tour 1

Réponses de l'utilisateur, telles quelles (Q14 et Q15 sont notées sous leur question) :

- **Q1** ✅ a.
- **Q2** ✅ « a mais on pourrait prévoir en haut un bouton qui permet d'accéder à sa fiche profil (peut-être hors scope
  mais à noter dans des évolutions) ».
- **Q3** ✅ d (pas d'annonce dans cette feature).
- **Q4** ✅ « les icônes peuvent provenir de la bibliothèque d'icônes utilisée, pas d'emoji. On peut faire des noms
  ludiques / marrants / jeux de mots. »
- **Q5** ✅ d : « on autorise d'utiliser le mot "niveau" parce que visuellement il sera dans le bloc des succès. On
  comprend que c'est un niveau de succès. » Glossaire mis à jour par le PO (exception sur « niveau » seul dans
  l'affichage d'un succès).
- **Q6** ✅ « Modifier le sous-titre de la carte "Au moins 5 matchs ensemble, du + au - performant". »
- **Q7** ✅ a.
- **Q8** ✅ a.
- **Q9** ✅ b (date seule pour tous, podiums compris).
- **Q10** ✅ « pas d'explication ici » (ni mention ni explication du Sommet d'ELO).
- **Q11** ✅ a.
- **Q12** ✅ a.
- **Q13** ✅ « demander au back une modification ? est-ce qu'une route inexistante est censée renvoyer 401 en API
  RESTful HTTP ? Prévoir le cas où l'endpoint n'existe pas (déploiement front avant le backend) : on n'affiche pas la
  partie succès si l'endpoint échoue. »
    - Réponse factuelle du PO : en HTTP, le statut attendu pour une ressource inexistante est `404`. Hubscore renvoie
      `401` à un anonyme parce que toute URL non déclarée publique exige une authentification
      (`SecurityConfig.java:109`, `anyRequest().authenticated()`), vérifiée avant le routage. C'est le comportement par
      défaut de Spring Security (refus par défaut, sans révéler quelles routes existent), pas un bug ; un utilisateur
      connecté recevrait, lui, un `404`. Le front masquant la section en cas d'échec, la feature ne dépend pas d'un
      changement backend.
- **Q15 bis** ✅ a (`Europe/Paris` pour les dates de succès).
- **Q16** ✅ a.
- **Q17** ✅ a.

## Tour 2

Sécurité : `Aucune question.` Doublons regroupés par le PO : échec de la lecture des succès (Tech, Métier, QA, UX),
fiche en échec et joueur inconnu (Tech, QA, UX), échec du recalcul (Tech, QA), noms ludiques (Métier, UX), Sommet
d'ELO sans valeur (Métier, UX). Q18 à Q21 (`[convention]`) sont posées avec `AskUserQuestion`.

> **[Tech, Métier, QA, UX] - Q18 · Échec de la lecture des succès** [convention]
> Q13 : « on n'affiche pas la partie succès si l'endpoint échoue ». La convention de feedback impose un état d'erreur
> visible pour toute donnée distante (« Impossible de charger … » avec « Réessayer »), jamais une section qui disparaît.
> Tant que le backend n'est pas en production, la route absente répond `401` à un anonyme et `404` à un connecté ; une
> fois le backend en production, seule une vraie panne (réseau, erreur serveur) fait échouer la lecture. Sans réglage,
> la lecture attend les 3 nouvelles tentatives par défaut, soit environ 7 s, avant d'échouer. Métier ajoute : pendant
> une panne, un joueur qui ne voit plus ses succès peut croire les avoir perdus.
>
> - **a. Masquer la section seulement quand l'endpoint est absent** (`401` ou `404` sur cette lecture), aussitôt et sans
>   nouvelle tentative. Pour tout autre échec, la section affiche l'erreur standard « Impossible de charger les succès »
>   avec « Réessayer ». Le tri des erreurs est une petite fonction testée (un cas de test par statut). Un joueur inconnu
>   masque aussi la section, mais sa fiche est alors en échec de toute façon.
> - **b. Masquer la section sur tout échec, définitivement** (écart accepté) : le plus simple, mais une panne fait
>   disparaître les succès sans le dire et sans moyen de réessayer.
> - **c. Masquer sur tout échec jusqu'à la mise en production du backend, puis rétablir l'état d'erreur dans une PR de
>   suivi notée en dette** (QA) : règle la plus simple aujourd'hui, mais une seconde PR, et d'ici là une panne passe
>   inaperçue.
> - **d. Toujours l'état d'erreur de la convention** : conforme, mais tant que le backend n'est pas en production,
>   chaque fiche montre un bloc d'erreur.
>
> 👉 **Reco : a** (les quatre), elle couvre exactement le déploiement avant le backend sans cacher les vraies pannes.

> **[Tech, QA, UX] - Q19 · Fiche joueur en échec et joueur inconnu** [convention]
> La section des succès est dans la fiche, qui attend ses stats avant d'afficher quoi que ce soit. Si ces stats
> échouent, la fiche tourne indéfiniment (dette P1, dont Q17 ne traite que la moitié « identifiant »). C'est aussi le
> cas pour un joueur inconnu dont l'identifiant est bien formé : l'API répond `400` « Player not found », et non `404`.
> Tech note aussi les P2 des fichiers touchés : 8 styles inline et un import interne d'antd dans la fiche, `React.memo`
> et 2 styles inline dans la carte « Partenaires ».
>
> - **a. Un état d'erreur pour la fiche, joueur inconnu compris** : « Impossible de charger la fiche du joueur » et
>   « Réessayer » remplacent le spinner. Ça solde la ligne P1 avec Q17, sans dépendance backend ; les P2 restent pour la
>   PR de migration.
> - **b. a, plus la page introuvable pour un joueur inconnu** (QA, UX) : plus juste, mais il faut reconnaître le `400`
>   à son message brut (fragile), ou demander un `404` au backend.
> - **c. Ne pas toucher** : le spinner infini reste en dette, et la fiche modifiée ne respecte pas la convention des
>   états.
> - **d. a, plus les P2 des fichiers touchés** (Tech) : fichiers propres, mais le diff s'élargit et recoupe la PR de
>   migration.
>
> 👉 **Reco : a** (les trois), on touche déjà cette page, c'est le principe retenu en Q14, sans dépendance backend.

> **[Tech, QA] - Q20 · Échec du recalcul de l'ELO** [convention]
> Q11 change le message de réussite du recalcul. Ce recalcul réévalue désormais les succès de tous les joueurs, en tout
> ou rien : si la réévaluation échoue, rien ne change et l'API renvoie une erreur. Or le front n'affiche rien en cas
> d'échec (dette P1), et ce code passe par `message.useMessage()` au lieu d'`App.useApp()` (dette P2).
>
> - **a. Afficher « Impossible de recalculer l'ELO » en cas d'échec, via `App.useApp()`** : l'admin sait qu'il doit
>   réessayer ; quelques lignes, deux mentions de dette en moins.
> - **b. Changer seulement le texte de réussite** : diff minimal, mais l'échec reste muet, plus probable maintenant que
>   le recalcul réévalue aussi les succès.
>
> 👉 **Reco : a** (Tech et QA), le tout ou rien du backend n'a de sens que si l'admin voit l'échec et réessaie.

> **[Tech] - Q21 · Dette des dates à noter** [convention]
> Q15 : « noter dans les dettes le fait que les dates renvoyées soient en UTC alors que ce sont des dates fr ». Or
> renvoyer un instant en UTC est la convention de l'API hubscore (« un instant voyage en UTC ; le front l'affiche dans
> le fuseau local »), et le front affichera ces dates en `Europe/Paris` (Q15 bis). Le vrai défaut de fuseau est la
> saison découpée à 0 h UTC, d'où des podiums datés de 1 h ou 2 h du matin à Paris : il est **déjà** dans la dette
> hubscore. Que note-t-on ?
>
> - **a. Seulement la dette front, dans kicker-app** : « les dates existantes (historique, codes d'accès, courbe d'ELO)
>   s'affichent au fuseau du navigateur, alors que les dates de succès s'affichent en `Europe/Paris` ». Rien de plus
>   côté API.
> - **b. a, plus une ligne « l'API renvoie des dates en UTC » dans la dette kicker-app** : visible côté front, mais la
>   ligne classe en défaut ce que la convention de l'API impose, et doublonne la dette hubscore.
> - **c. Demander à hubscore de renvoyer des dates à l'heure de Paris** (avec décalage) : nouvelle convention d'API pour
>   tous les endpoints, hors de cette feature, et kicker-app dépend alors d'un changement backend.
>
> 👉 **Reco : a**, elle note le seul écart qui est dans ce dépôt, sans contredire la convention de l'API ni doublonner
> la dette hubscore.

> **[Métier, UX] - Q22 · Noms ludiques des succès** [glossaire]
> Tu permets des noms ludiques (Q4). Deux propositions, avec les icônes déjà retenues :
>
> | Code                | Libellé du glossaire   | Proposition Métier                                | Proposition UX       | Icône            |
> | ------------------- | ---------------------- | ------------------------------------------------- | -------------------- | ---------------- |
> | `MATCHES_PLAYED`    | Matchs joués           | Baby-sitter (passe ses journées à garder le baby) | Pilier de baby       | ballon           |
> | `WINS`              | Victoires              | Baby Boss                                         | Machine à gagner     | drapeau à damier |
> | `DISTINCT_PARTNERS` | Partenaires différents | Cœur d'artichaut                                  | Cœur d'artichaut     | poignée de main  |
> | `ELO_PEAK`          | Sommet d'ELO           | Alpiniste                                         | Tutoyer les sommets  | montagne         |
> | `SEASON_CHAMPION`   | Champion de saison     | Tête couronnée                                    | Sur le trône         | couronne or      |
> | `SEASON_RUNNER_UP`  | Vice-champion          | Dauphin                                           | À un cheveu du trône | médaille argent  |
> | `SEASON_THIRD`      | Troisième de saison    | Bronzé (la médaille et le film)                   | Les Bronzés          | médaille bronze  |
>
> Métier : « Dauphin » et « Bronzé » sont au masculin, comme « Champion de saison » et « Vice-champion ». UX : ses noms
> sont tous neutres en genre. Pour les noms, choisis Métier ou UX par ligne, ou propose les tiens. Comment ces noms
> cohabitent-ils avec les libellés du glossaire ?
>
> - **a. Nom ludique en titre de la carte, libellé du glossaire en sous-titre** (et dans la fenêtre de détail) : le jeu
>   de mots fait sourire, le libellé dit ce qui est mesuré. Les noms ludiques sont du texte d'interface : ils n'entrent
>   pas dans le glossaire et peuvent changer sans toucher au vocabulaire.
> - **b. Nom ludique seul sur la carte, libellé du glossaire seulement dans la fenêtre** : carte plus légère, mais
>   « Cœur d'artichaut » ne dit pas ce qu'il mesure sans ouvrir le détail.
> - **c. Pas de noms ludiques, les libellés du glossaire seuls** : le plus clair, sans humour.
>
> 👉 **Reco : a** (Métier et UX), l'humour sans perdre le sens, et le vocabulaire commun avec hubscore reste intact.

> **[Métier, UX] - Q23 · Sommet d'ELO sans valeur, avant le 10e match**
> Avant son 10e match, un joueur n'a pas de Sommet d'ELO : le backend renvoie une valeur vide, alors que la fiche
> affiche déjà un « ELO actuel ». Tu ne veux pas expliquer la règle (Q10). Que montre la carte ?
>
> - **a. « Non obtenu », sans valeur ni progression** (Métier) : rien n'évoque le 10e match ; les seuils restent
>   visibles dans la fenêtre de détail ; la carte ressemble aux autres succès non obtenus.
> - **b. Un tiret à la place de la valeur (« — / 1 550 »), une barre vide et « Non obtenu »** (UX) : même forme que les
>   autres cartes ; juste en dessous, la courbe d'ELO affiche déjà « Nombre de matchs nécessaires pour calculer l'Élo :
>   10 », ce qui donne le contexte. Métier note qu'un tiret sans explication intrigue.
> - **c. Une courte mention d'état, « Après 10 matchs », à la place de la valeur** (UX) : on comprend pourquoi la valeur
>   manque, mais c'est une mention de la règle, que Q10 écartait.
> - **d. Seulement le prochain seuil (« Prochain seuil : 1 550 »), sans valeur ni barre** (UX) : sobre, mais la carte
>   n'a plus la même forme que les autres.
>
> (Métier écarte « 0 / 1 550 » : la valeur n'est pas 0.)
>
> 👉 **Reco Métier : a**, cohérent avec la décision de ne rien expliquer, sans valeur trompeuse.
> 👉 **Reco UX : b**, même forme que les autres cartes, et la courbe juste en dessous donne déjà le contexte.

> **[Métier] - Q24 · Où noter l'évolution « Voir ma fiche »**
> Tu veux noter le bouton « Voir ma fiche » comme évolution (Q2). Le dépôt n'a aucun endroit pour les évolutions
> futures. `docs/` décrit ce qui est et ce qui doit être. `specs/` est une archive qu'on ne relit plus après le merge.
>
> - **a. Une issue GitHub sur le dépôt kicker-app**, créée par le PO à la validation du brief, et citée dans le hors
>   périmètre : l'idée est suivie, visible, et peut devenir une feature.
> - **b. Seulement le hors périmètre du brief** : rien à créer, mais l'idée dort dans une archive et risque d'être
>   oubliée.
> - **c. Un nouveau fichier d'évolutions dans `docs/`** : il est visible avec la doc, mais `docs/` ne sert pas à ça, et
>   il faut une entrée de sommaire et un nouveau type de contenu.
>
> 👉 **Reco : a**, c'est le seul endroit où une idée reste suivie sans détourner la doc de son rôle.

> **[Métier] - Q25 · Message « Joueur créé avec succès ! »** [glossaire]
> Pour le recalcul, tu as validé « Recalcul de l'ELO effectué » afin de réserver « succès » au sens du glossaire (Q11).
> Un autre message emploie encore « succès » au sens de réussite : « Joueur créé avec succès ! », affiché après la
> création d'un joueur.
>
> - **a. Le reformuler en « Joueur créé »** : même règle que Q11 et même convention des messages (participe passé, comme
>   « Match enregistré »). Une ligne change, hors de la section.
> - **b. Le laisser** : la création d'un joueur ne touche pas aux succès, donc l'ambiguïté est faible, mais le
>   glossaire n'est plus respecté partout.
>
> 👉 **Reco : a**, une ligne suffit pour que « succès » n'ait plus qu'un sens dans toute l'application.

> **[QA] - Q26 · Barre du Sommet d'ELO au niveau 0**
> Q8 fixe une barre de progression « depuis le dernier seuil atteint ». Au niveau 0, elle part donc de 0. Pour le
> Sommet d'ELO, les 12 joueurs du seed au niveau 0 verraient une barre pleine à 91 à 99 % (John Doe : 1 464 / 1 550,
> soit 94 %), alors qu'il leur reste un vrai écart. Partir de la valeur de départ de l'ELO est exclu : le glossaire
> interdit de la supposer, et l'API ne la fournit pas.
>
> - **a. Pas de barre pour le Sommet d'ELO au niveau 0** : la valeur et le seuil restent écrits (« 1 464 / 1 550 »), et
>   la barre apparaît dès le niveau 1 (de 1 550 à 1 600). C'est une exception à décrire et à tester.
> - **b. Barre depuis 0, comme pour les autres succès** : une seule règle, mais une barre presque pleine qui trompe tous
>   les débutants.
> - **c. Pas de barre au niveau 0, pour aucun succès** : une règle unique sans exception, mais on perd des progressions
>   parlantes ailleurs (9 / 10 matchs joués).
>
> 👉 **Reco : a**, c'est le seul succès où une barre depuis 0 est trompeuse, et la valeur écrite suffit à montrer
> l'écart.

> **[QA] - Q27 · Fiche d'un joueur sans match** (question du PO sur un fait relevé par QA)
> QA a relevé que la fiche d'un joueur **sans match** plante (page blanche) : c'est un bug non listé, qu'on n'atteint
> que par l'URL (un joueur sans match n'apparaît ni dans le classement ni dans l'historique). QA propose de l'inscrire
> en dette P1. L'état « Aucun succès obtenu pour l'instant » reste visible en conditions réelles avec un joueur de 1 à
> 9 matchs (Niki Lauda dans le seed).
>
> - **a. L'inscrire en dette P1** (proposition de QA) : la feature ne s'en occupe pas.
> - **b. Le corriger dans cette feature** : la fiche d'un joueur sans match s'affiche (stats vides, catalogue de succès
>   à 0) ; un peu plus de diff sur une page déjà modifiée.
>
> 👉 **Reco QA : a**, le bug est hors du parcours normal et l'état vide des succès reste vérifiable autrement.

### Réponses du tour 2

- **Q18** ✅ a (masquer seulement sur `401` / `404`, sans nouvelle tentative ; erreur standard avec « Réessayer » pour
  tout autre échec).
- **Q19** ✅ a (état d'erreur de la fiche, joueur inconnu compris ; P2 laissées à la PR de migration).
- **Q20** ✅ a (« Impossible de recalculer l'ELO » en cas d'échec, via `App.useApp()`).
- **Q21** ✅ a (dette front seule : dates existantes au fuseau du navigateur, dates de succès en `Europe/Paris`).
- **Q22** ✅ a. Réponse telle quelle : « 22.a. attention, il va y avoir des changements sur les 2 derniers succès
  (regarde à nouveau la doc du backend). MATCHES_PLAYED > habitué / WINS > Cible à abbatre / DISTINCT_PARTNERS >
  Libertin / ELO_PEAK > Vers l'infini... / SEASON_CHAMPION et les 2 autres : Proposition UX »
    - Noms retenus : `MATCHES_PLAYED` **Habitué**, `WINS` **Cible à abattre**, `DISTINCT_PARTNERS` **Libertin**,
      `ELO_PEAK` **Vers l'infini…**, `SEASON_CHAMPION` **Sur le trône** (UX).
    - Les deux derniers succès ont changé côté backend (section suivante). Les noms d'UX « À un cheveu du trône » et
      « Les Bronzés » visaient la 2e et la 3e place seules ; UX les revoit pour `SEASON_TOP_TWO` et
      `SEASON_TOP_THREE`, à confirmer au tour 3.
    - Glossaire inchangé : les noms ludiques sont des textes d'interface.
- **Q23** ✅ a (« Non obtenu », sans valeur ni progression, tant que la valeur du Sommet d'ELO est vide).
- **Q24** ❓ Réponse telle quelle : « créé un brief très rapide dans specs ? ». Question en retour au tour 3 (Q24 bis).
- **Q25** ✅ a (« Joueur créé »). Glossaire inchangé : sa règle d'en-tête (« un terme défini ici ne s'emploie pas dans
  un autre sens ») couvre déjà le cas.
- **Q26** ✅ a (pas de barre pour le Sommet d'ELO au niveau 0 ; « 1 464 / 1 550 » reste écrit).
- **Q27** ✅ b (corriger dans cette feature la fiche d'un joueur sans match : elle s'affiche avec des stats vides et le
  catalogue de succès à 0).

### Révision du backend (signalée par l'utilisateur au tour 2)

`specs/achievement/backend-contract.md`, mis à jour le 2026-12-11 : `SEASON_TOP_TWO` (« Top 2 de saison », saisons
terminées à la 2e place ou mieux ; seuils 1, 3, 5, 8, 12) et `SEASON_TOP_THREE` (« Top 3 de saison », 3e place ou
mieux ; seuils 1, 3, 5, 10, 15) remplacent `SEASON_RUNNER_UP` et `SEASON_THIRD`. Un champion avance le champion, le top
2 et le top 3 ; un vice-champion le top 2 et le top 3 ; un troisième le top 3 seul. L'API ne renvoie plus les anciens
codes. Podiums et valeurs du seed : voir la section « Tester en local » du fichier.

Glossaire aligné sur hubscore : **Podium de saison** ne porte plus que `SEASON_CHAMPION` ; nouvelle entrée **Top 2 de
saison**, **top 3 de saison** (vice-champion et troisième de saison sont des places, pas des succès).

## Tour 3

Sécurité : « Aucune question. »

> **[PO] - Q24 bis · Un brief rapide dans `specs/` pour « Voir ma fiche » ?**
> C'est possible, mais deux règles du workflow s'y opposent. `specs/` est l'archive de ce qui a été décidé **et fait**
> (`specs/README.md`). Et `/gouchon:feature` prend un dossier `specs/<kebab>/` déjà présent sur `origin/dev` pour une
> feature livrée : au démarrage de la feature « Voir ma fiche », il demanderait un autre nom de dossier.
>
> - **a. Une issue GitHub qui porte ce brief rapide** (besoin, idée du bouton, lien vers ce brief) : l'idée est suivie
>   et visible, et le futur cadrage part de l'issue.
> - **b. Un brief rapide `specs/<kebab>/1-brief.md` en `brouillon`** : le futur cadrage repartirait de ce brouillon,
>   mais il faut passer outre l'alerte « feature déjà livrée » à la main, ou adapter cette règle du plugin
>   `claude-workflow`.
> - **c. Seulement le hors périmètre de ce brief, avec un paragraphe de besoin** : rien à créer, mais l'idée dort dans
>   l'archive.
>
> 👉 **Reco : a**, le brief rapide existe sans contredire le rôle de `specs/` ni la reprise du workflow.

> **[Métier, UX, QA] - Q28 · Cartes « % Victoire » et « ELO actuel » d'un joueur sans match** [glossaire]
> Q27 : la fiche d'un joueur sans match doit s'afficher. Pour ce joueur, l'API ne renvoie aucune saison et laisse vides
> les victoires et les défaites. Une fois le plantage corrigé, « % Victoire » afficherait `NaN %` (0 / 0), et « ELO
> actuel » affiche « ??? », comme pour tout joueur de moins de 10 matchs. La courbe d'ELO, l'historique, Partenaires et
> Adversaires ont déjà leur état vide. Les trois personas écartent « 0 % » (n'avoir joué aucun match, ce n'est pas avoir
> tout perdu) et l'ELO de départ (le glossaire interdit de le supposer).
>
> - **a. « — » pour les quatre valeurs (Général et Saison des deux cartes), pour le joueur sans match** (Métier, UX) :
>   même forme de fiche, aucune valeur trompeuse, même principe que le Sommet d'ELO sans valeur (Q23). Les joueurs de
>   1 à 9 matchs gardent « ??? » pour l'ELO.
> - **b. « — » pour les deux pourcentages, « ELO actuel » garde son « ??? »** (QA) : seule la carte « % Victoire »
>   change ; l'affichage des joueurs de moins de 10 matchs ne bouge pas.
> - **c. « — » partout, « ELO actuel » compris, pour tous les joueurs de moins de 10 matchs** (QA) : plus cohérent, mais
>   un affichage existant change bien au-delà du joueur sans match.
> - **d. Masquer les deux cartes** (UX, QA) : rien d'inventé, mais la fiche change de forme pour ce seul cas.
>
> 👉 **Reco Métier et UX : a**, le tiret dit honnêtement qu'il n'y a rien à calculer, et la fiche garde la même forme.
> 👉 **Reco QA : b**, le plus petit changement qui supprime le plantage et le `NaN` sans toucher aux autres joueurs.

> **[Tech] - Q29 · Carte « Saison » de la fiche joueur**
> J'ai trouvé la cause de la page blanche de Q27 : la fiche lit la première saison de la liste renvoyée par l'API. Pour
> un joueur sans match, cette liste est vide et le rendu plante. Corriger Q27 touche donc ces lignes, et elles cachent
> un second défaut, qui n'est pas listé en dette : cette première saison est la **dernière saison jouée**, pas la saison
> en cours. Un joueur qui n'a pas joué ce trimestre voit, sous « Saison », le % de victoire et l'ELO d'une saison
> passée. C'est le cas sur l'API locale de 3 joueurs du seed (de Saint-Croix, Miqloo, Padidé), qui affichent leur
> T2 2026 en plein T4.
>
> - **a. Corriger dans cette feature** : les valeurs « Saison » des cartes « % Victoire » et « ELO actuel » lisent la
>   saison en cours, et restent vides si le joueur n'y a pas joué, comme pour un joueur sans match. Le calcul de la
>   saison en cours devient une fonction partagée et testée. Ses 6 copies existantes restent en dette P3. C'est quelques
>   lignes de plus, sur les lignes que Q27 modifie déjà.
> - **b. Corriger seulement le joueur sans match (Q27), et ajouter cet écart en dette P1** : le diff est plus petit,
>   mais la fiche continue d'afficher une ancienne saison sous « Saison » pour tout joueur qui n'a pas joué ce
>   trimestre.
> - **c. a, plus remplacer les 6 copies existantes par la fonction partagée** : ça solde la dette P3, mais touche 6
>   fichiers hors de la fiche (classement, accueil, courbe saisonnière…).
>
> 👉 **Reco : a**, c'est le même code que Q27 corrige déjà, et c'est le seul moyen que la carte dise vrai pour les
> joueurs absents ce trimestre.
>
> (PO : avec a, la valeur « vide » suit la réponse à Q28.)

> **[UX] - Q30 · Noms et icônes du top 2 et du top 3 de saison** [glossaire]
> Les deux succès comptent désormais « 2e place ou mieux » et « 3e place ou mieux » : un champion fait avancer les
> trois succès de podium, un 2e le top 2 et le top 3, un 3e le top 3 seul. Mes anciens noms ne tiennent plus. « À un
> cheveu du trône » dit qu'on a manqué le trône : un champion le verrait pourtant progresser. « Les Bronzés » désigne la
> 3e place, alors que le 1er et le 2e le font aussi avancer. Les icônes, elles, tiennent : la couleur marque la place la
> plus basse comptée (« argent ou mieux », « bronze ou mieux »), et un champion voit ses trois cartes en or, argent et
> bronze, comme un podium. Le sous-titre reste le libellé du glossaire (« Top 2 de saison », « Top 3 de saison »),
> jamais « vice-champion » ni « troisième de saison ».
>
> - **a. Thème royal : top 2 « Famille royale », top 3 « À la cour », icônes médaille argent et médaille bronze** :
>   suit « Sur le trône ». Le roi fait partie de la famille royale et de la cour, donc ces noms incluent le champion,
>   comme les succès. Les noms sont neutres en genre.
> - **b. Thème podium : top 2 « Duo de tête », top 3 « Sur la boîte » (« monter sur la boîte » : monter sur le podium,
>   en argot sportif), mêmes icônes** : la place se lit tout de suite, et « Sur la boîte » fait écho à « Sur le
>   trône ». Mais le lien avec la couronne est moins net.
> - **c. a, avec des icônes royales (dame et tour d'échecs, en argent et bronze)** : le thème va jusqu'au bout. Mais on
>   perd la médaille qui rappelle le classement, et des pièces d'échecs se lisent moins bien en petit.
> - **d. Garder « À un cheveu du trône » et « Les Bronzés »** : déjà proposés, mais faux pour un champion, dont la
>   carte du top 2 dirait qu'il a manqué le trône.
>
> 👉 **Reco : a**, ces noms incluent le champion par construction, comme les succès eux-mêmes, et prolongent « Sur le
> trône ».

> **[UX] - Q31 · Icônes de « Cible à abattre » et « Vers l'infini… »**
> Les icônes du tour 1 décrivaient la mesure, avant le choix des noms : drapeau à damier pour Victoires, montagne pour
> Sommet d'ELO. Avec tes noms, d'autres icônes de la bibliothèque prolongent le jeu de mots. Les autres icônes ne
> changent pas : ballon pour « Habitué », poignée de main pour « Libertin », couronne pour « Sur le trône ».
>
> - **a. Aligner l'icône sur le nom : une cible pour « Cible à abattre », une fusée pour « Vers l'infini… »** :
>   l'icône renforce la blague. Le sous-titre (« Victoires », « Sommet d'ELO ») dit toujours ce qui est mesuré.
> - **b. Garder le drapeau à damier et la montagne** : l'icône décrit la mesure et le nom fait l'humour. Mais icône et
>   titre racontent deux choses différentes sur la même carte.
>
> 👉 **Reco : a**, sur une carte dont le titre est un jeu de mots, une icône qui va dans son sens se comprend d'un coup
> d'œil, et le sous-titre garde le sens exact.

### Réponses du tour 3

- **Q24 bis** ✅ a (issue GitHub qui porte un brief rapide de « Voir ma fiche », créée par le PO à la validation du
  brief et citée dans le hors périmètre).
- **Q28** ✅ b (« — » pour les deux pourcentages du joueur sans match ; « ELO actuel » garde son « ??? »). Glossaire
  inchangé.
- **Q29** ✅ a (« Saison » lit la saison en cours, vide si le joueur n'y a pas joué ; fonction partagée et testée ; les
  6 copies restent en dette P3).
- **Q30** ✅ c (« Famille royale » pour le top 2, « À la cour » pour le top 3, icônes dame et tour d'échecs en argent et
  bronze). Glossaire inchangé : les noms ludiques sont des textes d'interface.
- **Q31** ✅ a (cible pour « Cible à abattre », fusée pour « Vers l'infini… »).

## Tour 4

Métier, Tech, UX, Sécurité : « Aucune question. »

> **[QA] - Q32 · Fuseau de la saison en cours (fonction partagée de Q29)**
> La fonction de Q29 doit dire quelle est la saison en cours. Autour de la frontière d'un trimestre, le résultat dépend
> du fuseau. Le backend découpe les saisons à 0 h UTC (dette de fuseau hubscore, déjà connue). Le 1er janvier à 0 h 30
> à Paris (23 h 30 UTC la veille), l'API range donc un match dans le T4, alors qu'un calcul à l'heure de Paris dit T1.
> Les 6 copies existantes ne sont pas d'accord entre elles : 5 suivent le fuseau du navigateur (classement, accueil,
> courbe saisonnière…), 1 suit UTC (compte à rebours de fin de saison). Les tests doivent fixer la saison attendue à
> ces instants.
>
> - **a. UTC, comme le découpage du backend** : la valeur « Saison » est lue dans la même saison où l'API range les
>   matchs. Elle n'affiche donc jamais « — » pour un joueur qui vient de jouer. Quand le backend corrigera sa dette de
>   fuseau, la fonction devra suivre (à noter dans la dette). Pendant 1 à 2 h par trimestre, le classement et
>   l'accueil, au fuseau du navigateur, peuvent afficher une autre saison.
> - **b. Heure de Paris, comme les dates de succès (Q15 bis)** : c'est la saison telle que le métier la pense, et elle
>   restera juste après la correction du backend. Mais le 1er jour d'un trimestre, entre 0 h et 1 h ou 2 h, la carte
>   affiche « — » et « ??? » pour un joueur qui vient de jouer, car l'API range encore ce match dans la saison
>   précédente.
> - **c. Fuseau du navigateur, comme 5 des 6 copies** : la fiche reste cohérente avec le classement et l'accueil. En
>   France, on retrouve le décalage de b ; ailleurs, le résultat dépend du navigateur, et un test ne peut le fixer
>   qu'en simulant un fuseau.
>
> 👉 **Reco : a**, la carte affiche des données de l'API : choisir la saison avec le même découpage garantit qu'elle ne
> contredit jamais l'historique du joueur.

### Réponses du tour 4

- **Q32** ✅ a (saison en cours calculée en UTC, comme le découpage du backend ; à suivre en dette quand hubscore
  corrigera son fuseau).

## Tour 5

Métier, Tech, QA, UX, Sécurité : « Aucune question. » Fin du cadrage.
