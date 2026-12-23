# Persona QA : Match en direct

## Ce que je retiens

À jour du tour 2 : tout ce qui touche mon angle est tranché. Le numéro de la question est donné entre parenthèses. Ce
qui vient de moi, sans réponse explicite, est marqué _proposé_.

**Prérequis** : le correctif de session `fix/session-expiry` est livré avant l'implémentation (Q1 bis). L'app ne quitte
plus la page d'elle-même ; une coupure réseau garde la session, un refus rend « non connecté » sur place.

### Règles métier et cas limites

- **Score** : toujours déduit des actions, jamais saisi. Un but ou un but contre son camp vaut 1 pour l'équipe qui en
  profite ; un échange ne vaut rien.
- **Fin** : au dixième but d'une équipe, plus aucun but ni échange n'est possible. Le match ne part qu'après
  confirmation, depuis un bilan : score final, buts par joueur, buts contre son camp et buts sans buteur (Q5). Annuler le
  dixième but avant de confirmer rouvre la partie.
- **Annulation** : retire la dernière action, quelle qu'elle soit, jusqu'au coup d'envoi. Sans action, elle est
  indisponible. Annuler un échange rétablit les postes. L'identifiant de la partie ne change jamais.
- **But contre son camp** : le fautif est obligatoire et le but va à l'autre équipe. Fautif inconnu : but sans buteur pour
  l'équipe qui en profite.
- **1 contre 1** : ni poste, ni échange, ni attaquant de départ. **2 contre 2** : 4 joueurs différents et un attaquant de
  départ par équipe avant le coup d'envoi ; l'échange est permis dès avant le premier but.
- **Temps** : compté depuis le coup d'envoi, y compris quand l'écran est éteint ou l'onglet fermé _(proposé)_. Entier,
  jamais négatif ni inférieur à celui de l'action précédente, même après un rechargement ou si l'horloge du téléphone
  recule.
- **50 événements** : un match a au plus 19 buts, donc 31 échanges laissent toujours la place de finir. On prévient à
  l'approche et le 32e échange est refusé avec une explication : la limite de 50 ne peut pas bloquer un match
  _(proposé)_.
- **2 heures** : on prévient à l'approche. Passé ce délai, plus aucune action ne se note : la partie se termine par « Nouveau
  match » prérempli (Q14). C'est l'heure des actions qui compte, pas celle de l'envoi : un match fini à temps peut partir
  bien plus tard.
- **Une seule partie gardée** (Q3) : pas de nouveau coup d'envoi avant d'avoir envoyé, terminé au score seul ou abandonné
  la première. Abandonner demande une confirmation ; après un envoi non confirmé, celle-ci prévient que le match est
  peut-être déjà enregistré _(proposé)_.
- **Autre compte** (Q2) : si la partie a été commencée avec un autre compte, on le dit sans le nommer, et on précise que le
  match sera au nom du compte connecté. Tout reste permis.
- **« Finir avec le score seul »** (Q4, Q14) : à tout moment avant le premier envoi, après confirmation, ouvre « Nouveau
  match » avec format et joueurs remplis. Même chemin après un `400` ou 2 heures.
  - Le score n'est prérempli que si une équipe a 10 ; avant, il serait refusé _(proposé)_.
  - La partie n'est effacée qu'une fois ce match enregistré (Q15). Tant que rien n'est parti, on peut recharger la page ou
    revenir à la partie avec « Reprendre ».
  - Si cet envoi reste sans réponse, le déroulé ne peut plus partir, sinon le match compterait deux fois : on peut
    seulement vérifier l'historique, renvoyer le score seul ou abandonner (Q15). Cet état survit au rechargement, y
    compris si la page est fermée pendant l'envoi _(proposé)_.
  - Si cet envoi est clairement refusé (`400`, `401`), rien n'est enregistré : la partie reste gardée et reprenable, sauf
    si un envoi précédent du score seul est resté sans réponse _(proposé)_.
  - Un match saisi dans « Nouveau match » ouvert normalement ne touche pas à la partie gardée _(proposé)_.
- **Écran allumé** (Q16) : du coup d'envoi au dixième but, tant que l'écran de jeu est affiché, sur téléphone et sur PC.
  - La veille normale revient au bilan, en quittant l'écran ou à la limite de 2 heures. Annuler le dixième but rallume
    la demande _(proposé)_.
  - Le navigateur la lève quand l'onglet est masqué : elle est refaite au retour sur la partie _(proposé)_.
  - Appareil incompatible ou refus : la partie continue, sans message d'erreur _(sans message : proposé)_.
- **Double appui** : deux appuis sur « Confirmer » n'envoient qu'une fois. Deux buts rapprochés sont deux buts : aucun
  filtre silencieux, l'annulation sert à corriger _(proposé)_.
- **Deux onglets** : la même partie ouverte deux fois ne doit ni perdre ni écraser une action sans le dire _(proposé)_.
- **Partie gardée illisible** (données abîmées ou d'une ancienne version) : la page s'ouvre quand même, le dit et permet
  de l'abandonner ; jamais d'écran blanc _(proposé)_.
- **Stockage du téléphone refusé ou plein** : on prévient que la partie ne survivra pas à un rechargement, sans bloquer la
  saisie _(proposé)_.
- **Match similaire récent** : l'avertissement de la saisie classique vaut aussi au premier envoi d'un direct. Il ne
  s'applique jamais à un renvoi, qui se comparerait à lui-même _(proposé)_.

### États et erreurs

- **Chargement et échec de la liste des joueurs** : comme la saisie classique. Une partie commencée reste jouable et
  affiche les noms même si la liste ne charge pas _(proposé)_.
- **Vide** : sans partie gardée, on arrive sur le choix des joueurs. Aucune action : 0 - 0, annulation indisponible.
- **Hors ligne pendant la partie** : tout se note normalement, seul l'envoi demande le réseau.
- **Rechargement hors ligne** : la page elle-même ne peut pas se charger. La partie reste gardée et se retrouve au retour
  du réseau. Si le profil ne se charge pas, l'app croit le visiteur anonyme : la partie gardée doit rester visible
  _(proposé)_.
- **Non connecté pendant la partie** : on continue à noter ; la connexion n'est demandée qu'à l'envoi, puis on revient à
  la partie (Q1 bis).
- **Envoi en cours** : visible, actions et annulation verrouillées.
- **Envoi non confirmé** : partie verrouillée, on peut seulement renvoyer ou abandonner (Q8). Le renvoi se fait à la main,
  jamais tout seul (Q7). Le verrou survit au rechargement, y compris si la page est fermée pendant l'envoi _(proposé)_.
- **Partie en attente** : rappelée sur l'accueil et sur « Nouveau match », avec son score et « Reprendre » (Q13).

| Réponse à l'envoi         | Partie gardée | Renvoi                       | Ce que voit l'utilisateur                            |
| ------------------------- | ------------- | ---------------------------- | ---------------------------------------------------- |
| `201`                     | effacée       | non                          | match enregistré                                     |
| `409`                     | effacée       | jamais                       | « déjà enregistré », pas en rouge                    |
| `400`                     | oui           | pas tel quel                 | match refusé ; « Nouveau match » prérempli           |
| `401`                     | oui           | après reconnexion            | se reconnecter ; la partie est gardée                |
| `429`                     | oui           | même identifiant, plus tard  | patienter                                            |
| `5xx`, autre code, réseau | oui           | même identifiant             | envoi non confirmé, sans risque de doublon à renvoyer |

- Résultat inconnu (`429`, `5xx`, autre code, réseau) : partie verrouillée, et la saisie classique n'est **jamais** proposée
  pour ce match. Un `401` ne change rien au verrou, posé ou non.
- Un `400` reçu au renvoi lève le verrou : le contenu n'ayant pas changé, le premier envoi n'a pas pu être enregistré
  _(proposé)_.
- `201` et `409` rafraîchissent historique, statistiques, classements et succès des joueurs.
- Le message anglais de l'API n'est jamais affiché.

### Tests

- **Unitaires, obligatoires** : score, postes courants, fin de match, annulation, événements permis ou non, temps, limites
  (50 événements, 2 heures), verrou, bilan, préremplissage, corps de l'envoi, lecture d'une partie gardée valide ou abîmée, conduite selon la réponse.
- **Cas de référence** : l'exemple du contrat, rejoué action par action, donne 10 - 4 et exactement les mêmes événements.
- **De composant**, API simulée : parcours 2 contre 2 et 1 contre 1, dixième but, reprise après remontage de la page,
  chaque réponse du tableau, double appui, invalidations après `409`, passage au score seul, écran allumé.
- **Mode mock** : inutilisable aujourd'hui (dette connue). Il ne sert pas de preuve et n'est pas réparé ici _(proposé)_.
- L'écran se vérifie dans le navigateur du PC, en taille mobile et en taille normale ; aucun vrai téléphone n'est exigé.
  « D'une main » est une règle de conception, pas un critère à prouver (Q9).

### Critères d'acceptation

« Services locaux » = API hubscore à jour avec `dev` et identity server locaux. Aucun match de test en production : il y
modifierait l'ELO.

- [ ] L'exemple du contrat rejoué donne 10 - 4 et le corps d'envoi attendu : prouvé par test unitaire ; moyens : aucun.
- [ ] En 1 contre 1, aucun échange n'est proposé et les attaquants de départ partent à `null` : prouvé par test unitaire et
      de composant ; moyens : aucun.
- [ ] Un but contre son camp compte pour l'équipe adverse du fautif, au nom du fautif : prouvé par test unitaire ;
      moyens : aucun.
- [ ] Après le dixième but, but et échange sont impossibles, rien ne part sans confirmation, et annuler rouvre la partie :
      prouvé par test de composant ; moyens : aucun.
- [ ] Annuler plusieurs fois ramène score et postes à l'état précédent, sans changer l'identifiant : prouvé par test
      unitaire ; moyens : aucun.
- [ ] Les temps restent entiers et jamais décroissants si l'horloge recule ou après un rechargement : prouvé par test
      unitaire, horloge simulée ; moyens : aucun.
- [ ] L'alerte précède chaque limite, le 32e échange est refusé et une partie de 31 échanges et 19 buts s'envoie : prouvé
      par test unitaire ; moyens : aucun.
- [ ] Après 2 heures, plus aucune action ne se note et « Nouveau match » prérempli est proposé : prouvé par test de
      composant, horloge simulée ; moyens : aucun.
- [ ] Recharger ou fermer l'onglet en cours de partie redonne score, postes, actions et temps : prouvé par test de
      composant, puis dans le navigateur ; moyens : services locaux, compte `user`.
- [ ] Une partie gardée abîmée n'empêche pas d'ouvrir la page : prouvé par test unitaire et de composant ; moyens : aucun.
- [ ] Chaque réponse du tableau (`201`, `409`, `400`, `401`, `429`, `500`, sans réponse) garde ou efface la partie comme
      prévu, avec son texte français : prouvé par test de composant ; moyens : aucun. Le `429` n'est prouvé que par
      simulation.
- [ ] Un renvoi porte le même identifiant ; un `409` efface la partie et rafraîchit les données : prouvé par test de
      composant, puis dans le navigateur en coupant le réseau après le départ de la requête ; moyens : services locaux.
- [ ] Après un envoi sans réponse, ni action, ni annulation, ni score seul ne sont possibles, même après rechargement, et
      rien ne repart sans « Renvoyer » : prouvé par test de composant, puis dans le navigateur, API coupée ; moyens :
      services locaux.
- [ ] « Finir avec le score seul » ouvre « Nouveau match » avec les bons joueurs ; la partie reste gardée si on revient et
      disparaît une fois le match enregistré : prouvé par test de composant, puis dans le navigateur ; moyens : services
      locaux, compte `user`.
- [ ] « Nouveau match » prérempli garde joueurs et score après un rechargement, et « Reprendre » ramène à la partie
      intacte : prouvé par test de composant, puis dans le navigateur ; moyens : session ouverte.
- [ ] Si l'envoi du score seul reste sans réponse, le déroulé ne peut plus partir, même après rechargement ; seuls restent
      l'historique, le renvoi du score seul et l'abandon : prouvé par test unitaire et de composant, puis dans le
      navigateur, API coupée ; moyens : services locaux, compte `user`.
- [ ] L'écran est maintenu allumé du coup d'envoi au dixième but, relâché au bilan, en quittant et à 2 heures, et redemandé
      au retour sur l'onglet : prouvé par test de composant, API du navigateur simulée ; moyens : aucun.
- [ ] Sans cette possibilité ou en cas de refus, la partie se joue normalement : prouvé par test de composant ; moyens :
      aucun.
- [ ] L'écran du PC ne s'éteint pas pendant une partie : prouvé par la checklist de l'utilisateur ; moyens : un PC dont la
      mise en veille de l'écran est réglée à 1 minute. Sur téléphone : non vérifié (Q9).
- [ ] Le bilan donne les bons totaux par joueur, buts contre son camp et sans buteur à part : prouvé par test unitaire ;
      moyens : aucun.
- [ ] Le rappel et « Reprendre » apparaissent sur l'accueil et « Nouveau match », et disparaissent après l'envoi ou
      l'abandon : prouvé par test de composant, puis dans le navigateur ; moyens : session ouverte.
- [ ] Avec une partie gardée, aucun nouveau coup d'envoi n'est possible : prouvé par test de composant ; moyens : aucun.
- [ ] Une partie commencée par un autre compte affiche l'avertissement avant de continuer ou d'envoyer : prouvé par test de
      composant, puis dans le navigateur ; moyens : services locaux, comptes `user` et `admin`.
- [ ] Un double appui sur « Confirmer » ne crée qu'un match : prouvé par test de composant, puis dans le navigateur ;
      moyens : services locaux.
- [ ] Une session expirée pendant la partie ou à l'envoi ne perd rien, et le match part après reconnexion : prouvé dans le
      navigateur, session invalidée à la main ; moyens : services locaux, compte `user`.
- [ ] Un visiteur anonyme ne peut pas donner le coup d'envoi et est invité à se connecter : prouvé par test de composant,
      puis dans le navigateur ; moyens : aucun.
- [ ] Un 2 contre 2 et un 1 contre 1 complets apparaissent dans l'historique avec le bon score, et leur déroulé en base
      correspond aux actions : prouvé dans le navigateur et par lecture SQL de la base locale ; moyens : services locaux,
      compte `user`, au moins 4 joueurs.
- [ ] La saisie classique, avec compte ou code d'accès, envoie le même corps qu'avant, sans déroulé : prouvé par les tests
      existants ; moyens : aucun.
- [ ] À 360 px et à 1280 px, thèmes clair et sombre : pas de débordement, score, joueurs et « Annuler » visibles sans
      défiler, zones tactiles d'au moins 44 px à 360 px : prouvé dans le navigateur du PC ; moyens : session ouverte.
- [ ] `npm run lint`, `npm run build` et `npm test` passent : prouvé par ces commandes ; moyens : aucun.

### Hors périmètre

- Relire le déroulé après l'envoi, reprise sur un autre appareil, ouverture de l'app hors ligne.
- Correction de la session (livrée avant, à part), « Revanche » (Q6), test sur un vrai téléphone (Q9).
- Réparer le mode mock _(proposé)_.

### Mise en production

- Le front ne part qu'une fois le backend en production : une API plus ancienne risque d'enregistrer le match en perdant
  le déroulé, sans erreur. À vérifier par l'utilisateur avant la release.

## Faits trouvés

- **Piège du contrat dépassé, liste des joueurs** : `MatchForm` n'existe plus ; toutes les pages de joueurs sont chargées
  (`src/hooks/useApiEndPoint/usePlayer.ts`, `useGetAllPlayers`).
- **Piège confirmé, `401`** : un rafraîchissement raté, même par simple coupure réseau, appelle `logout()`
  (`src/auth/http.ts`, intercepteur de réponse).
- **Second chemin de déconnexion, absent du contrat** : l'expiration du jeton d'accès appelle `logout()` sans aucune
  requête (`src/context/UserContext.tsx`, `handleAccessTokenExpired`). Il peut donc se déclencher en pleine partie, par
  exemple hors ligne. Lu dans le code, non reproduit.
- `logout()` redirige vers l'identity server et rien dans `src/` ne vide tout le `localStorage`
  (`src/auth/client.ts`) : une partie qui y est gardée survivrait à la déconnexion.
- Au chargement, un échec de `GET /me` rend le visiteur `anonymous`, même avec une session (`src/context/UserContext.tsx`) ;
  sans réponse, il reste `initializing` (`docs/tech-debt.md:35`).
- **Piège confirmé, `409`** : après une erreur, seuls les matchs sont invalidés, pas les statistiques ni les succès
  (`src/hooks/useApiEndPoint/useMatch.ts`, `refreshMatchesAfterFailedSave`).
- L'envoi actuel abandonne après 30 s et échoue tout de suite hors ligne, sans renvoi automatique (`useMatch.ts`,
  `useCreateMatch`).
- `409` n'a pas de cause propre : il donnerait « Impossible d'enregistrer le match. Réessayez. »
  (`src/modules/newMatch/components/save-feedback/SaveFeedback.utils.tsx`, `getSaveFailureCause`).
- La saisie classique cherche un match identique de moins d'une heure parmi les 5 derniers, et ignore cette vérification si
  elle échoue (`src/modules/newMatch/hooks/useSubmitMatch.tsx`, `NewMatch.utils.tsx`).
- Mode mock déclaré inutilisable : réponses double-enveloppées, OIDC requis (`docs/tech-debt.md:112`).
- `crypto.randomUUID()` n'est utilisé nulle part dans `src/` ; l'OIDC local n'autorise que `http://localhost:5173/`
  (`docs/getting-started.md:67`). Un téléphone sur `http://<ip locale>` ne peut donc pas se connecter.
- La vérification sur vrai téléphone de la saisie classique est restée « non vérifié »
  (`specs/match-entry-ux/4-verification.md:58`).
- Nombre maximal de buts : 10 + 9 = 19, donc 50 - 19 = 31 échanges au plus sans risque.

## Questions ouvertes

Aucune.
