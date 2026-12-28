# Tours de questions : Match en direct

## Demande

Match en direct : saisir un match but par but au téléphone. Contrat du backend et contraintes :
`C:\Users\lgouc\orca\live-match-backend-contract.md` (copié dans [backend-contract.md](../backend-contract.md)).

## Personas

- **Métier** : besoin, scénarios, rôles, règles métier, hors périmètre, vocabulaire. Branche du profil : Rôles.
- **Tech** : existant réutilisable, données et contrats, conventions, décision structurante. Branche du profil :
  Contrats externes.
- **QA** : états et erreurs, cas limites, tests, critères d'acceptation.
- **Sécurité** : droits refusés, données sensibles, exposition, entrées non fiables.
- **UX** : écrans, parcours, accessibilité. Branches du profil : Écran et parcours ; États de l'interface.

## Tour 1

> **[Tech, Sécurité, QA] - Q1 · Session perdue pendant la partie** [convention] [ADR]
> Aujourd'hui, l'app se déconnecte toute seule et quitte la page dès que la session ne peut plus être renouvelée, même
> sans appel à l'API. La session se renouvelle environ toutes les 10 minutes (réglage par défaut, valeur de production
> non vérifiée). D'après le code, une coupure réseau au mauvais moment suffit donc à éjecter quelqu'un en pleine partie.
> La partie serait gardée sur le téléphone dans tous les cas. Que doit faire l'app ?
>
> - **a. Laisser finir la partie** : tant qu'un match en direct est en cours, l'app ne quitte jamais la page
>   d'elle-même. On continue à noter les buts, et la reconnexion n'est demandée qu'au moment d'envoyer. C'est une
>   exception à la règle de session actuelle, limitée au match en direct et à documenter.
> - **b. Garder la déconnexion actuelle** : rien ne change dans la gestion de session. Le téléphone part vers la page de
>   déconnexion en pleine partie, ou affiche une erreur du navigateur s'il est hors ligne. Il faut revenir dans l'app, se
>   reconnecter et reprendre la partie, et les buts marqués entre-temps sont à rattraper.
> - **c. Supprimer la déconnexion forcée dans toute l'app** : une session perdue rend simplement « non connecté », sans
>   quitter la page. Cela règle aussi une partie d'une dette déjà notée, mais change le comportement de tous les écrans
>   et élargit la feature et ses vérifications.
>
> 👉 **Reco : a**, car une coupure réseau ne doit pas interrompre une partie, et le reste de l'app garde son
> comportement actuel.

💬 L'utilisateur demande si la déconnexion actuelle est normale, et s'il faudrait la gérer de la même façon partout.
ADR accepté si la règle de session change.

> **[PO] - Q1 bis · La même règle de session partout** [convention] [ADR]
> La déconnexion est voulue (ADR 0002), mais le code traite pareil une session refusée par le serveur et une simple
> coupure réseau. Où corrige-t-on ?
>
> - **a. Partout, dans un correctif séparé livré avant** : l'app ne quitte plus la page d'elle-même. Coupure réseau : la
>   session est gardée et le renouvellement réessayé. Session refusée : « non connecté » sur place, avec « Se
>   connecter ». Le match en direct s'appuie dessus et garde seulement l'écran de partie ouvert sans session.
> - **b. Partout, dans cette feature** : même résultat, une seule PR, plus grosse et plus longue à vérifier.
> - **c. Seulement pendant un match en direct** : plus petit, mais deux règles de session coexistent.
>
> 👉 **Reco : a**, car le défaut touche déjà toute l'app et se vérifie mieux seul.

> **[Sécurité, Métier] - Q2 · Partie commencée par un autre compte**
> Léa commence une partie sur un téléphone, puis Tom s'y connecte avec son compte. La partie de Léa est encore là. Le
> match sera enregistré au nom du compte connecté à l'envoi, et l'app n'affiche jamais cet auteur : une erreur ne se
> verrait pas. Que peut faire Tom ?
>
> - **a. Tout, après un avertissement** : l'app dit que la partie a été commencée avec un autre compte, sans le nommer,
>   et que le match sera enregistré au nom de Tom. Il peut la reprendre, l'envoyer ou l'abandonner, avec confirmation.
>   L'identifiant technique du compte de départ est gardé avec la partie.
> - **b. Tout, sans avertissement** : c'est le plus simple et rien de plus n'est gardé, mais Tom peut devenir l'auteur
>   du match, ou effacer la partie de Léa, sans le savoir.
> - **c. Rien, la partie est réservée à Léa** : l'auteur est toujours celui qui a commencé. Mais si Léa ne se reconnecte
>   pas sur ce téléphone, le match n'est jamais envoyé, et il faut prévoir ce que Tom peut faire s'il veut commencer sa
>   propre partie.
>
> 👉 **Reco : a**, car tout connecté peut déjà enregistrer le match des autres : il suffit que le changement d'auteur
> soit voulu.

> **[Métier] - Q3 · Nombre de parties gardées**
> Une partie non terminée ou non envoyée reste sur le téléphone. Peut-on en commencer une autre ?
>
> - **a. Une seule partie à la fois** : il faut reprendre, envoyer ou abandonner la première avant un nouveau coup
>   d'envoi. C'est simple et rien ne s'oublie. En revanche, sans réseau, on ne peut pas enchaîner un deuxième match en
>   direct.
> - **b. Une partie en jeu, plus une file de parties terminées à envoyer** : on enchaîne même sans réseau. Il faut une
>   liste d'envois en attente, et des matchs peuvent y rester oubliés. Ils prennent la date de leur envoi, ce qui peut
>   changer l'ordre des ELO.
> - **c. Plusieurs parties en jeu** : utile seulement si un même téléphone suit plusieurs baby-foots.
>
> 👉 **Reco : a**, car un téléphone suit un baby-foot, et un match en attente doit rester visible jusqu'à son envoi.

> **[Métier] - Q4 · Passer au score final en cours de partie**
> Au-delà de 50 événements ou de 2 heures, la partie s'enregistre par la saisie classique, sans déroulé. On peut aussi
> vouloir quitter le direct plus tôt : plus personne ne note, ou des buts ont été oubliés. Quand le permettre ?
>
> - **a. À tout moment avant le premier envoi** : « Finir avec le score seul » ouvre la saisie classique avec les
>   joueurs déjà remplis. Le match compte quand même, mais son déroulé est perdu, après confirmation.
> - **b. Seulement quand une limite est atteinte ou que l'envoi est refusé** : on garde plus de déroulés complets.
>   Sinon, il faut rattraper le score avec des buts sans buteur, ou abandonner et tout ressaisir.
>
> Dans les deux cas, la saisie classique n'est pas proposée après un envoi au résultat inconnu : le match pourrait
> compter deux fois.
>
> 👉 **Reco : a**, car une partie jouée doit pouvoir compter même si on a arrêté de la noter.

> **[Métier] - Q5 · Bilan de fin de partie**
> Une fois le match envoyé, le déroulé n'est relisible nulle part. Que montre-t-on au dixième but ?
>
> - **a. Un bilan avant de confirmer** : score final, buts de chaque joueur, buts contre son camp et buts sans buteur. On
>   repère une erreur tant qu'on peut encore annuler, et les joueurs voient qui a marqué. Il disparaît après
>   l'enregistrement.
> - **b. Le score final seul** : l'écran est plus court et l'envoi plus rapide, mais une erreur de buteur passe
>   inaperçue et ne se corrige plus ensuite.
> - **c. Le même bilan, qui reste affiché après l'enregistrement** : on peut le montrer aux autres joueurs, jusqu'à ce
>   qu'on quitte l'écran. C'est un état de plus à prévoir.
>
> 👉 **Reco : a**, car c'est la dernière occasion de vérifier le déroulé, et le seul bénéfice immédiat d'avoir noté les
> buteurs.

> **[Métier] - Q6 · Revanche**
> Après un match, les mêmes joueurs en refont souvent un. Tu as retiré « Rejouer avec les mêmes joueurs » de la saisie
> classique (tour 8). En direct, il faut choisir les joueurs et aussi leurs postes avant chaque coup d'envoi. Veux-tu un
> raccourci ici ?
>
> - **a. Non, comme la saisie classique** : les deux parcours restent cohérents et la feature plus petite. On choisit de
>   nouveau jusqu'à 4 joueurs et leurs postes à chaque partie.
> - **b. Oui, « Revanche » après l'enregistrement** : mêmes équipes et mêmes postes de départ, modifiables avant le coup
>   d'envoi. On enchaîne vite, mais c'est une action de plus à cadrer et à tester, absente de la saisie classique.
>
> 👉 **Reco : a**, car tu as déjà tranché ainsi pour la saisie classique, et le raccourci peut s'ajouter plus tard sans
> rien défaire.

> **[QA] - Q7 · Renvoi après une coupure**
> Quand l'envoi n'a pas abouti (réseau, serveur en panne), qui le relance ? L'identifiant de la partie évite tout
> doublon dans les deux cas.
>
> - **a. À la main** : la partie reste gardée, avec un bouton « Renvoyer » et un rappel à la prochaine ouverture. Rien
>   ne part sans un geste, comme pour la saisie classique, mais un match oublié n'est pas enregistré.
> - **b. Automatique tant que l'app est ouverte** : le match part dès le retour du réseau, avec un bouton en secours.
>   Moins d'oublis, mais il peut partir sous un autre compte connecté entre-temps, et il y a plus de cas à tester.
>
> 👉 **Reco : a**, car le comportement est prévisible, simple à prouver, et cohérent avec la saisie classique.

> **[QA] - Q8 · Correction après un envoi non confirmé**
> Sans réponse du serveur, le match est peut-être déjà enregistré. Une correction faite ensuite serait ignorée : le
> serveur répondrait seulement « déjà enregistré ». Peut-on encore annuler une action ?
>
> - **a. Partie verrouillée** : on peut seulement renvoyer ou abandonner. Ce qui est enregistré est toujours ce qui est
>   affiché, mais une erreur vue trop tard ne se corrige plus (seul un admin peut supprimer le match).
> - **b. Annulation permise, avec un avertissement** : on peut corriger si le premier envoi avait échoué. Sinon, l'ancien
>   score reste enregistré sans qu'on puisse le savoir depuis la réponse.
>
> 👉 **Reco : a**, car la confirmation au dixième but est déjà le moment de vérifier, et b peut laisser un score faux
> sans le dire.

> **[QA] - Q9 · Preuve sur un vrai téléphone**
> La saisie d'une main au bord du baby-foot ne se prouve que sur un vrai téléphone. Or la connexion locale n'accepte que
> `http://localhost:5173/`, donc pas l'adresse IP du PC, et un match de test en production modifierait l'ELO. Avec quoi
> peux-tu tester ?
>
> - **a. Un Android branché en USB** : le téléphone ouvre `localhost` par redirection de ports (5173, 8080, 8081), et le
>   parcours est testé jusqu'à l'envoi sur les services locaux. Safari iOS reste non vérifié.
> - **b. Un vrai match en production, après la mise en ligne** : n'importe quel téléphone, iPhone compris, avec une
>   partie réellement jouée. Les défauts d'ergonomie ne se voient qu'une fois la feature livrée.
> - **c. Navigateur du PC en taille mobile seulement** : aucun matériel, mais le critère « d'une main » est noté « non
>   vérifié », comme pour la saisie classique.
>
> 👉 **Reco : a**, car c'est la seule option qui prouve le parcours complet avant la livraison ; si tu n'as qu'un iPhone,
> prends b.

> **[UX] - Q10 · Entrée du parcours**
> Où commence un match en direct ?
>
> - **a. Une page à part, `/live-match`** : entrée « Match en direct » dans le menu, plus un lien en haut de « Nouveau
>   match ». Recharger la page ramène à la partie, et « Nouveau match » reste aussi rapide qu'aujourd'hui. La composition
>   des équipes devient commune aux deux pages.
> - **b. Un choix dans « Nouveau match »** (« Score final » ou « En direct ») : une seule entrée, rien de plus au menu.
>   Mais la page mélange un écran public avec code d'accès et un écran réservé aux connectés, et une partie en cours y
>   gêne la saisie classique.
> - **c. Un bouton « Jouer en direct » dans « Nouveau match », sans entrée de menu** : on choisit les joueurs, puis on
>   part sur `/live-match`. Pas de composition en double, mais la fonction se découvre moins bien, et il faut y ajouter
>   les postes, inutiles à la saisie classique.
>
> 👉 **Reco : a**, car les deux saisies n'ont ni le même moment, ni les mêmes droits, ni la même durée.

> **[UX] - Q11 · Geste pour noter un but**
> Que touche-t-on quand un but est marqué ?
>
> - **a. Le joueur, en un seul toucher** : chaque joueur est une grande zone, le toucher ajoute son but. Chaque équipe a
>   deux boutons plus petits : « But sans buteur » (un toucher) et « Contre son camp » (dans l'équipe du fautif ; en
>   2 contre 2, on touche ensuite le fautif). Une erreur se corrige avec « Annuler ».
> - **b. L'équipe, puis l'auteur** : deux très grandes zones, puis un panneau « Qui ? » avec les joueurs, « Je ne sais
>   pas » et « Contre son camp ». Moins d'erreurs de cible, mais deux touchers par but, soit jusqu'à 38 par partie.
> - **c. L'équipe, avec l'auteur facultatif** : le but compte dès le premier toucher, puis on précise l'auteur si on
>   veut. Le score est toujours juste, mais beaucoup de buts risquent de rester sans buteur.
>
> 👉 **Reco : a**, le cas courant se note en un geste et « Annuler » rattrape les erreurs.

> **[UX] - Q12 · Écran de jeu**
> Pendant la partie, garde-t-on l'en-tête, le menu et le pied de page ?
>
> - **a. Non, la partie occupe tout l'écran** : seuls restent le score, les joueurs, « Annuler » et un bouton pour
>   quitter, qui garde la partie. Zones plus grandes et pas de sortie par erreur. La composition garde la page
>   habituelle.
> - **b. Oui, la page habituelle** : navigation toujours accessible et rien à changer à la mise en page générale, mais
>   des zones plus petites et un risque de défilement sur un petit téléphone.
>
> 👉 **Reco : a**, le téléphone est touché vite et presque sans regarder : chaque centimètre compte.

> **[UX] - Q13 · Signaler une partie en attente**
> Une partie non enregistrée est gardée sur le téléphone. Où la rappelle-t-on, en dehors de sa propre page ? Une
> déconnexion forcée ramène aujourd'hui à l'accueil, pas à la partie.
>
> - **a. Sur l'accueil et sur « Nouveau match »** : un bandeau « Match en direct non enregistré, 6 - 4 » avec
>   « Reprendre ». On la retrouve après une déconnexion, et on évite de saisir le même match une seconde fois.
> - **b. Sur toutes les pages** : impossible à oublier, mais le bandeau gêne la consultation du classement ou de
>   l'historique.
> - **c. Nulle part** : on la retrouve en rouvrant « Match en direct ». Plus simple, mais elle peut être oubliée, ou le
>   match compté deux fois.
>
> 👉 **Reco : a**, ce sont les deux endroits où l'oubli coûte quelque chose.

> **[UX, QA] - Q14 · Quand le déroulé ne peut pas être enregistré**
> Le serveur refuse la partie (`400`), ou elle dépasse 50 actions ou 2 heures. Comment sauver le score ?
>
> - **a. « Enregistrer le score seul », sur le même écran** : on explique que le détail des buts sera perdu, puis un
>   toucher envoie les mêmes joueurs et le score. Au-delà des limites, on continue à compter jusqu'à 10. Jamais proposé
>   si un envoi est resté sans réponse, pour éviter un doublon.
> - **b. Ouvrir « Nouveau match » prérempli** : on peut corriger avant d'envoyer, et la vérification des doublons
>   s'applique. Un écran de plus, et les deux pages deviennent liées.
> - **c. Un message seulement** : on ressaisit le match soi-même dans « Nouveau match ». Rien à construire, mais une
>   partie finie est à retaper.
>
> 👉 **Reco UX : a**, les joueurs et le score sont déjà connus, les ressaisir n'apporte que des erreurs.
> 👉 **Reco QA : b**, car le résultat du match est sauvé sans ressaisie ni risque de doublon.

### Réponses au tour 1

- ✅ **Q1 bis : a.** La règle de session change dans toute l'app, dans un correctif séparé (`fix/session-expiry`, son
  propre cadrage et l'ADR), livré **avant l'implémentation** du match en direct. Coupure réseau : session gardée,
  renouvellement réessayé. Session refusée : « non connecté » sur place, sans quitter la page. Restent dans cette
  feature : partie gardée sur le téléphone, écran de jeu ouvert même « non connecté », connexion demandée à l'envoi.
- ✅ **Q2 : a.** Tout, après un avertissement.
- ✅ **Q3 : a.** Une seule partie à la fois.
- ✅ **Q4 : a.** « Finir avec le score seul » à tout moment avant le premier envoi.
- ✅ **Q5 : a.** Un bilan avant de confirmer.
- ✅ **Q6 : a.** Pas de « Revanche ».
- ✅ **Q7 : a.** Renvoi à la main.
- ✅ **Q8 : a.** Partie verrouillée après un envoi non confirmé.
- ✅ **Q9 : c, avec une précision.** « Il faut gérer la vue PC et portable, donc on peut tester avec un ordi en taille
  mobile, c'est suffisant. » L'écran doit donc fonctionner sur PC **et** sur téléphone. La preuve se fait dans le
  navigateur du PC, en taille mobile et en taille normale ; aucun test sur un vrai téléphone n'est exigé. « D'une main »
  (tenir le téléphone et noter au pouce) reste une règle de conception, pas un critère à prouver sur un appareil.
- ✅ **Q10 : a.** Une page à part, `/live-match`, avec entrée de menu et lien dans « Nouveau match ».
- ✅ **Q11 : a.** Le joueur, en un seul toucher.
- ✅ **Q12 : a.** La partie occupe tout l'écran.
- ✅ **Q13 : a.** Rappel sur l'accueil et sur « Nouveau match ».
- ✅ **Q14 : b.** Ouvrir « Nouveau match » prérempli ; même mécanisme que Q4.

Glossaire : « match en direct », « buteur », « but contre son camp », « poste » et « échange de postes » sont repris de
hubscore dans `docs/glossary.md`, comme le contrat le demande.

## Tour 2

Métier, QA et Sécurité : aucune question.

> **[Tech] - Q15 · Partie en direct pendant le passage au score seul**
> « Finir avec le score seul » ouvre « Nouveau match » prérempli (Q4, Q14). La partie en direct est encore gardée sur
> l'appareil à ce moment-là. La saisie classique n'a aucune protection contre le double envoi : si les deux partent, le
> match compte deux fois. Quand la partie en direct disparaît-elle ?
>
> - **a. Quand le match est enregistré** : tant que rien n'est parti, on peut recharger la page ou revenir à la partie
>   avec « Reprendre ». Dès qu'un envoi du score seul reste sans réponse, le déroulé ne peut plus être envoyé : on peut
>   seulement vérifier l'historique, renvoyer le score seul ou abandonner. C'est un état de plus à garder et à tester.
> - **b. Dès la confirmation** : la partie est effacée quand « Nouveau match » s'ouvre. C'est simple et aucun double
>   envoi n'est possible entre les deux saisies. Mais il n'y a pas de retour possible, et recharger ou quitter la page
>   avant d'enregistrer fait perdre les joueurs et le score.
>
> 👉 **Reco : a**, car un toucher par erreur ou un rechargement ne doit pas faire perdre une partie jouée.

> **[UX] - Q16 · Écran qui reste allumé**
> Entre deux buts, on ne touche pas l'écran : le téléphone peut se mettre en veille et se verrouiller. L'app peut
> demander à l'appareil de rester allumé. Le veut-on ?
>
> - **a. Oui, toujours pendant la partie** : du coup d'envoi au dixième but, tant que l'écran de jeu est affiché, sur
>   téléphone comme sur PC. La veille normale revient au bilan ou dès qu'on quitte. Rien à régler, mais la batterie se
>   vide plus vite, et une partie oubliée à l'écran le garde allumé, au plus jusqu'à la limite de 2 heures. Si
>   l'appareil refuse, la partie continue normalement.
> - **b. Oui, avec un interrupteur sur l'écran de jeu** : allumé au départ, chacun peut le couper pour économiser sa
>   batterie. C'est un bouton de plus sur un écran où la place compte, et un réglage à retenir ou non.
> - **c. Non** : rien à construire et batterie préservée, mais il peut falloir déverrouiller le téléphone avant de noter
>   un but. Rien n'est perdu, la partie est gardée.
>
> 👉 **Reco : a**, car déverrouiller le téléphone à chaque but annulerait l'intérêt de noter en un seul toucher.

### Réponses au tour 2

- ✅ **Q15 : a.** La partie en direct n'est effacée qu'une fois le match enregistré.
- ✅ **Q16 : a.** L'écran reste allumé pendant toute la partie.

Au tour suivant, les cinq personas ont répondu : aucune question.

## Tour 3

Trois contradictions entre personas, relevées par le PO à la fusion.

> **[UX, QA] - Q17 · Deux touchers très rapprochés**
> Deux touchers en une fraction de seconde sur le même joueur : un but ou deux ?
>
> - **a. Un seul but** (UX) : le second toucher est ignoré, car deux vrais buts sont toujours séparés par un
>   engagement. Un rebond du doigt ne fausse pas le score.
> - **b. Deux buts** (QA) : rien n'est ignoré en silence. L'erreur se voit au score et se corrige avec « Annuler ».
>
> 👉 **Reco : a**, car on regarde à peine l'écran : une erreur évitée vaut mieux qu'une erreur à remarquer.

> **[UX, QA] - Q18 · Limite de 50 actions**
> Un match a au plus 19 buts : 31 échanges de postes laissent donc toujours la place de finir. Que bloque-t-on ?
>
> - **a. Le 32e échange seulement** (QA) : les buts restent toujours possibles, et la limite ne peut plus empêcher
>   d'enregistrer le déroulé. Au-delà, un échange réel n'est plus noté : les postes des buts suivants peuvent être faux.
> - **b. Tout, à la 50e action** (UX, Métier) : les échanges sont libres, mais une partie qui atteint 50 actions perd son
>   déroulé et finit par « Nouveau match » prérempli.
>
> 👉 **Reco : a**, car on garde le déroulé ; 32 échanges dans une partie est très improbable.

> **[Métier, QA] - Q19 · Refus après un envoi sans réponse**
> Un premier envoi reste sans réponse, puis « Renvoyer » reçoit un refus (`400`). Propose-t-on le score seul ?
>
> - **a. Non** (Métier) : on renvoie vers l'historique, puis on abandonne la partie. Si le match n'y est pas, on le
>   ressaisit soi-même dans « Nouveau match ».
> - **b. Oui** (QA) : le contenu n'a pas changé, donc le premier envoi a dû être refusé aussi. C'est presque toujours
>   vrai, sauf par exemple si un joueur a été supprimé entre les deux : le match compterait alors deux fois.
>
> 👉 **Reco : a**, car le cas est rarissime et un doublon fausse l'ELO.

### Réponses au tour 3

- ✅ **Q17 : b.** Deux touchers rapprochés sont deux buts ; « Annuler » sert à corriger.
- ✅ **Q18 : b.** À la 50e action sans vainqueur, tout se bloque ; on finit par « Nouveau match » prérempli.
- ✅ **Q19 : a.** Pas de score seul proposé ; on vérifie l'historique, puis on abandonne.
