# Persona UX : Match en direct

Les points marqués _(défaut)_ n'ont pas été posés à l'utilisateur : ce sont des propositions à valider avec le brief. Les
autres viennent du contrat ou des réponses de `tours.md` (Qx).

## Ce que je retiens

### Besoin vu de l'écran

On note chaque but pendant la partie, sur téléphone (tenu d'une main, au pouce, ou posé à côté du baby-foot) **ou sur PC**
(Q9), en regardant à peine l'écran. Un but se note en un geste, une erreur se corrige tout de suite, rien ne se perd.

### Parcours

1. **Arriver** (Q10) : `/live-match`, par l'entrée de menu « Match en direct », juste sous « Nouveau match », ou par un lien
   en haut de « Nouveau match ». Tous voient ces entrées. Sans connexion ni partie gardée : « Connexion requise » et
   « Se connecter », puis retour sur cette page.
2. **Composer**, dans la page habituelle : 1 contre 1 ou 2 contre 2 (2 contre 2 au départ), puis les joueurs, avec le même
   panneau que « Nouveau match ». En 2 contre 2, les cases s'appellent « Attaquant » et « Défenseur » : choisir les
   joueurs donne aussi les postes de départ _(défaut)_.
3. **« Coup d'envoi »** : bouton collé en bas sur téléphone, toujours actif ; s'il manque un joueur, l'erreur s'affiche à
   côté de la case.
4. **Jouer**, en plein écran (Q12), sans en-tête, menu, fil d'Ariane ni pied de page : voir « Écran de jeu ».
5. **Finir** (Q5) : au dixième but, un bilan remplace les zones de but : équipes, score, buts de chaque joueur, buts contre
   son camp, buts sans buteur. Deux actions : « Enregistrer » et « Annuler le dernier but », qui ramène au jeu.
6. **Après** : retour à la composition vide, dans la page habituelle, avec le bandeau de succès de « Nouveau match » et son
   lien « Historique ». Pas de « Revanche » (Q6). 1 contre 1 ou 2 contre 2 est conservé _(défaut)_.

### Écran de jeu

- **Noter** (Q11) : chaque joueur est une grande zone ; un toucher ajoute son but.
- **Par équipe**, en plus petit : « But sans buteur », « Contre son camp », et « Échanger les postes » en 2 contre 2.
- **But contre son camp** : le bouton est dans l'équipe du fautif, le but va à l'autre équipe. En 1 contre 1, un toucher
  suffit. En 2 contre 2, l'écran demande « Qui a marqué contre son camp ? » : seuls les deux joueurs de l'équipe
  restent actifs, avec « Annuler » pour renoncer _(défaut)_.
- **Dernière action** écrite en clair (« But de Léa M, 5 - 4 »), à côté de « Annuler », qui la retire sans confirmation,
  autant de fois que voulu jusqu'au coup d'envoi. Inactif s'il n'y a rien à annuler.
- **Actions rares**, dans un menu à l'écart : « Finir avec le score seul » et « Abandonner la partie ». « Quitter » ramène à
  l'accueil et garde la partie _(défaut)_.
- Pas de chronomètre affiché _(défaut)_.

**Même disposition sur téléphone et sur PC** _(défaut)_ : équipe A à gauche, équipe B à droite, sous le score. Attaquant
au-dessus du défenseur ; un échange de postes échange les deux zones.

- **Téléphone** (360 px, portrait) : score et dernière action en haut, zones des joueurs dans la moitié basse, à portée du
  pouce. Tout tient sans défiler.
- **PC** : plein écran aussi, menu latéral compris. Contenu centré et de largeur limitée, score et zones agrandis. Au
  survol, la zone se distingue. Tout se fait à la souris comme au clavier (Tab, Entrée, Espace), sans raccourci dédié. Le
  bilan met les deux équipes côte à côte. La composition reprend la mise en page de « Nouveau match ».

```
 [Quitter]              [ ... ]
          6   -   4
 But de Léa M      [ Annuler ]
+-- Équipe A --+-- Équipe B --+
|    Léa M     |    Tom B     |
|  attaquant   |  attaquant   |
+--------------+--------------+
|    Max D     |    Ana R     |
|  défenseur   |  défenseur   |
+--------------+--------------+
| Sans buteur  | Sans buteur  |
| C. son camp  | C. son camp  |
| Échanger     | Échanger     |
```

Les libellés sont abrégés dans le croquis ; à l'écran, ils sont entiers, sur deux lignes si besoin.

### Quitter, reprendre, abandonner

- Retour en arrière, rechargement et fermeture ne demandent rien et ne perdent rien. Rouvrir `/live-match` ramène
  directement à la partie, au jeu ou au bilan _(défaut)_.
- Une seule partie par téléphone ou navigateur (Q3) : pour en commencer une autre, il faut enregistrer ou abandonner la
  première.
- **Rappel** (Q13) sur l'accueil et sur « Nouveau match » : « Match en direct non enregistré, 6 - 4 » et « Reprendre ».
  Visible même sans connexion, sans croix : il part avec la partie. Il est dans la page, pas collé en haut, pour ne pas
  masquer le bandeau d'enregistrement _(défaut)_.
- « Abandonner la partie » demande confirmation : « Abandonner cette partie ? Le score et les buts seront perdus. »,
  boutons « Abandonner » (danger) et « Continuer la partie ». Après un envoi sans réponse, le texte ajoute que le match a
  peut-être déjà été enregistré.

### Finir avec le score seul (Q4, Q14)

- Proposé à tout moment avant le premier envoi, quand une limite est atteinte et après un refus (`400`). Jamais après un
  envoi au résultat inconnu.
- Confirmation : « Le détail des buts sera perdu. », puis « Nouveau match » s'ouvre avec les joueurs remplis. Le score n'est
  rempli que si une équipe est à 10 ; sinon, il reste à choisir, le dernier score noté étant rappelé _(défaut)_.
- La partie reste gardée jusqu'à l'enregistrement du match, puis elle est effacée (Q15). Avant tout envoi, recharger
  « Nouveau match » garde le préremplissage, et « Reprendre » ramène à la partie.
- Si l'envoi du score seul reste sans réponse (Q15), le déroulé ne peut plus être envoyé, même après un rechargement. Le
  rappel ne propose plus « Reprendre » mais « Finir l'enregistrement », qui rouvre « Nouveau match » prérempli. On peut
  seulement vérifier l'historique, renvoyer le score seul ou abandonner ; `/live-match` montre ces mêmes choix, sans les
  zones de but _(défaut pour les libellés)_.
- À 50 actions ou 2 heures sans vainqueur, les zones de but se bloquent, avec l'explication. Restent « Annuler », « Finir
  avec le score seul » et « Abandonner » _(défaut)_.

### Rôles et comptes

- Les trois rôles connectés voient et font la même chose, même sans jouer. Aucun code d'accès sur cet écran.
- **Une partie commencée reste affichée et jouable quel que soit l'état de connexion** (Q1 bis). La connexion n'est exigée
  qu'au coup d'envoi et à l'enregistrement.
- **Autre compte** (Q2) : à l'ouverture, un avertissement dit que la partie a été commencée avec un autre compte, sans le
  nommer, et que le match sera enregistré au nom du compte connecté. Il est répété dans le bilan, au-dessus de
  « Enregistrer » _(défaut pour la place)_.

### États de l'interface

| Moment | Ce qu'on voit |
| --- | --- |
| Vérification de la connexion, sans partie gardée | attente courte, sans « Connexion requise » qui clignote |
| Joueurs en chargement, en erreur, vides | mêmes états que le panneau de « Nouveau match » |
| Partie en cours, réseau coupé ou session perdue | rien ne change, noms des joueurs compris |
| Approche des limites | avertissement permanent pendant la partie, sans bloquer le jeu |
| Bilan sans connexion | « Se connecter » à la place de « Enregistrer » ; au retour, le bilan, et on enregistre soi-même |
| Envoi en cours | bouton en chargement, bilan verrouillé, un double appui n'envoie qu'une fois |
| Enregistré | bandeau de succès |
| Déjà enregistré (`409`) | bandeau neutre, pas rouge : « Ce match est déjà enregistré », lien « Historique » |
| Résultat inconnu (réseau, `5xx`, `429`) | « Pas de réponse claire du serveur. La partie est gardée sur cet appareil. » ; bilan verrouillé (Q8), « Renvoyer » (Q7) ou « Abandonner » |
| Refusé (`400`) | « Le détail de la partie est refusé. », partie gardée ; « Finir avec le score seul », annuler ou abandonner, pas de « Renvoyer » tel quel |

Textes en français selon la cause, jamais celui de l'API : même écart déjà accepté que pour « Nouveau match ».

### Confort et accessibilité _(défaut)_

- Zones des joueurs les plus grandes possibles, jamais moins de 64 px de haut ; autres boutons, 44 px au moins, séparés des
  zones de but.
- Deux touchers très rapprochés sur la même zone ne comptent qu'une fois. Un double toucher ne zoome pas la page.
- Retour visible immédiat à chaque action, sans animation si l'utilisateur les réduit.
- Chaque bouton dit son action complète au lecteur d'écran (« But de Léa M, équipe A, attaquant ») ; le nouveau score et
  l'annulation sont annoncés sans déplacer le focus. Au dixième but, le focus va au titre du bilan, pas sur
  « Enregistrer » : un toucher de trop n'envoie rien.
- Équipes et postes sont écrits, jamais distingués par la seule couleur.
- **Écran allumé** (Q16) du coup d'envoi au dixième but, tant que l'écran de jeu est affiché, sur téléphone comme sur PC,
  sans réglage. Il le redevient au retour sur l'app ou après « Annuler le dernier but ». La veille normale revient au bilan,
  en quittant, ou quand la limite de 2 heures est atteinte. Si l'appareil refuse, la partie continue, sans message.

### Critères d'acceptation de mon angle

Tout se prouve sur le PC (Q9) ; aucun vrai téléphone n'est exigé.

- À 360 × 640 px et en taille normale de PC, dans les deux thèmes, l'écran de jeu occupe tout l'écran et tient sans
  défiler, sans nom ni libellé coupé : navigateur.
- Une partie complète se joue au clavier seul : navigateur.
- Recharger à 6 - 4 ramène à 6 - 4, avec les mêmes postes et la même dernière action : test de composant et navigateur.
- « Annuler le dernier but » depuis le bilan ramène au jeu : test de composant.
- Le rappel apparaît sur l'accueil et « Nouveau match » avec une partie gardée, et disparaît avec elle : test de composant.
- « Finir avec le score seul » ouvre « Nouveau match » avec les bons joueurs, et revenir sans envoyer retrouve la partie :
  test de composant.
- Un `409` n'affiche pas de message rouge et efface la partie : test de composant.
- Perdre la connexion ne masque pas l'écran de jeu : test de composant.
- Après un score seul envoyé sans réponse, même après rechargement, rien ne permet d'envoyer le déroulé : test de composant.
- L'app demande l'écran allumé pendant le jeu, le relâche au bilan et en quittant, et la partie continue si l'appareil
  refuse : test de composant, avec l'appareil simulé.

### Hors périmètre

Ouvrir l'application sans réseau, revanche, raccourcis clavier dédiés, correction d'une action ancienne sans annuler les
suivantes, sons et vibrations, suivi à distance, statistiques sur les buteurs, règle de session (correctif séparé).

## Faits trouvés

- « Nouveau match » est une page publique unique, atteinte par le menu et la première carte de l'accueil
  (`src/routes/index.tsx:43`, `src/hooks/useMenuItems.tsx:51`, `src/modules/dashboard/Dashboard.tsx:31`).
- La composition existe déjà : cases, panneau de joueurs, choix 1 contre 1 ou 2 contre 2
  (`src/modules/newMatch/components/`). Une page ne peut pas importer d'une autre : à partager si la page est nouvelle.
- Les cases disent « Joueur 1 » et « Joueur 2 », sans notion de poste
  (`src/modules/newMatch/components/player-slot/PlayerSlot.tsx`).
- Piège du contrat périmé : tous les joueurs sont maintenant chargés, pas seulement les 50 premiers
  (`src/hooks/useApiEndPoint/usePlayer.ts:28`).
- La protection de page actuelle remplace le contenu par une attente ou « Connexion requise » dès que l'état de connexion
  change : telle quelle, elle masquerait une partie en cours
  (`src/components/withProtectionRoute/WithProtectionRoute.tsx:19-39`).
- Sans réseau, un échec du chargement du profil fait passer pour anonyme (`src/context/UserContext.tsx:56-58`).
- Le jeton se renouvelle seul (`src/auth/client.ts:14`), mais **s'il expire sans avoir pu l'être (réseau coupé), l'app
  déconnecte et quitte la page, même sans appel à l'API**, donc parfois en pleine partie
  (`src/context/UserContext.tsx:68-71`). Un `401` non rafraîchissable fait de même (`src/auth/http.ts:53-56`). Le correctif
  séparé de Q1 bis change ce comportement avant l'implémentation.
- Au retour d'une déconnexion, on arrive sur l'accueil, pas sur la page quittée (`src/AppContent.tsx:58`) ; au retour d'une
  connexion, on revient à la page d'origine.
- En-tête, fil d'Ariane et pied de page entourent toutes les pages, sauf connexion, déconnexion et invitation
  (`src/AppContent.tsx:74-85`).
- Le bandeau collé en haut existe (`src/components/page-alert/PageAlert.tsx`). Son texte actuel sans réponse invite à vérifier
  l'historique avant de réessayer : à ne pas reprendre ici, car renvoyer est sans risque
  (`src/modules/newMatch/components/save-feedback/SaveFeedback.utils.tsx:14`).
- Rien ne garde l'écran allumé aujourd'hui, et l'application ne s'ouvre pas hors ligne (aucun service worker).
- « Rejouer avec les mêmes joueurs » a été retiré du cadrage précédent (`specs/match-entry-ux/1-brief.md`, hors périmètre).

## Questions ouvertes

Aucune.
