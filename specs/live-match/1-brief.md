# Brief : Match en direct

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Branche** : `feat/live-match`
- **Date** : 2026-12-23

Les points marqués _(défaut)_ n'ont pas été posés à l'utilisateur : ils sont proposés par le cadrage et validés avec ce
brief. `Qx` renvoie aux échanges de [cadrage/tours.md](cadrage/tours.md). Le contrat complet de l'API est dans
[backend-contract.md](backend-contract.md).

## Besoin

Aujourd'hui, un match s'enregistre une fois terminé, avec son seul score final : on ne garde ni qui a marqué, ni à quel
poste, ni quand. Les joueurs veulent noter chaque but pendant la partie, sur un téléphone à côté du baby-foot ou sur un PC.
Ces données serviront plus tard à des statistiques.

C'est résolu quand une partie entière se note sans gêner le jeu, que le score affiché est toujours juste, et que le match
arrive une seule fois dans l'historique, même après une coupure ou une déconnexion.

## Prérequis

- **Avant l'implémentation** : le correctif `fix/session-expiry` est dans `dev` (Q1 bis). Il a son propre cadrage et son ADR.
  Coupure réseau : session gardée, renouvellement réessayé. Session refusée : « non connecté » sur place, sans quitter la
  page.
- **Avant la mise en production** : hubscore avec `live` est en production. Une API plus ancienne risque d'enregistrer le
  match en perdant le déroulé, sans erreur, et le front ne peut pas le détecter.

## Solution retenue

**Une page à part, `/live-match`** (Q10), avec une entrée de menu « Match en direct » sous « Nouveau match » et un lien en
haut de « Nouveau match ». Même parcours sur téléphone et sur PC (Q9).

1. **Composer**, dans la page habituelle : 1 contre 1 ou 2 contre 2 (2 contre 2 au départ), puis les joueurs, avec le même
   panneau que « Nouveau match ». En 2 contre 2, les cases s'appellent « Attaquant » et « Défenseur » : choisir les joueurs
   donne aussi les postes de départ _(défaut)_. « Coup d'envoi » est toujours actif ; s'il manque un joueur, l'erreur
   s'affiche à côté de la case _(défaut)_.
2. **Jouer**, en plein écran, sans en-tête, menu, fil d'Ariane ni pied de page (Q12). Chaque joueur est une grande zone :
   un toucher ajoute son but (Q11). Par équipe, en plus petit : « But sans buteur » et « Contre son camp ». En 2 contre 2,
   un bouton à double flèche, entre les deux joueurs, échange leurs postes.
3. **Corriger** : la dernière action est écrite en clair sous le score (« But de Léa M (12’) ») ; « Annuler », en haut, la
   retire sans confirmation, autant de fois que voulu jusqu'au coup d'envoi.
4. **Finir** : au dixième but, un **bilan** (Q5) montre le score final, les buts de chaque joueur, les buts contre son camp
   et les buts sans buteur. « Enregistrer » envoie le match ; « Annuler le dernier but » ramène au jeu.
5. **Après** : retour à la composition vide, avec le bandeau de succès de « Nouveau match » et son lien « Historique ». Le
   choix 1 contre 1 ou 2 contre 2 est conservé _(défaut)_.

```
 [Quitter]    [ Annuler ] [ ... ]
            6   -   4
       But de Léa M (12’)
   Équipe A    |    Équipe B
+------------+ | +------------+
|   Léa M    | | |   Tom B    |
| attaquant  | | | attaquant  |
+----(↑↓)----+ | +----(↑↓)----+
|   Max D    | | |   Ana R    |
| défenseur  | | | défenseur  |
+------------+ | +------------+
[Sans buteur ] | [Sans buteur ]
[C. son camp ] | [C. son camp ]
```

Les libellés sont abrégés dans le croquis ; à l'écran, ils sont entiers. `[ ... ]` contient les actions rares :
« Enregistrer uniquement le score final » et « Abandonner la partie ». « Quitter » ramène à l'accueil et garde la partie _(défaut)_.

## Rôles et accès

| Rôle                         | Voit                                                                                      | Peut faire                                                     | Est refusé                                                           |
| ---------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------- |
| Anonyme                      | les entrées vers la page ; « Connexion requise », ou la partie déjà gardée sur l'appareil | se connecter ; continuer, finir ou abandonner la partie gardée | coup d'envoi ; envoi d'un match en direct, même avec un code d'accès |
| `USER`, `MODERATOR`, `ADMIN` | tout le parcours                                                                          | noter et enregistrer un match en direct, même sans y jouer     | rien de propre au direct                                             |

- La connexion est exigée au coup d'envoi (donc avant de composer) et à l'envoi. Entre les deux, l'écran de jeu reste
  ouvert et utilisable même « non connecté », y compris après un rechargement (Q1 bis).
- **Autre compte** (Q2) : si le compte connecté n'est pas celui du coup d'envoi, l'app le dit, sans nommer personne, et
  précise que le match sera enregistré au nom du compte connecté. L'avertissement est donné à la reprise et répété dans le
  bilan _(défaut)_. Tout reste permis : reprendre, envoyer, abandonner. Après un envoi sans réponse, il ne promet pas
  l'auteur : le match est peut-être déjà au nom du premier compte _(défaut)_.
- Le serveur reste le seul garant des droits.

## Scénarios

En tant qu'utilisateur connecté, je veux :

1. choisir les joueurs et leurs postes de départ, afin de donner le coup d'envoi ;
2. noter le buteur à chaque but, un but sans buteur, un but contre son camp ou un échange de postes, afin que le score et
   le déroulé soient justes ;
3. annuler la dernière action, plusieurs fois si besoin, afin de corriger un appui par erreur ;
4. voir le bilan avant de confirmer, afin de repérer une erreur tant qu'elle se corrige ;
5. retrouver ma partie après un rechargement, une fermeture ou une déconnexion, afin de ne rien perdre ;
6. renvoyer le match après une coupure, afin qu'il compte une fois et une seule ;
7. enregistrer uniquement le score final quand on a arrêté de noter, afin que le match compte quand même ;
8. qu'une partie non enregistrée me soit rappelée, afin de ne pas l'oublier ni la saisir deux fois.

En tant qu'anonyme, je veux savoir qu'il faut un compte **avant** de jouer, afin de ne pas le découvrir à la fin.

## Données et contrats

- **Enregistrer** : `POST /kicker/matches` avec le champ facultatif `live`. **Existant**, contrat confirmé, livré sur `dev`
  de hubscore, pas encore en production. Forme exacte et règles serveur : [backend-contract.md](backend-contract.md).
- **Joueurs** et **derniers matchs** : endpoints existants, inchangés.
- **Partie gardée sur l'appareil**, à chaque action, jusqu'à l'enregistrement : identifiant de la partie, joueurs et leurs
  noms, attaquants de départ, actions et temps, heure du coup d'envoi, identifiant technique du compte de départ, état de
  l'envoi. **Jamais** de jeton, d'e-mail, de rôle ni de code d'accès.
- L'identifiant de la partie est créé au coup d'envoi par le générateur aléatoire sûr du navigateur et ne change jamais.
- Score et postes se déduisent des actions : ils ne sont ni saisis ni stockés à part _(défaut)_.
- Aucun écran ne peut relire le déroulé après l'envoi.

## Règles métier et cas limites

**Partie**

- 1 contre 1 ou 2 contre 2, joueurs tous différents. Composition figée au coup d'envoi : une erreur de joueur oblige à
  abandonner et recommencer _(défaut)_. En 1 contre 1, ni poste ni échange.
- **But contre son camp** : le bouton est dans l'équipe du fautif, le but va à l'autre équipe. En 2 contre 2, on touche
  ensuite le fautif, ou on renonce. Fautif inconnu : but sans buteur pour l'équipe qui en profite.
- **Échange de postes** : permis dès avant le premier but.
- **Deux touchers rapprochés sont deux buts** (Q17) : rien n'est ignoré en silence, « Annuler » sert à corriger.
- Au dixième but, plus aucun but ni échange. Rien ne part sans confirmation. Annuler le dixième but rouvre la partie.
- On ne modifie pas une action ancienne sans annuler les suivantes _(défaut)_.
- **Temps** : depuis le coup d'envoi, écran éteint ou onglet fermé compris ; entier, jamais inférieur au précédent, même
  si l'horloge recule _(défaut)_. Pas de chronomètre affiché _(défaut)_.
- **Écran allumé** (Q16) : du coup d'envoi au dixième but, tant que l'écran de jeu est affiché, au plus jusqu'à 2 heures,
  sans réglage. Si l'appareil refuse, la partie continue, sans message.

**Limites : 50 actions ou 2 heures**

- Un avertissement permanent apparaît avant chaque limite, sans bloquer le jeu.
- Limite atteinte sans vainqueur (Q14, Q18) : buts et échanges se bloquent, avec l'explication. Restent « Annuler »,
  « Enregistrer uniquement le score final » et « Abandonner ». Après 2 heures, annuler ne permet pas de noter de nouveau.
- Un dixième but qui est aussi la 50e action est valable. Une partie finie à temps reste envoyable plus tard : c'est le
  temps des actions qui compte.

**Garder, reprendre, abandonner**

- **Une seule partie** par navigateur (Q3) : il faut l'enregistrer ou l'abandonner avant un nouveau coup d'envoi. La saisie
  classique d'un autre match reste possible et ne touche pas à la partie gardée _(défaut)_.
- Quitter, recharger ou fermer ne demande rien et ne perd rien. Rouvrir `/live-match` ramène au jeu ou au bilan.
- **Une seule entrée de menu** (décidée à l'implémentation) : « Nouveau match ». Le direct s'ouvre depuis l'onglet « En direct » de cette page
  (l'autre est « Score final ») ou depuis l'accueil ; les joueurs choisis suivent d'un onglet à l'autre ; cela remplace l'entrée « Match en direct » décrite plus haut.
- **Modale de choix** (ajoutée à l'implémentation, demande de l'utilisateur) : revenir par « Jouer en direct » (accueil) ou l'onglet
  « En direct » avec une partie gardée demande de la reprendre ou de la supprimer. « Reprendre » et recharger ne demandent rien.
- **Rappel** (Q13) sur l'accueil et sur « Nouveau match » : « Match en direct non enregistré, 6 - 4 » et « Reprendre », même
  sans connexion, sans nom de joueur ni de compte, sans croix _(défaut)_.
- **Abandonner** demande une confirmation, qui prévient, après un envoi sans réponse, que le match est peut-être déjà
  enregistré. Rien n'est envoyé.
- Deux onglets montrent la même partie : aucun n'écrase les actions de l'autre _(défaut)_.
- Partie gardée illisible ou contraire aux règles : la page s'ouvre, le dit et propose de l'abandonner _(défaut)_.
- Stockage refusé ou plein : on prévient que la partie ne survivra pas à un rechargement, sans bloquer _(défaut)_.

**Enregistrer uniquement le score final** (Q4, Q14, Q15)

- Possible à tout moment avant le premier envoi, à une limite et après un refus (`400`). Jamais après un envoi en direct
  sans réponse.
- Après confirmation (« Le détail des buts sera perdu. »), « Nouveau match » s'ouvre avec les joueurs remplis. Le score ne
  l'est que si une équipe a 10 ; sinon il reste à choisir, le dernier score noté étant rappelé _(défaut)_. Rien ne passe
  par l'adresse de la page. Un joueur qui n'existe plus est à choisir de nouveau _(défaut)_.
- « Nouveau match » garde ses règles, code d'accès sans connexion compris _(défaut)_.
- **Joueurs changés** (décidé à la vérification) : si les joueurs du match prérempli ne sont plus ceux de la partie, l'app demande
  si ce match remplace la partie. Sinon, il part comme une saisie ordinaire et la partie reste gardée.
- La partie n'est effacée qu'une fois ce match enregistré. Avant tout envoi, recharger garde le préremplissage et
  « Reprendre » ramène à la partie. Un refus certain (`400`, `401`) ne change rien à cela.
- **Envoi du score seul sans réponse** : le déroulé ne peut plus partir, même après un rechargement. Le rappel propose
  « Finir l'enregistrement » _(défaut)_ ; on peut seulement vérifier l'historique, renvoyer le score seul ou abandonner.

**Envoi**

- Un double appui n'envoie qu'une fois. Renvoi **à la main** seulement (Q7), avec le même identifiant.
- Fermer la page pendant l'envoi compte comme un envoi sans réponse _(défaut)_.
- **Match similaire** : l'avertissement de la saisie classique vaut au premier envoi, jamais au renvoi _(défaut)_.
- Le match prend la date de l'envoi, même tardif.

## États et erreurs

| Réponse à l'envoi                          | Partie gardée             | Ce que voit l'utilisateur                                                                                     |
| ------------------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `201`                                      | effacée                   | bandeau de succès                                                                                             |
| `409`                                      | effacée                   | bandeau neutre : « Ce match est déjà enregistré », lien « Historique » ; jamais de renvoi                     |
| `400` au premier envoi                     | oui                       | « Le détail de la partie est refusé. » ; score seul, annuler ou abandonner ; pas de renvoi tel quel           |
| `400` après un envoi sans réponse (Q19)    | oui                       | vérifier l'historique, puis abandonner ; pas de score seul                                                    |
| `401`                                      | oui                       | se reconnecter, revenir au bilan, puis enregistrer soi-même ; ne verrouille pas la partie                     |
| réseau, délai de 30 s, `429`, `5xx`, autre | oui, **verrouillée** (Q8) | « Pas de réponse claire du serveur. La partie est gardée sur cet appareil. » ; « Renvoyer » ou « Abandonner » |

- **Après `201` et `409`** : historique, statistiques, classements et succès sont rafraîchis.
- **Vide** : sans partie gardée, on arrive sur la composition. Sans action, 0 - 0 et « Annuler » inactif.
- **Chargement** : pendant la vérification de la connexion, attente courte, sans « Connexion requise » qui clignote. Joueurs
  en chargement, en erreur ou absents : mêmes états que « Nouveau match ».
- **Hors ligne en cours de partie** : rien ne change. Recharger sans réseau n'affiche pas la page ; la partie revient avec le
  réseau.
- Les textes de l'app sont en français. Le message de l'API n'est ni affiché ni écrit dans la console.

**Confort et accessibilité** _(défaut)_

- Équipe A à gauche, B à droite ; attaquant au-dessus du défenseur. Sur téléphone, zones des joueurs dans la moitié basse, à
  portée du pouce. Sur PC, contenu centré, de largeur limitée, agrandi.
- Zones des joueurs d'au moins 64 px de haut, autres boutons d'au moins 44 px. Un double toucher ne zoome pas.
- Tout se fait au clavier. Chaque bouton dit son action complète au lecteur d'écran ; le nouveau score est annoncé. Au
  dixième but, le focus va au titre du bilan, pas sur « Enregistrer ». Équipes et postes sont écrits, pas seulement colorés.

## Tests

- **Unitaires, obligatoires** : score, postes, fin, annulation, actions permises, temps, limites, bilan, contenu envoyé,
  préremplissage, verrou, lecture d'une partie gardée valide ou abîmée, conduite selon la réponse. L'exemple du contrat sert
  de cas de référence.
- **De composant**, API et appareil simulés : parcours complets, reprise, chaque réponse du tableau, score seul, comptes.
- Le mode mock, inutilisable (dette connue), ne sert pas de preuve.

## Critères d'acceptation

« Navigateur » = navigateur du PC, avec hubscore (`dev`) et l'identity server **locaux**, compte `user` sauf mention.
Aucun match de test en production. Aucun vrai téléphone n'est exigé (Q9).

**Jouer**

- [ ] L'exemple du contrat rejoué donne 10 - 4 et le corps d'envoi attendu : prouvé par test unitaire ; moyens : aucun.
- [ ] En 1 contre 1, aucun échange n'est proposé et les attaquants partent à `null` : prouvé par test unitaire et de
      composant ; moyens : aucun.
- [ ] Un but contre son camp compte pour l'adversaire, au nom du fautif : prouvé par test unitaire ; moyens : aucun.
- [ ] Annuler plusieurs fois rétablit score et postes, sans changer l'identifiant : prouvé par test unitaire ; moyens : aucun.
- [ ] Deux touchers rapprochés comptent deux buts : prouvé par test de composant ; moyens : aucun.
- [ ] Après le dixième but, rien ne se note ni ne part sans confirmation ; annuler rouvre la partie : prouvé par test de
      composant ; moyens : aucun.
- [ ] Le bilan donne les bons totaux : prouvé par test unitaire ; moyens : aucun.
- [ ] Les temps restent entiers et jamais décroissants, horloge reculée ou page rechargée : prouvé par test unitaire ;
      moyens : aucun.
- [ ] Avertissement avant chaque limite, puis blocage à 50 actions ou 2 heures avec « Enregistrer uniquement le score final » ; un dixième
      but en 50e action passe : prouvé par tests unitaire et de composant, horloge simulée ; moyens : aucun.
- [ ] L'écran allumé est demandé pendant le jeu, relâché au bilan, en quittant et à 2 heures, redemandé au retour sur
      l'onglet ; un refus ne gêne pas la partie : prouvé par test de composant ; moyens : aucun.
- [ ] L'écran du PC ne s'éteint pas pendant une partie : prouvé par la checklist de l'utilisateur ; moyens : veille du PC
      réglée à 1 minute. Sur téléphone : non vérifié.

**Garder**

- [ ] Recharger ou fermer redonne score, postes, dernière action et temps : prouvé par test de composant et navigateur ;
      moyens : services locaux.
- [ ] Une partie gardée abîmée n'est ni reprise ni envoyée, et la page s'ouvre : prouvé par tests unitaire et de composant ;
      moyens : aucun.
- [ ] La partie gardée ne contient ni jeton, ni e-mail, ni rôle, ni code d'accès : prouvé par test de composant ; moyens :
      aucun.
- [ ] Avec une partie gardée, aucun nouveau coup d'envoi : prouvé par test de composant ; moyens : aucun.
- [ ] Une action faite dans un onglet n'est pas écrasée par l'autre : prouvé par test de composant et navigateur ; moyens :
      services locaux.
- [ ] Le rappel apparaît sur l'accueil et « Nouveau match », et disparaît après l'enregistrement ou l'abandon : prouvé par
      test de composant et navigateur ; moyens : services locaux.

**Envoyer**

- [ ] Chaque ligne du tableau des réponses garde, verrouille ou efface la partie comme prévu, en français : prouvé par test
      de composant ; moyens : aucun.
- [ ] Après un envoi sans réponse, seuls « Renvoyer » et « Abandonner » restent, même après rechargement ; le renvoi porte le
      même identifiant, et un `409` efface la partie et rafraîchit les données : prouvé par test de composant et navigateur,
      réseau coupé après le départ de la requête ; moyens : services locaux.
- [ ] Un double appui sur « Enregistrer » ne crée qu'un match : prouvé par test de composant et navigateur ; moyens :
      services locaux.
- [ ] « Enregistrer uniquement le score final » préremplit « Nouveau match » sans rien dans l'adresse, y compris après rechargement ;
      revenir retrouve la partie, enregistrer l'efface : prouvé par test de composant et navigateur ; moyens : services
      locaux.
- [ ] Après un score seul sans réponse, le déroulé ne peut plus partir, même après rechargement : prouvé par test de
      composant et navigateur, API coupée ; moyens : services locaux.
- [ ] Un 2 contre 2 et un 1 contre 1 complets sont dans l'historique avec le bon score, et leur déroulé en base correspond
      aux actions : prouvé par navigateur et lecture SQL locale ; moyens : services locaux, 4 joueurs.

**Accès**

- [ ] Sans connexion, adresse directe comprise, le coup d'envoi est impossible et la connexion est proposée : prouvé par test
      de composant et navigateur ; moyens : aucun.
- [ ] Session perdue en cours de partie : l'écran reste ouvert, on note encore, et le match part après reconnexion : prouvé
      par test de composant et navigateur ; moyens : services locaux, correctif de session livré.
- [ ] L'avertissement d'autre compte s'affiche avec un autre compte, jamais avec le même : prouvé par test de composant et
      navigateur ; moyens : services locaux, comptes `user` et `admin`.

**Ensemble**

- [ ] À 360 × 640 px et 1280 px, thèmes clair et sombre, l'écran de jeu tient sans défiler ni couper de libellé ; une partie
      se joue au clavier seul : prouvé par navigateur ; moyens : services locaux.
- [ ] La saisie classique envoie le même corps qu'avant, avec compte ou code d'accès : prouvé par les tests existants ;
      moyens : aucun.
- [ ] `npm run lint`, `npm run build` et `npm test` passent : prouvé par ces commandes ; moyens : aucun.

## Hors périmètre

- La règle de session de toute l'app (`fix/session-expiry`, livré avant).
- « Revanche » (Q6), plusieurs parties gardées (Q3), renvoi automatique (Q7).
- Relire le déroulé après l'envoi, statistiques sur les buteurs, correction d'un match enregistré.
- Match en direct avec un code d'accès, suivi à distance, reprise sur un autre appareil.
- Ouvrir ou recharger l'app sans réseau.
- Règle de bar, changement de joueur en cours de partie, chronomètre, sons, vibrations, raccourcis clavier dédiés.
- Test sur un vrai téléphone ; réparation du mode mock ; migration de « Nouveau match » vers `src/pages/`.

## Décisions

- **Session corrigée partout, avant et à part** (Q1 bis) : le défaut touche déjà toute l'app et se vérifie mieux seul.
  L'ADR part avec ce correctif ; cette feature n'en a pas.
- **Reprise par un autre compte, avec avertissement** (Q2) : tout connecté peut déjà enregistrer le match des autres.
- **Une seule partie** (Q3) : un téléphone suit un baby-foot, et un match en attente reste visible.
- **Score seul par « Nouveau match » prérempli** (Q4, Q14) : un seul mécanisme pour l'arrêt volontaire, les limites et le
  refus ; la partie n'est effacée qu'une fois le match enregistré (Q15).
- **Bilan avant l'envoi** (Q5) : dernière occasion de corriger.
- **Libellé « Enregistrer uniquement le score final »** (ajouté à la planification) : remplace « score seul » dans l'interface. La
  confirmation ajoute « Vous pourrez vérifier le score avant de l’enregistrer. »
- **Rappel en bandeau défilant en haut de page** (ajouté à la planification) : comme le bandeau d'un match enregistré, avec
  « Reprendre » fixe à droite. Le texte défile sur mobile et reste fixe sur PC ou si les animations sont réduites.
- **Échange de postes par une icône** (ajouté à la planification) : un bouton arrondi, plus large que haut, à double flèche, entre les deux joueurs de
  l'équipe, remplace le bouton « Échanger les postes » du croquis. Ce texte reste son nom accessible.
- **« Annuler » dans la barre du haut** (ajouté à la planification) : la dernière action s'écrit sous le score, avec la minute
  entamée, comme au foot (« But de Léa M (12’) »), sans répéter le score. Pas de chronomètre pour autant.
- **Bilan comme un résultat de foot** (ajouté à la planification) : une ligne par buteur avec son nombre de buts, « (csc) »
  pour un but contre son camp, du côté de l'équipe qui en profite. Un joueur sans but n'apparaît pas.
- **Renvoi à la main et partie verrouillée** (Q7, Q8) : ce qui est enregistré est toujours ce qui est affiché.
- **Vues PC et mobile, prouvées sur PC** (Q9) : « d'une main » reste une règle de conception.
- **Page à part, plein écran, un toucher par but** (Q10 à Q12) ; **rappel sur deux pages** (Q13).
- **Écran allumé sans réglage** (Q16) ; **aucun toucher ignoré** (Q17) ; **tout bloqué à 50 actions** (Q18).
- **Pas de score seul au moindre doute sur un premier envoi** (Q19) : un doublon fausse l'ELO.
- **Textes d'erreur français selon la cause** : **écart accepté** à la convention, qui affiche le message de l'API. Le
  contrat le demande (message en anglais), comme pour « Nouveau match » (`specs/match-entry-ux/1-brief.md`).
- **Aucune page n'importe l'autre** : ce que les deux saisies ont en commun devient partagé, sans changer « Nouveau match ».

## Glossaire

- Ajoutés, avec les définitions de hubscore : **match en direct**, **buteur**, **but contre son camp**, **poste**, **échange
  de postes**.
- Dans l'interface, on dit **partie** avant l'enregistrement et **match** après _(défaut)_.
