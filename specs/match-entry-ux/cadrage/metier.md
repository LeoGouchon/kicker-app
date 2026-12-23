# Persona Métier : ergonomie de l'enregistrement d'un match

## Ce que je retiens

À jour des réponses des tours 1 et 2 (`tours.md`). Ce qui vient de moi sans réponse de l'utilisateur est marqué
_proposé_ : c'est le défaut retenu, à valider avec le brief.

### Besoin

Enregistrer un match est pénible sur tout le parcours, surtout sur mobile (Q2). L'objectif : enregistrer un
2 contre 2 vite, d'une main, juste après la partie. C'est résolu quand on y arrive sur un seul écran, sans clavier
imposé, sur la page connectée comme sur la page publique (Q1).

### Solution retenue (angle métier)

- Même saisie sur les deux pages ; la page publique garde son code d'accès et ses derniers matchs du jour (Q1).
- Un seul écran, avec un panneau pour choisir les joueurs (Q7).
- Le choix entre 1 contre 1 et 2 contre 2 est visible, sur 2 contre 2 au départ (Q9).
- Le panneau propose les « Derniers à avoir joué », puis tous les autres joueurs ; aucun joueur n'est placé d'office,
  pas même celui du compte connecté (Q10, Q14).
- Chaque équipe garde ses choix de score de 0 à 10, en boutons plus grands, et la rangée s'ouvre sur les scores proches
  de 10 (Q11).
- Après l'enregistrement, on reste sur la page (Q3). Un bandeau y rappelle le match enregistré et propose « Rejouer avec
  les mêmes joueurs », « Nouveau match » et un lien vers l'historique (Q12).
- Sur la page publique, le code d'accès reste rempli tant qu'on ne quitte pas la page ; rien n'est stocké sur
  l'appareil (Q15).
- Un échec affiche un texte français selon la cause (Q5, écart accepté).

### Rôles et accès

Droits actuels, que la feature ne change pas (_proposé_).

| Rôle                 | Voit                                                              | Peut faire                                                               | Est refusé                                                          |
| -------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Anonyme              | la page publique, avec les derniers matchs du jour                | enregistrer un match avec un code d'accès actif, réutilisable            | enregistrer sans code valide ; la page connectée (« Connexion requise ») |
| `USER`               | la page connectée ; le menu et l'accueil l'y mènent               | enregistrer un match, même sans y jouer, sans code                       | supprimer un match ; créer un joueur depuis l'interface             |
| `MODERATOR`          | idem                                                              | idem, et créer un joueur sur une page à part                             | supprimer un match                                                  |
| `ADMIN`              | idem                                                              | idem, supprimer un match de moins de 7 jours, gérer les codes d'accès    |                                                                     |

Conséquence : une erreur de saisie ne se corrige que par un admin, qui supprime le match. Il n'y a pas de modification.

### Scénarios

1. En tant que joueur connecté, je veux enregistrer sur mon téléphone le match que je viens de finir, afin que l'ELO
   et le classement soient à jour sans attendre d'être à mon poste.
2. En tant qu'anonyme muni d'un code d'accès, je veux la même saisie rapide, afin d'enregistrer un match sans compte.
3. En tant que joueur, je veux voir clairement les équipes et le score avant d'enregistrer, afin de ne pas devoir
   demander une suppression à un admin.
4. En tant que joueur, je veux rejouer avec les mêmes joueurs après un enregistrement, afin de ne ressaisir que le
   score d'une revanche.
5. En tant qu'utilisateur qui n'a pas joué, je veux enregistrer le match des autres sans avoir à me retirer d'une
   équipe.

### Règles métier et cas limites

Règles existantes, inchangées :

- 1 contre 1 ou 2 contre 2 : jamais 2 contre 1. Tous les joueurs sont distincts.
- Chaque score va de 0 à 10 ; un seul des deux vaut 10. 10-0 est valide ; 10-10, 0-0 et 5-0 ne le sont pas.
- Le match est daté du moment de l'enregistrement : pas de date à saisir.

Règles de la feature :

- Tout joueur existant peut être choisi, au-delà de 50 et qu'il ait un compte ou non (Q6).
- Un enregistrement refusé le dit à l'utilisateur (Q5) et garde la saisie (_proposé_).
- Les « Derniers à avoir joué » sont une dizaine, sans doublon, du plus récent au plus ancien (Q14 ; nombre
  _proposé_). Sans aucun match enregistré, le panneau montre directement tous les joueurs (_proposé_).
- Aucun score n'est choisi d'avance : la rangée est seulement positionnée près de 10 (_proposé_).
- Un score invalide reste possible à saisir (Q11) : il est refusé avant l'envoi, avec « Un des deux scores doit être
  égal à 10 ». Cela couvre 0-0, 5-0 et 10-10, ce dernier n'étant contrôlé que par l'interface (Q4).
- Passer de 2 contre 2 à 1 contre 1 retire le second joueur de chaque équipe : il n'est jamais enregistré à l'insu de
  l'utilisateur (_proposé_).
- « Rejouer avec les mêmes joueurs » garde les équipes et le choix 1 contre 1 ou 2 contre 2, et vide le score ; les
  joueurs restent modifiables. « Nouveau match » vide joueurs et score. Le code d'accès est gardé dans les deux cas
  (Q3, Q15).
- Deux joueurs de même prénom et même initiale doivent pouvoir être distingués dans le panneau (_proposé_).

### Vocabulaire

Le glossaire s'applique sans question : « Équipe A » et « Équipe B » (l'écran dit « Equipe 1 » et « Equipe 2 »),
« Code d'accès ». « Match invité » (titre de la page publique) n'est pas un terme du glossaire : à remplacer.

« **Derniers à avoir joué** » est ajouté au glossaire (Q14) ; « joueurs récents » est à éviter, et « joueur actif » reste
une autre notion. « Mode de jeu » n'entre pas au glossaire (Q13) : l'écran montre « 1 contre 1 » et « 2 contre 2 » sans
nommer ce choix « mode » ou « format » (_proposé_).

### Hors périmètre

- Tout changement du backend : recherche et tri des joueurs, règle du score (Q4, dette hubscore).
- Placer d'office le joueur du compte connecté (Q10).
- Les modes de jeu, leur définition comprise : prochaine feature (Q9, Q13).
- Compter le score en direct pendant la partie (Q11).
- Mémoriser le code d'accès sur l'appareil (Q15).
- _Proposé_ : modifier un match enregistré ou élargir le droit de le supprimer ; choisir la date d'un match ; créer un
  joueur depuis la saisie ; changer les droits, la gestion des codes d'accès ou le calcul de l'ELO.

## Faits trouvés

Backend lu dans la copie locale de `hubscore` (branche `main`, 1.5.0) ; la version déployée n'a pas été vérifiée.

- Les deux pages partagent le même formulaire : le modifier change les deux (`src/modules/newMatch/NewMatch.tsx:14`,
  `src/modules/publicNewMatch/PublicNewMatch.tsx:42`).
- Le menu et l'accueil envoient un connecté vers `/new-match`, un anonyme vers `/public-new-match`
  (`src/hooks/useMenuItems.tsx:55`, `src/modules/dashboard/Dashboard.tsx:23`).
- `/new-match` demande une connexion, sans rôle particulier (`src/routes/index.tsx:45`).
- Après l'enregistrement, la page connectée ouvre l'historique, sans message (`NewMatch.tsx:20`) ; la page publique
  reste en place, vide tout le formulaire, **code compris**, et affiche « Match enregistré »
  (`PublicNewMatch.tsx:74`).
- En cas d'échec, la page connectée n'affiche aucun message, le bouton passe seulement en rouge (`NewMatch.tsx:19`,
  `docs/tech-debt.md:23`).
- Écart avec la règle du score : le formulaire laisse passer 0-0 et 5-0, car un score adverse de 0 est pris pour
  « non saisi » et l'équipe B ne vérifie pas que l'un des deux vaut 10 (`MatchForm.tsx:154`, `MatchForm.tsx:235-251`).
  Le backend refuse ces matchs (`KickerMatches.java:96`).
- Écart inverse : le backend accepterait 10-10 (`KickerMatches.java:109`) ; seul le formulaire le bloque.
- Seuls les 50 premiers joueurs sont proposés (`MatchForm.tsx:51`), et 50 est le maximum par page côté backend
  (`PlayerControllerV1.java:47`). Au-delà, des joueurs seraient impossibles à choisir ; leur nombre réel n'est pas
  connu.
- Un joueur s'affiche « Prénom N » : deux homonymes de même initiale sont indiscernables (`MatchForm.tsx:54`).
- Le compte connecté peut être lié à un joueur ou non (`src/types/User.type.ts:13`). Le formulaire n'en tient pas
  compte.
- La suppression est réservée aux admins et limitée à 7 jours (`src/modules/history/components/MatchCard.tsx:28`,
  `KickerMatchController.java:138`).
- La création de joueur est réservée aux modérateurs et admins dans l'interface (`src/routes/index.tsx:64`).
- Un code d'accès sert plusieurs fois tant qu'il est actif (`KickerMatchAccessCodeServiceDefault.java:65`,
  `usageCount` dans `src/types/KickerMatchAccessCode.type.ts`).

## Questions ouvertes

Aucune.
