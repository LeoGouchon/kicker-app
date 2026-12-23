# Tours de questions : ergonomie de l'enregistrement d'un match

## Demande

La page pour enregistrer les matchs n'est pas assez ergonomique, surtout en version mobile. Je pense qu'on peut
améliorer l'UX et l'UI. Contexte repéré avant le lancement, à vérifier : page connectée src/modules/newMatch/ et page
publique par code d'accès src/modules/publicNewMatch/, avec un formulaire extrait dans
src/modules/newMatch/components/matchForm/MatchForm.tsx. Le périmètre (une page ou les deux) reste à cadrer avec moi.
La branche feat/match-entry-ux est déjà créée depuis origin/dev.

## Personas

- **Métier** : besoin, scénarios, règles métier, hors périmètre, vocabulaire + branche « Rôles » du profil.
- **Tech** : existant réutilisable, données et contrats, conventions, décision structurante.
- **QA** : erreurs, cas limites, tests, critères d'acceptation et preuves.
- **Sécurité** : droits refusés, données sensibles, exposition, entrées non fiables.
- **UX** : accessibilité + branches « Écran et parcours » et « États de l'interface » du profil.

## Tour 1

Doublons réunis : Q3 (Métier, UX) et Q5 (Tech, QA).

> **[Métier] - Q1 · Périmètre**
> Quelles pages d'enregistrement veux-tu améliorer ? `/new-match` (connecté) et `/public-new-match` (anonyme avec un
> code d'accès) partagent le même formulaire : le modifier change les deux.
>
> - **a. Les deux pages** (reco) : même saisie partout ; la page publique garde son code d'accès et ses matchs du jour.
> - **b. La page connectée seulement** : deux formulaires à maintenir, les anonymes gardent la gêne actuelle.
> - **c. La page publique seulement** : même dédoublement, rien de gagné pour les joueurs connectés.

> **[Métier] - Q2 · Gêne principale**
> Sur mobile, qu'est-ce qui te coûte le plus quand tu enregistres un match ?
>
> - **a. L'ensemble du parcours** (reco) : objectif, enregistrer un 2 contre 2 vite, d'une main, juste après la partie.
> - **b. Le choix des joueurs** : on se concentre sur les quatre listes déroulantes.
> - **c. La saisie du score** : on se concentre sur les deux rangées de 0 à 10.
> - **d. Le manque de clarté** : relecture avant l'enregistrement et messages.

> **[Métier, UX] - Q3 · Après l'enregistrement**
> La page connectée renvoie à l'historique sans message de succès, la page publique reste sur place et vide tout.
>
> - **a. Rester sur la page, avec une confirmation et deux actions** (reco) : « Rejouer avec les mêmes joueurs » garde
>   la composition et vide le score, « Nouveau match » vide tout. Un lien mène à l'historique.
> - **b. Aller à l'historique avec un message « Match enregistré »** : tout est à ressaisir pour la partie suivante.
> - **c. Rester sur la page, avec un message et un formulaire vide** : les joueurs sont à ressaisir.

> **[Tech] - Q4 · Changements côté backend**
> Limites du backend : joueurs servis par 50 au plus, sans recherche ni ordre garanti ; score 10 - 10 ou 12 - 10 accepté.
>
> - **a. Kicker-app seul** (reco) : l'interface charge toutes les pages, retire les doublons, trie et cherche. Un joueur
>   peut en théorie manquer entre deux pages ; la règle de score n'est contrôlée que par l'interface. Dette hubscore.
> - **b. Plus un tri stable des joueurs et la règle de score dans hubscore** : une deuxième PR, à livrer d'abord.
> - **c. Plus une recherche de joueurs par nom dans hubscore** : nouveau contrat, un appel réseau par recherche.

> **[Tech, QA] - Q5 · Message quand l'enregistrement échoue** [convention]
> La convention demande le message de l'API, mais ceux de hubscore sont en anglais. La page connectée n'affiche rien.
>
> - **a. Un texte français selon la cause** (reco) : code refusé, saisie refusée, réseau (vérifier l'historique avant de
>   réessayer, le match a pu être enregistré). Écart à la convention, déjà accepté ailleurs.
> - **b. Un seul texte français générique** : aussi un écart ; la cause et le risque de doublon ne sont pas dits.
> - **c. Le message de l'API, avec un texte français par défaut** : suit la convention, mais montre de l'anglais.

> **[QA] - Q6 · Plus de 50 joueurs**
> Le formulaire ne charge que 50 joueurs, sans prévenir. Faut-il le traiter dans cette feature ?
>
> - **a. Oui, tout joueur doit pouvoir être choisi** (reco) : l'app charge toutes les pages, sans changement d'API.
> - **b. Non, on garde la limite** : notée en dette ; un joueur manquant reste impossible à choisir.

> **[UX] - Q7 · Choix des joueurs sur mobile**
> Un 2 contre 2 demande environ 11 touchers et 4 ouvertures du clavier (estimé d'après le code).
>
> - **a. Un seul écran, avec un panneau de joueurs** (reco) : toucher une case ouvre un panneau de noms, qui passe seul à
>   la case suivante ; recherche possible, sans clavier d'office. Environ 8 touchers en tout. Même principe sur
>   ordinateur. Bouton « Enregistrer » toujours visible.
> - **b. Un parcours en étapes** (équipe A, équipe B, score) : écrans simples, mais pas de vue d'ensemble.
> - **c. Le formulaire actuel, allégé** : 4 listes sans clavier automatique, mise en page resserrée.

> **[UX] - Q8 · Saisie du score**
> L'un des deux scores vaut toujours 10 ; à 360 px, les boutons 8, 9 et 10 sont hors de l'écran (estimé).
>
> - **a. Le vainqueur, puis le score du perdant** (reco) : 2 touchers, le 10 se remplit seul, score invalide impossible.
> - **b. Une grille de 0 à 9 sous chaque équipe** : 1 toucher, mais il faut comprendre qu'on touche le score du perdant.
> - **c. Deux scores complets de 0 à 10, sur plusieurs rangées** : habitude conservée, scores invalides possibles.

> **[UX] - Q9 · 1 contre 1 ou 2 contre 2**
> Le format se déduit aujourd'hui des champs « Joueur 02 » laissés vides.
>
> - **a. Un choix visible en haut, sur « 2 contre 2 » au départ** (reco).
> - **b. Le même choix, sur « 1 contre 1 » au départ**.
> - **c. Pas de choix, format déduit comme aujourd'hui**.

> **[UX] - Q10 · Joueurs proposés en premier**
> La liste est alphabétique : on cherche les mêmes noms à chaque match.
>
> - **a. Moi déjà placé dans l'équipe A, puis les joueurs récents, puis tous les autres** (reco) : à retirer si on saisit
>   un match auquel on n'a pas joué. Sans connexion ou sans joueur lié, rien n'est prérempli.
> - **b. Les joueurs récents, puis tous les autres, sans préremplissage**.
> - **c. L'ordre alphabétique seul**.

En attente du périmètre (Q1), à poser au tour 2 si la page publique est retenue : [Sécurité] mémorisation du code
d'accès.

### Réponses du tour 1

✅ Q5 : **a**, un texte français selon la cause (écart accepté à la convention).

✅ Q1 : **a**, les deux pages.

✅ Q2 : **a**, l'ensemble du parcours.

✅ Q3 : **a**, on reste par défaut sur la page d'ajout. Précision de l'utilisateur : « j'aurais fait une modale ou une
popup ou un bandeau alert pour signaler que le match est enregistré avec un lien pour se diriger vers l'historique ».
La forme (modale, popup ou bandeau) reste à trancher.

✅ Q4 : **a**, kicker-app seul.

✅ Q6 : **a**, tout joueur doit pouvoir être choisi.

✅ Q7 : **a**, un seul écran avec un panneau de joueurs.

⏳ Q8 : non tranchée. « je ne sais pas trop encore, comment ça serait enregistré sur d'autres supports / saas ? regarde
sur dribble ». Le PO cherche des exemples et repose la question au tour 2.

✅ Q9 : **a**, choix visible, « 2 contre 2 » au départ. « ça permettra d'ajouter des modes de jeux plus tard ».

✅ Q10 : **b**, les joueurs récents puis tous les autres, sans préremplissage.

## Tour 2

Recherche faite par le PO pour Q8 (Dribbble inaccessible : connexion coupée, seuls des titres étaient visibles) :

- **KickTrack** et **Foosball Goalkeeper** (captures App Store) : score en direct, un toucher par but pendant la partie.
- **KeepScore** (capture App Store) : saisie après la partie, deux champs de nombre côte à côte sous les deux équipes.
- **Foosey** (fiche App Store, sans capture vue) : saisie après coup ou en direct ; revanche avec les mêmes équipes.
- Aucune capture vue ne montre « le vainqueur, puis le score du perdant ».

Doublon réuni : Q14 (Métier, Tech).

> **[UX, PO] - Q11 · Saisie du score (suite de Q8)**
>
> - **a. Le vainqueur, puis le score du perdant** (reco) : 2 touchers, le 10 se remplit seul, score invalide impossible.
> - **b. Deux champs de nombre côte à côte** (KeepScore) : familier, mais ouvre le clavier et permet un score invalide.
> - **c. Score en direct, un toucher par but** (KickTrack, Goalkeeper) : téléphone en main pendant la partie, environ 17
>   touchers pour un 10 - 7 ; un autre usage, à traiter comme une feature à part.

> **[UX] - Q12 · Forme de la confirmation** [convention]
> Rappelle le match enregistré, « Rejouer avec les mêmes joueurs », « Nouveau match », lien vers l'historique. La
> convention prévoit un message bref, qui disparaît seul et ne convient pas à deux actions et un lien.
>
> - **a. Popup qui monte du bas sur mobile, fenêtre centrée sur ordinateur** (reco) : la fermer = « Nouveau match ».
> - **b. Bandeau dans la page, au-dessus du bouton « Enregistrer »** : ne bloque rien, se remarque moins.
> - **c. Fenêtre centrée partout** : boutons plus loin du pouce.

> **[Métier] - Q13 · Format ou mode de jeu** [glossaire]
>
> - **a. Deux notions** (reco) : **format** = nombre de joueurs par équipe ; **mode de jeu** = autres règles (partie en
>   5 buts). Seul le format entre au glossaire et à l'écran maintenant.
> - **b. Une seule notion, « Format »** : « mode de jeu » devient un terme à éviter.
> - **c. Une seule notion, « Mode de jeu »** : compositions et règles dans une même liste.
>
> Dans tous les cas, les ajouts restent hors de cette feature (le backend refuse le 2 contre 1 et les parties sans 10).

> **[Métier, Tech] - Q14 · Qui sont les joueurs « récents »** [glossaire]
>
> - **a. Ceux des derniers matchs enregistrés, par n'importe qui** (reco) : même liste pour tous, connecté ou non.
> - **b. Mes partenaires et adversaires récents** : anonymes et comptes sans joueur retombent sur a, donc deux règles.
> - **c. Tous les joueurs actifs** (90 jours) : terme du glossaire, mais liste longue.
> - **d. Les joueurs saisis récemment sur cet appareil** : vide au départ, noms stockés dans le navigateur.
>
> Titre proposé : « Derniers joueurs » (Métier) ou « Derniers à avoir joué » (Tech).

> **[Sécurité] - Q15 · Mémorisation du code d'accès**
>
> - **a. Gardé tant qu'on reste sur la page** (reco) : rien n'est stocké sur l'appareil.
> - **b. Mémorisé sur l'appareil**, avec « Oublier le code » : utilisable par toute personne qui reprend l'appareil.
> - **c. Effacé après chaque match** (actuel).

À transmettre à QA et Tech (de Sécurité) : code inconnu, expiré ou révoqué = même 401, donc ne pas annoncer la cause
précise ; prévoir le 429 (trop d'essais : patienter, saisie gardée) ; le code d'accès est écrit dans la console quand un
enregistrement public échoue, à corriger dans cette feature.

### Réponses du tour 2

✅ Q12 : **b**, bandeau dans la page (composant `Alert` d'antd). « option 2 je pense, c'est ce qui se fait généralement
sur des sites ? prévoir peut-être une nouvelle convention pour signaler que pour un message de retour avec une action
possible, on met une alert ? ». Vérifié : la doc antd réserve `message` à un retour léger qui disparaît seul, et `Alert`
à un « persistent static container » que l'utilisateur ferme ; `Alert` a une prop `action`.

> **[PO] - Q16 · Nouvelle convention de feedback** [convention] (née de la réponse à Q12)
> « Un retour qui propose une action ou un lien, ou qui doit rester visible, s'affiche dans une `Alert` placée près de
> ce qui l'a déclenché. Un retour bref sans action reste un `message`. » Ajoutée dans la même PR à la doc.
>
> - **a. Oui, on l'ajoute** (reco) : la solution n'est plus un écart, et les prochains écrans suivent la même règle.
> - **b. Non** : le bandeau est un écart accepté, limité à cet écran.

✅ Q11 : **réponse propre**, on garde tous les choix de 0 à 10 pour chaque équipe, comme aujourd'hui. « c'est juste qu'on
défilera directement vers les scores 10 plutôt que de montrer les petits scores en premier. J'aurais également augmenté
la taille pour permettre de choisir plus facilement le nombre. »

✅ Q13 : **c dans l'idée, reporté**. Le 1 contre 1 classique et le 2 contre 2 classique sont deux modes de jeu, mais rien
n'entre au glossaire maintenant : « ça sera une prochaine feature ». Hors périmètre ; le choix visible de Q9 reste.

✅ Q14 : **a**, les joueurs des derniers matchs enregistrés, par n'importe qui (« Derniers à avoir joué »).

✅ Q15 : **a**, code gardé tant qu'on reste sur la page, rien de stocké sur l'appareil.

✅ Q16 : **a**, la convention est ajoutée à la doc dans la même PR.

## Tour 3 (retour de l'utilisateur sur le brief, PO seul)

> « on devrait fusionner les 2 pages (ajout connecté et non connecté) et demander le code d'accès uniquement si on n'est
> pas connecté. Et toujours afficher les derniers matchs enregistrer (ou alors, lors de l'ajout, fetch les 5 derniers
> matchs pour voir si un match similaire a déjà été enregistrer). »

✅ Fusion en une seule page ; code d'accès demandé seulement sans connexion. Remplace la réponse Q1 (deux pages).

> **[PO] - Q17 · Éviter d'enregistrer deux fois le même match**
>
> - **a. Les deux** (reco) : les 5 derniers matchs toujours affichés, et une vérification à l'enregistrement qui prévient
>   si un match similaire existe, sans bloquer.
> - **b. La liste seule** : à chacun de regarder avant d'enregistrer.
> - **c. La vérification seule** : page plus courte, mais on ne voit plus les derniers matchs.

✅ Q17 : **a**, les deux. « au lieu de relire, ça refetch au cas où quelqu'un a enregistré le match sur un autre appareil.
On ne bloque pas, on prévient qu'un match opposant les mêmes personnes et finissant avec le même score a été enregistré
récemment, on demande confirmation. Si dans le retour du backend on a le nom de celui qui a enregistré, on peut
l'afficher. »

Vérifié dans hubscore (`origin/main`) : l'auteur d'un match saisi connecté est enregistré, mais la réponse de l'API ne le
contient pas. L'app ne peut donc pas l'afficher dans cette feature (kicker-app seul, Q4).

L'utilisateur demande aussi des maquettes du résultat.

## Tour 4 (retour de l'utilisateur sur les maquettes)

> « Lors de la sélection des joueurs, en plus d'avoir barré le nom, j'aurais ajouté un petit tag pour signaler l'équipe
> dans laquelle ils ont été ajoutés. On peut enlever la liste des derniers matchs, ça fait trop d'informations d'un coup.
> En termes d'UX, le score n'est pas très bien rattaché à l'équipe. https://lawsofux.com/ regarde comment on peut mieux
> faire. »

✅ Panneau de joueurs : nom barré et tag « Équipe A » ou « Équipe B » sur un joueur déjà placé.

✅ Liste des derniers matchs retirée. Remplace la réponse Q17 : la vérification des doublons reste, seule.

✅ Une carte par équipe, qui contient ses joueurs et son score. Sources : lawsofux.com, « Law of Common Region » (une
bordure ou un fond commun fait percevoir un groupe) et « Law of Proximity » (ce qui est proche paraît lié).

## Tour 5 (retour de l'utilisateur sur les maquettes)

> « j'aurais mis une petite croix de antd pour retirer facilement un joueur d'un input »

✅ Une croix, celle du `allowClear` d'antd, sur chaque case remplie. Elle remplace le retrait depuis le panneau.

## Tour 6 (retour de l'utilisateur)

> « pour les derniers joueurs ayant joué, prend en compte les joueurs des 5 derniers matchs. »

✅ « Derniers à avoir joué » = tous les joueurs des 5 derniers matchs enregistrés, sans doublon (20 au plus). Remplace le
défaut « 10 joueurs au plus ».

## Tour 7 (retour de l'utilisateur sur les maquettes)

> « pour l'enregistrement, j'aurais vu un bandeau d'alert + fin et qui se cale en haut et pas en bas »

✅ Bandeau fin (une ligne sur mobile), collé en haut de l'écran, sous l'en-tête. Remplace la place choisie avec Q12. Pour
tenir sur une ligne : « Enregistré », « Rejouer », « Historique » et la croix. « Nouveau match » disparaît, car le
formulaire est déjà vidé (à valider avec le brief). La règle de Q16 dit maintenant « en haut de la page ».

## Tour 8 (retour de l'utilisateur sur les maquettes)

> « enlève l'action "rejouer" et mets juste "voir historique" »

✅ Le bandeau ne garde que « Voir l'historique » et la croix. « Rejouer avec les mêmes joueurs » (Q3) sort du périmètre :
après un enregistrement, le formulaire est vide.
