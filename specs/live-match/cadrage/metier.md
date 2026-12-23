# Persona Métier : Match en direct

## Ce que je retiens

Les points marqués _(défaut)_ n'ont pas été posés à l'utilisateur : ils sont proposés ici et à valider avec le brief.

### Besoin

Aujourd'hui, un match s'enregistre une fois terminé, avec son seul score final : on ne garde ni qui a marqué, ni à quel
poste, ni quand. Les joueurs veulent noter chaque but pendant la partie, sur un téléphone posé à côté du baby-foot ou sur
un PC : l'écran doit convenir aux deux (Q9).

C'est résolu quand une partie entière se note sans gêner le jeu, que le score affiché est toujours juste, et que le match
arrive une seule fois dans l'historique, même après une coupure ou une déconnexion.

Le déroulé servira plus tard à des statistiques. Une fois envoyé, il n'est relisible nulle part : la feature n'apporte
donc au joueur, tout de suite, que le score tenu pour lui et le bilan montré avant l'envoi (Q5).

### Rôles et accès

| Rôle | Voit | Peut faire | Est refusé |
| ---- | ---- | ---------- | ---------- |
| Anonyme | que le match en direct existe, avec une invitation à se connecter _(défaut)_ | se connecter, puis revenir au même endroit ; enregistrer un score final avec un code d'accès, comme aujourd'hui | donner le coup d'envoi ; envoyer un match en direct, même avec un code d'accès |
| `USER`, `MODERATOR` | le match en direct | noter une partie et l'enregistrer, même sans y jouer | supprimer un match enregistré (inchangé) |
| `ADMIN` | idem | idem, et supprimer un match enregistré (inchangé) | relire ou corriger le déroulé, comme tous les rôles |

- Aucun rôle n'a de droit propre au match en direct : seule compte la connexion.
- La connexion est exigée au coup d'envoi et à l'envoi. Si la session tombe entre les deux, on continue à noter la partie ;
  la reconnexion n'est demandée qu'au moment d'enregistrer (Q1 bis). Un anonyme peut donc reprendre et finir une partie
  déjà commencée sur cet appareil, mais pas en commencer une.
- Un anonyme est invité à se connecter **avant** de composer les équipes, pour ne pas perdre sa composition _(défaut)_.
- L'auteur du match est le compte connecté à l'envoi (contrat).
- **Partie commencée par un autre compte** (Q2) : tout connecté peut la reprendre, l'envoyer ou l'abandonner, après un
  avertissement qui ne nomme pas l'autre compte et dit que le match sera enregistré à son propre nom. L'avertissement est
  donné à la reprise, et avant l'envoi si le compte a changé entre-temps _(défaut)_.

### Scénarios

1. En tant qu'utilisateur connecté, je veux choisir les joueurs et, en 2 contre 2, l'attaquant et le défenseur de départ de
   chaque équipe, afin de donner le coup d'envoi.
2. En tant qu'utilisateur connecté, je veux noter le buteur à chaque but, afin de ne plus avoir à retenir le score.
3. En tant qu'utilisateur connecté, je veux noter un but sans buteur quand personne n'a vu, afin que le score reste juste.
4. En tant qu'utilisateur connecté, je veux noter un but contre son camp au nom du fautif, afin qu'il compte pour
   l'adversaire sans passer pour un but marqué.
5. En tant qu'utilisateur connecté, je veux noter l'échange de postes d'une équipe, afin que les buts suivants soient au
   bon poste.
6. En tant qu'utilisateur connecté, je veux annuler la dernière action, plusieurs fois si besoin, afin de corriger un appui
   par erreur.
7. En tant qu'utilisateur connecté, je veux confirmer le match au dixième but, afin de l'enregistrer sans ressaisir le score.
8. En tant qu'utilisateur connecté, je veux retrouver ma partie après un rechargement, une fermeture ou une déconnexion,
   afin de ne rien perdre.
9. En tant qu'utilisateur connecté, je veux renvoyer le match après une coupure, afin qu'il compte une fois et une seule.
10. En tant qu'utilisateur connecté, je veux voir le bilan de la partie avant de confirmer, afin de repérer une erreur tant
    qu'elle se corrige.
11. En tant que joueur, je veux finir avec le score seul quand on a arrêté de noter, afin que le match compte quand même.
12. En tant qu'utilisateur, je veux qu'une partie non enregistrée me soit rappelée, afin de ne pas l'oublier ni la saisir
    deux fois.
13. En tant qu'anonyme, je veux comprendre qu'il faut un compte **avant** de jouer, afin de ne pas le découvrir à la fin.

### Règles métier et cas limites

- **Match ordinaire** : même effet sur l'historique, l'ELO, les classements et les succès qu'une saisie classique.
- **Composition** : 1 contre 1 ou 2 contre 2, joueurs tous distincts, tout joueur au choix. Figée au coup d'envoi : une
  erreur de joueur oblige à abandonner la partie et à recommencer _(défaut)_.
- **Postes** : en 2 contre 2, un attaquant et un défenseur par équipe, connus avant le coup d'envoi. En 1 contre 1, ni poste
  ni échange : l'écran n'en parle pas.
- **Score** : jamais saisi, toujours calculé à partir des buts, de 0 à 10.
- **But contre son camp** : compte pour l'adversaire. Sans fautif connu, c'est un but sans buteur pour l'équipe qui en profite.
- **But sans buteur** : à tout moment, sans limite de nombre.
- **Fin** : au dixième but d'une équipe, plus aucun but ni échange. Un **bilan** s'affiche : score final, buts de chaque
  joueur, buts contre son camp (au nom du fautif) et buts sans buteur de chaque équipe (Q5). On confirme, ou on annule la
  dernière action, ce qui rouvre la partie. Rien ne part sans confirmation. Le bilan disparaît après l'enregistrement.
- **Correction** : seulement en annulant depuis la dernière action. Pas de modification d'une action plus ancienne
  _(défaut)_. Le coup d'envoi ne s'annule pas : on abandonne.
- **Abandon** : possible à tout moment avant l'envoi, avec une confirmation. Rien n'est envoyé, la partie est perdue
  _(défaut)_.
- **Une seule partie à la fois** sur l'appareil (Q3) : il faut l'enregistrer ou l'abandonner avant un nouveau coup d'envoi.
  La saisie classique d'un autre match reste possible pendant ce temps _(défaut)_.
- **Rappel** (Q13) : la partie non enregistrée est signalée, avec son score, sur l'accueil et sur « Nouveau match », même
  sans connexion.
- **Finir avec le score seul** (Q4) : possible à tout moment avant le premier envoi, après une confirmation qui dit que le
  déroulé sera perdu. « Nouveau match » s'ouvre avec les joueurs remplis. Le score n'est prérempli que si une équipe a
  10 buts ; sinon il reste à saisir, car le score en cours n'est pas le score final _(défaut)_.
- **La partie n'est effacée qu'une fois le match enregistré** par la saisie classique (Q15). Tant que rien n'est parti, on
  peut recharger la page ou revenir à la partie avec « Reprendre ». Dès qu'un envoi du score seul reste sans réponse, le
  déroulé ne peut plus être envoyé, car rien n'empêcherait le doublon : on peut seulement vérifier l'historique, renvoyer
  le score seul ou abandonner.
- **Écran allumé** (Q16) : du coup d'envoi au dixième but, tant que l'écran de jeu est affiché, sur téléphone comme sur PC,
  et au plus jusqu'à la limite de 2 heures. La veille normale revient au bilan ou dès qu'on quitte. Aucun réglage. Si
  l'appareil refuse, la partie continue normalement.
- **Sans connexion**, « Nouveau match » demande un code d'accès comme d'habitude : le score seul peut donc être enregistré
  ainsi, mais jamais le déroulé _(défaut)_.
- **Limites** : 50 événements et 2 heures. L'utilisateur est prévenu avant de les atteindre. Une fois la limite atteinte
  sans dixième but, on ne note plus rien : on finit de jouer, puis on enregistre le score seul par « Nouveau match »
  prérempli (Q14).
- **Partie oubliée** : retrouvée après plus de 2 heures, elle ne peut plus recevoir de but. Si elle était déjà finie, elle
  reste envoyable : le temps est celui de chaque action, pas celui de l'envoi _(défaut)_.
- **Date du match** : celle de l'envoi. Une partie envoyée le lendemain est datée du lendemain et l'ELO la compte à ce
  moment ; envoyée après la fin d'un trimestre, elle compte dans la nouvelle saison. Accepté par le contrat.
- **Résultat d'envoi inconnu** (réseau, panne) : la partie est verrouillée (Q8). On peut seulement la renvoyer, à la main
  (Q7), ou l'abandonner, en étant prévenu que le match est peut-être déjà enregistré. Ni correction, ni score seul.
- **Session refusée à l'envoi** : rien n'est enregistré, la partie n'est pas verrouillée pour autant. On se reconnecte, puis
  on envoie d'un nouveau geste _(défaut)_.
- **Déjà enregistré** : c'est une bonne nouvelle, pas une erreur. Le match est dit enregistré et la partie quitte le téléphone.
- **Envoi refusé** (`400`) : la partie est gardée et « Nouveau match » prérempli est proposé (Q14). Si un envoi précédent
  était resté sans réponse, il ne l'est pas : le match existe peut-être, il faut vérifier l'historique _(défaut)_.
- **Match similaire** : l'avertissement de la saisie classique (mêmes joueurs, même score, moins d'une heure) vaut aussi au
  **premier** envoi d'un match en direct, car un autre joueur a pu saisir le score final. « Annuler » garde la partie.
  Au renvoi, pas d'avertissement : le match trouvé serait souvent le sien, et l'API empêche déjà le doublon _(défaut)_.
- **Bonus de départ** : toléré officieusement, noté par des buts sans buteur. L'écran n'en parle pas et le glossaire non plus
  (décision déjà prise côté hubscore).

### Hors périmètre

- « Revanche » avec les mêmes joueurs (Q6).
- Envoi automatique au retour du réseau (Q7) ; plusieurs parties ou file d'envois sur l'appareil (Q3).
- La règle de session de toute l'app : correctif séparé, livré avant l'implémentation (Q1 bis).
- Preuve sur un vrai téléphone : navigateur du PC en taille mobile et normale (Q9).
- Un réglage pour laisser l'écran se mettre en veille (Q16).
- Relire le déroulé après l'envoi, et toute statistique qui en découle.
- Match en direct sans connexion ou avec un code d'accès.
- Suivi à distance, saisie à plusieurs téléphones, reprise sur un autre appareil.
- Règle de bar (but retiré) et bonus de départ comme notions de l'écran.
- Changement de joueur en cours de partie, pause du chronomètre, prolongation au-delà de 10.
- Corriger un match enregistré ; conserver ou lister les parties abandonnées.
- Changer la saisie classique, au-delà du lien vers le match en direct, du rappel et du préremplissage.

### Vocabulaire

Ajoutés au glossaire, avec les définitions de hubscore : **match en direct** (`live`), **buteur**, **but contre son camp**,
**poste** (attaquant ou défenseur), **échange de postes**.

- « Live » et « match en cours » sont à éviter dans l'interface.
- Avant l'envoi, je parle de **partie** (« Reprendre la partie », « Abandonner la partie ») ; une fois enregistrée, de
  **match**. Cela suit le glossaire, qui définit un match comme une partie gagnée à 10 buts _(défaut)_.
- « But sans buteur » plutôt que « but inconnu » ou « but anonyme » (_anonyme_ désigne un visiteur non connecté).

## Faits trouvés

- La saisie actuelle est une seule page publique ; le code d'accès n'y apparaît que sans connexion
  (`src/modules/newMatch/NewMatch.tsx:162`).
- « Se connecter » ramène à la page de départ (`src/auth/client.ts`, `login` ; `src/auth/returnTo.ts`), mais perd la saisie :
  rien n'est gardé sur l'appareil (`specs/match-entry-ux/1-brief.md`). Garder la partie est donc une nouveauté.
- « Nouveau match » est montré à tous dans le menu et à l'accueil (`src/hooks/useMenuItems.tsx:52`,
  `src/modules/dashboard/Dashboard.tsx:31`).
- Piège « les 50 premiers joueurs » du contrat : périmé, la page actuelle charge tous les joueurs
  (`src/modules/newMatch/NewMatch.tsx:47`).
- Déconnexion forcée : le contrat ne cite que le `401`. L'expiration du jeton d'accès appelle aussi `logout()` et quitte la
  page **sans aucune action de l'utilisateur** (`src/context/UserContext.tsx`, `handleAccessTokenExpired`). Cela peut
  arriver en pleine partie si le renouvellement automatique échoue. Traité par le correctif séparé (Q1 bis).
- Le match similaire se cherche dans les 5 derniers matchs, sur une heure (`src/modules/newMatch/NewMatch.utils.tsx:9-12`).
- « Rejouer avec les mêmes joueurs » a été retiré de la saisie classique au tour 8, et « compter le score en direct » y
  était hors périmètre (`specs/match-entry-ux/1-brief.md`, Hors périmètre).
- Règle de bar : hubscore accepte un score jusqu'à -10, mais la saisie classique ne propose que 0 à 10
  (`src/modules/newMatch/NewMatch.utils.tsx:7`). Une partie finie sur un score négatif n'est donc saisissable nulle part
  dans kicker-app ; écart antérieur à cette feature.
- Bonus de départ « contrôlé de manière officieuse », à ne pas mettre au glossaire (dépôt `hubscore`,
  `specs/live-match/cadrage/tours.md`, Q16).
- L'auteur d'un match n'est pas renvoyé par l'API, donc jamais affiché (`specs/match-entry-ux/1-brief.md`, Doublons).

## Questions ouvertes

Aucune.
