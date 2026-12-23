# Persona UX : ergonomie de l'enregistrement d'un match

## Ce que je retiens

### Besoin, vu de l'écran

- La personne enregistre un match debout, téléphone en main, souvent juste après la partie. Aujourd'hui, elle parcourt
  un long formulaire, ouvre quatre listes avec clavier et doit faire défiler la rangée des scores pour atteindre
  le 10, alors que **tout match contient un 10**.
- Objectif, à 360 px : 2 contre 2 saisi en 8 touchers environ, sans clavier obligatoire, avec le bouton d'envoi
  toujours visible. Seule la rangée des scores défile horizontalement, et seulement pour les petits scores.

### Décidé aux tours 1 et 2

- **Périmètre** : les deux pages, connectée et publique, avec la même saisie (Q1 a). Tout le parcours est revu, pour
  enregistrer vite un 2 contre 2 d'une main (Q2 a).
- **Un seul écran avec un panneau de joueurs** (Q7 a) : toucher une case ouvre le panneau, qui passe seul à la case
  suivante et se ferme quand la composition est complète. Même principe sur ordinateur. Bouton « Enregistrer »
  toujours visible.
- **1 contre 1 ou 2 contre 2** (Q9 a) : choix visible en haut, « 2 contre 2 » au départ. Les modes de jeu sont reportés à
  une autre feature (Q13).
- **Ordre des joueurs** (Q10 b, Q14 a) : « Derniers à avoir joué » (joueurs des derniers matchs enregistrés, par
  n'importe qui), puis tous les autres, sans préremplissage. Tout joueur peut être choisi (Q6 a).
- **Après l'enregistrement** (Q3 a, Q12 b, Q16 a) : on reste sur la page et un bandeau `Alert` rappelle le match, avec
  « Rejouer avec les mêmes joueurs », « Nouveau match » et un lien vers l'historique.
- **Échec** : texte français selon la cause (Q5 a), saisie conservée.
- **Score** (Q11) : chaque équipe garde tous les choix de 0 à 10. La rangée s'ouvre du côté du 10 et les boutons sont
  plus grands.
- **Code d'accès** (Q15 a) : gardé tant qu'on reste sur la page, rien de stocké sur l'appareil.

### Détails du score

Défauts retenus, à contredire si besoin.

- **Disposition** : les deux équipes côte à côte en haut ; dessous, une rangée de scores par équipe, sur toute la
  largeur, l'une sous l'autre. Chaque rangée porte le nom de son équipe.
- **Ordre croissant conservé**, de 0 à 10, rangée positionnée à droite à l'ouverture. **Aucun score n'est choisi
  d'avance.**
- **Boutons** de 48 × 48 px, espacés de 8 px, chiffres plus gros qu'aujourd'hui.
- **Visible au départ à 360 px** (310 px utiles, estimé) : 6, 7, 8, 9 et 10 en entier, 5 à moitié. À 390 px : 5 à 10 en
  entier. Les scores plus petits demandent un glissement.
- **Indice de défilement** : fondu sur le bord où il reste des scores, en plus du bouton coupé, car à 390 px aucun bouton
  n'est nettement coupé. Le fondu disparaît au bout de la rangée.
- **Position** : la rangée ne bouge pas quand on choisit un score. Elle revient du côté du 10 quand le score est vidé.
- **Grand écran** : les 11 boutons tiennent (610 px environ), donc ni défilement ni fondu.
- **Score invalide** : possible à saisir, refusé à l'envoi avec un message près des scores.

```
 [1 contre 1] [2 contre 2 ✓]
  ÉQUIPE A     |  ÉQUIPE B
 [ Léa M     ] | [ Tom B     ]
 [ Max D     ] | [ Ana R     ]
 Score de l'équipe A
 ░5] [ 6 ] [ 7 ] [ 8 ] [ 9 ] [10✓]
 Score de l'équipe B
 ░5] [ 6 ] [7✓] [ 8 ] [ 9 ] [10 ]
 Code d'accès  (page publique)
 [ SUMMER123               ]
+------------------------------+
| ✓ Match enregistré         x |
| Léa, Max 10 – 7 Tom, Ana     |
| [Rejouer avec les mêmes      |
|  joueurs] [Nouveau match]    |
| Voir l'historique            |
| [       Enregistrer        ] |
+------------------------------+
   zone collée en bas (mobile)
```

Le croquis montre tous les éléments à la fois ; dans l'usage, le bandeau apparaît après l'envoi, sur un formulaire vidé.

### Détails du bandeau

Défauts retenus, à contredire si besoin.

- **Place** : juste au-dessus du bouton « Enregistrer », dans la zone collée en bas sur mobile. Il se voit donc sans
  défiler et ses actions restent sous le pouce.
- **Après un succès** : joueurs et score sont vidés tout de suite, ce qui empêche de renvoyer le même match par erreur.
  Le choix 1 contre 1 ou 2 contre 2 et le code d'accès restent.
- **« Rejouer avec les mêmes joueurs »** : remet la composition et amène aux scores.
- **« Nouveau match »** : ferme le bandeau et ouvre le panneau sur la première case.
- **Disparition** : par ces deux actions, par la croix, ou dès qu'une nouvelle saisie commence. Jamais seul.
- **Échec** : bandeau d'erreur au même endroit, remplacé au nouvel essai. Pour un échec réseau, il contient le lien vers
  l'historique. Un code refusé est signalé sur le champ du code.

### Comportements proposés par défaut (à contredire si besoin)

- **Derniers à avoir joué** : si cette liste ne charge pas, tous les joueurs restent proposés, sans erreur bloquante.
- **Passage à « 1 contre 1 »** : les seconds joueurs sont retirés ; les premiers et le score sont gardés.
- **Joueur déjà placé** : visible mais non sélectionnable dans le panneau ; toucher sa case permet de le changer ou de
  le retirer.
- **Page publique** : le code d'accès vient après les scores, juste avant la zone du bouton, et reste modifiable quand il
  a été gardé. Les matchs du jour restent sous le formulaire et ne sont jamais cachés par la zone collée en bas.
- **URL, menu et fil d'Ariane inchangés.** Même parcours sur ordinateur et mobile, seule la disposition s'adapte.
- **Bouton d'envoi** collé en bas de l'écran sur mobile, désactivé seulement pendant l'envoi. S'il manque quelque
  chose, l'appui affiche l'erreur à côté du champ et y amène.
- **Pas d'étape de confirmation** : l'écran montre déjà la composition et le score avant l'envoi.
- **Cibles tactiles** d'au moins 44 px, espacées.
- **Recherche de joueur** facultative, sans ouverture automatique du clavier, insensible aux accents dans les deux
  sens.
- **Champs de saisie** (recherche, code d'accès) : texte à 16 px sur mobile, pour éviter le zoom automatique de Safari
  iOS. Petite exception aux 14 px décidés pour l'identité visuelle.
- **Sens des couleurs** (identité visuelle) : le score et le format choisis sont en jaune, comme toute sélection.
- **Accessibilité** :
    - chaque joueur et chaque rangée de scores annonce son équipe (« Score de l'équipe A ») ;
    - une rangée est un groupe de choix unique, parcouru aux flèches ; le score qui a le focus devient visible et n'est
      pas caché par la zone collée en bas ;
    - le fondu est décoratif ; le score choisi se distingue aussi sans la couleur ;
    - le bandeau est annoncé sans prendre le focus ;
    - à la fermeture du panneau de joueurs, le focus revient à la case, ou au score si la composition est complète ;
    - les erreurs sont reliées à leur champ ; pas de défilement animé si l'utilisateur a réduit les animations.

### États de l'interface

- **Chargement des joueurs** : squelette de même taille, sans saut de mise en page.
- **Erreur de chargement des joueurs** : message et « Réessayer ».
- **Vide** : « Aucun joueur trouvé » pour une recherche sans résultat.
- **Envoi en cours** : bouton en chargement, double envoi impossible.
- **Échec de l'envoi** : message d'erreur, saisie conservée, nouvel essai possible.
- **Succès** : bandeau décrit plus haut, annoncé aux lecteurs d'écran.

## Faits trouvés

Aucun rendu n'a été mesuré dans un navigateur. Les dimensions marquées « estimé » sont calculées à partir du code et
des valeurs par défaut d'antd (les dépendances ne sont pas installées dans ce worktree).

### Ce qui sort de l'écran

- Largeur utile d'un panneau d'équipe : environ 310 px sur un écran de 360 px, 340 px sur 390 px, une fois retirés
  marges, bordures et paddings (`src/App.style.tsx:14`, `src/App.style.tsx:18`,
  `src/modules/newMatch/NewMatch.style.tsx:9`).
- Les 11 boutons de score tiennent sur une seule rangée qui défile
  (`src/modules/newMatch/NewMatch.style.tsx:13`). Estimé : 470 px de large environ. On voit à peu près 0 à 6 ou 7 ; **8,
  9 et 10 sont cachés**, sans indice visuel qu'il faut défiler. Hauteur estimée : 32 px, sous les 44 px conseillés.
- Les panneaux passent l'un sous l'autre dès que la place manque (`src/modules/newMatch/NewMatch.style.tsx:25`), donc
  toujours sur mobile. On ne voit pas les deux scores ensemble.
- Le bouton d'envoi suit les deux panneaux (`src/modules/newMatch/components/matchForm/MatchForm.tsx:272`). Estimé : à
  850 px environ du haut, donc hors du premier écran. Sur la page publique, le bloc du code le repousse encore
  (`src/modules/publicNewMatch/PublicNewMatch.tsx:47`).

### Nombre de gestes aujourd'hui (2 contre 2, estimé)

| Étape          | Gestes                                                                          |
| -------------- | ------------------------------------------------------------------------------- |
| 4 joueurs      | 8 touchers (ouvrir, choisir), plus 2 ou 3 lettres au clavier ou un défilement par liste |
| 2 scores       | 2 touchers, plus au moins 1 glissement horizontal pour atteindre le 10          |
| Aller en bas   | 1 ou 2 défilements                                                              |
| Envoyer        | 1 toucher                                                                       |
| **Total**      | **11 touchers, une dizaine de lettres, 2 à 3 glissements, 4 ouvertures du clavier** |

### Autres freins

- Les 4 listes ont la recherche activée (`MatchForm.tsx:119`, `:137`, `:200`, `:218`) : le champ prend le focus à
  l'ouverture, ce qui ouvre le clavier sur mobile.
- Le texte est à 14 px (`src/utils/theme.ts`, `fontSize`) : Safari iOS zoome au focus d'un champ sous 16 px.
- La recherche retire les accents du nom, mais pas de la saisie (`MatchForm.tsx:83`) : taper « Ré » ne trouve pas
  « Rémi ». La page Duo traite les deux côtés (`src/modules/duo/components/enhancedTable/components/filters/Filters.tsx:62`).
- Les listes sont triées par ordre alphabétique, sans joueurs récents (`MatchForm.tsx:72`).
- Seuls les 50 premiers joueurs sont demandés (`MatchForm.tsx:51`) : au-delà, un joueur ne peut pas être choisi.
- Les noms s'affichent « Prénom N » (`MatchForm.tsx:54`) : deux homonymes peuvent être indiscernables.
- Une erreur de chargement des joueurs n'est pas signalée : la liste reste vide (`MatchForm.tsx:51`).
- Les champs des deux équipes ont les mêmes libellés, « Joueur 01 », « Joueur 02 » et « Score » : un lecteur d'écran
  ne les distingue pas (`MatchForm.tsx:116`, `:197`).
- L'écran dit « Equipe 1 » et « Equipe 2 » (`MatchForm.tsx:113`, `:194`) ; le glossaire dit équipe A et équipe B.

### Après l'envoi

- Page connectée : retour à l'historique sans message de succès (`src/modules/newMatch/NewMatch.tsx:20`). En cas
  d'échec, le bouton passe seulement en rouge, sans message (`NewMatch.tsx:17`) ; déjà dans `docs/tech-debt.md`.
- Page publique : reste sur place, message, formulaire entièrement vidé, **code d'accès compris**
  (`PublicNewMatch.tsx:74`). Pour deux matchs de suite, il faut le retaper.
- Seul un admin voit le bouton pour supprimer un match (`src/modules/history/components/MatchCard.tsx`) : les autres
  ne peuvent pas corriger une erreur de saisie.

### Réutilisable

- Le menu et l'accueil envoient déjà vers la bonne page selon la connexion (`src/hooks/useMenuItems.tsx`,
  `src/modules/dashboard/Dashboard.tsx`).
- L'utilisateur connecté peut être lié à un joueur, mais pas toujours (`src/types/User.type.ts`, `player?`).
- Le nombre de matchs par joueur (`src/types/GlobalStats.type.ts`) et les derniers matchs
  (`src/hooks/useApiEndPoint/useMatch.ts`) sont déjà lus par l'app : de quoi proposer des joueurs fréquents ou récents.
- `Segmented` et `Drawer` sont déjà utilisés et habillés par le thème.
- `MatchLine` affiche déjà équipe A, score, équipe B sur une ligne compacte (`src/components/matchLine/MatchLine.tsx`) :
  repère visuel cohérent pour la composition.

## Questions ouvertes

- aucune
