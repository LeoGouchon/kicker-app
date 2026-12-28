# Persona Tech : Match en direct

## Ce que je retiens

Les points marqués _(défaut)_ n'ont pas été posés à l'utilisateur.

### Données et contrats

- **Enregistrer le match** : même endpoint que la saisie classique connectée, avec le champ facultatif `live`. **Existant**,
  contrat confirmé (`backend-contract.md`), livré sur la branche `dev` de hubscore, pas encore en production.
- **Lister les joueurs**, **lister les derniers matchs** : existants et inchangés, déjà utilisés par la saisie classique.
- Aucun endpoint à créer, aucun contrat « à confirmer ». Aucun écran ne peut relire le déroulé après l'envoi.
- `live` ne part jamais avec un code d'accès : le match en direct est réservé aux connectés.
- **Mise en production** : hubscore d'abord, kicker-app ensuite. Une API plus ancienne risque d'enregistrer le match en
  perdant le déroulé, sans erreur : le front ne peut pas le détecter. C'est un prérequis de la release, pas un
  interrupteur dans le code _(défaut)_.

### Partie gardée sur le téléphone

- La partie est écrite dans le stockage local du navigateur **à chaque action**, avant tout autre effet, jusqu'au `201` ou
  au `409`. Au plus 50 événements : le stockage local suffit, sans nouvelle librairie _(défaut)_.
- On garde les événements, la composition, les attaquants de départ, `live.id` et l'heure du coup d'envoi. Score et postes
  s'en **déduisent**, ils ne sont pas stockés à part : annuler revient à retirer le dernier événement _(défaut)_.
- On garde aussi l'identifiant technique du compte de départ, pour avertir si un autre compte reprend la partie (Q2).
- **Une seule partie** par navigateur (Q3). Deux onglets montrent la même partie : une action faite dans l'un est reprise
  par l'autre, sans écraser le déroulé _(défaut)_.
- On garde aussi si un envoi est resté **sans réponse certaine** : c'est ce qui verrouille la partie (Q8) et interdit la
  saisie classique, même après un rechargement.
- L'envoi est noté sur l'appareil **avant** de partir : fermer l'onglet pendant l'envoi compte comme un résultat inconnu,
  en direct comme en score seul _(défaut)_.
- Une partie stockée illisible ou d'un ancien format ne doit jamais casser la page _(défaut)_.
- Si le navigateur refuse d'écrire (stockage plein ou bloqué), on le dit : la partie ne survivrait pas à un rechargement
  _(défaut)_.
- **Limite acceptée** : l'app n'a pas de mode hors ligne. Une partie déjà ouverte continue sans réseau, mais recharger la
  page sans réseau ne l'affiche pas. La partie reste stockée et revient avec le réseau _(défaut)_.

### Temps

- Le temps se mesure à l'horloge du téléphone depuis le coup d'envoi : elle continue pendant un rechargement ou une mise
  en veille. Chaque temps est arrondi à l'entier et jamais inférieur au précédent _(défaut)_.

### Envoi

- `live.id` est créé au coup d'envoi et ne change jamais. Aucun renvoi automatique : l'utilisateur le demande (Q7), comme
  dans la saisie classique.
- Un double appui n'envoie qu'une fois. Le délai maximal d'attente de la saisie classique (30 s) s'applique ; au-delà, le
  résultat est « inconnu ».
- `201` **et** `409` rafraîchissent les mêmes données : matchs, statistiques, ELO et classements, succès des joueurs.
- Un `409` est un succès (« déjà enregistré ») et ne passe pas par le texte « Impossible d'enregistrer ».
- **Avertissement de match similaire** : la règle de la saisie classique s'applique au **premier** envoi. Elle est sautée
  pour un renvoi, qui trouverait son propre match ; `live.id` protège déjà du doublon _(défaut)_.
- Messages d'échec en français selon la cause, comme la saisie classique : l'écart accepté dans `match-entry-ux` est
  reconduit _(défaut)_.

### Passage au score seul (Q4, Q14, Q15)

- « Nouveau match » prérempli sert dans trois cas : on arrête de noter, une limite est atteinte, le serveur refuse (`400`).
  Jamais après un envoi en direct sans réponse certaine.
- La partie en direct est gardée **jusqu'à l'enregistrement** du score seul, puis effacée. Avant tout envoi, « Reprendre »
  ramène à la partie et annule le passage.
- Dès qu'un envoi du score seul reste sans réponse certaine, le déroulé ne peut plus être envoyé, même après un
  rechargement : on peut vérifier l'historique, renvoyer le score seul ou abandonner. Ce renvoi n'a pas la protection de
  `live.id` : seul l'avertissement de match similaire aide à éviter un doublon.
- Un refus certain (`400`, `401`) n'enregistre rien : « Reprendre » reste possible. Réseau, `5xx` et `429` comptent comme un
  résultat inconnu, comme dans le contrat du direct _(défaut)_.
- Le passage choisi est gardé avec la partie : recharger « Nouveau match » le préremplit de nouveau, sans les corrections
  faites dans le formulaire _(défaut)_.
- Le préremplissage vient de la partie gardée sur l'appareil, pas de l'adresse de la page _(défaut)_.
- Joueurs et 1 contre 1 ou 2 contre 2 sont toujours remplis. Le score l'est seulement si la partie est finie ; sinon il
  reste à choisir, car un score sans 10 est refusé _(défaut)_.
- Un joueur qui n'existe plus n'est pas prérempli : il est à choisir de nouveau _(défaut)_.
- Les règles de « Nouveau match » s'appliquent telles quelles : score, avertissement de match similaire, code d'accès si
  on n'est pas connecté _(défaut)_.
- Sans passage choisi, « Nouveau match » ne préremplit rien : on y voit seulement le rappel de la partie (Q13) _(défaut)_.

### Session

- **Prérequis** : `fix/session-expiry`, avec son ADR, est livré **avant l'implémentation** (Q1 bis). Cette feature ne
  touche pas à la règle de session et n'a pas d'ADR propre.
- Connexion exigée avant le coup d'envoi. Ensuite, l'écran de jeu reste ouvert même « non connecté », y compris après un
  rechargement. La protection habituelle des pages, qui affiche « Connexion requise » à la place de la page, ne convient
  donc que s'il n'y a pas de partie gardée.
- La connexion est redemandée à l'envoi, et ramène à la partie.

### Conventions

- `/live-match` est une nouvelle page (Q10), dans la structure cible. « Nouveau match » reste où il est.
- **Aucune page n'importe l'autre.** Ce qui sert aux deux passe dans le code partagé, dans la même PR, sans changer le
  comportement de « Nouveau match », dont les tests doivent continuer à passer :
    - le choix des joueurs (panneau, case d'un joueur, noms affichés, règles de composition) ;
    - la vérification de match similaire et sa fenêtre ;
    - les causes d'échec d'un envoi, avec le `409` en plus pour le direct.
- La partie gardée sert à trois pages (match en direct, « Nouveau match », accueil) : sa lecture, son écriture et le
  bandeau de rappel sont donc partagés dès le départ.
- Restent propres à « Nouveau match » : choix du score, carte d'équipe avec score, code d'accès.
- Le plein écran (Q12) dépend de l'état de la partie, pas seulement de l'adresse : la composition, à la même adresse, garde
  la page habituelle.
- L'écran est conçu pour PC et téléphone, avec le même parcours (Q9).
- La logique de la partie (score, postes, annulation, fin, limites, temps, contenu envoyé) est pure et testée, avec
  l'exemple complet du contrat comme cas de référence.
- Pas de simulation du `409` dans le mode mock, qui n'est pas maintenu : les tests simulent la réponse _(défaut)_.
- Aucune nouvelle librairie. **Écran allumé** (Q16) : fonction du navigateur, du coup d'envoi au dixième but, tant que
  l'écran de jeu est affiché. Le navigateur la coupe quand l'onglet passe en arrière-plan : la redemander au retour. Un
  refus ou une absence ne gêne pas la partie et n'affiche pas d'erreur _(défaut)_.
- Preuve dans le navigateur du PC, en taille mobile et normale (Q9).

### Hors périmètre

- Règle de session de l'application : `fix/session-expiry`.
- « Revanche » (Q6), plusieurs parties gardées (Q3), renvoi automatique (Q7).
- Mode hors ligne de l'application (ouvrir ou recharger la page sans réseau).
- Réparation du mode mock ; migration de la saisie classique vers la structure cible.

## Faits trouvés

### Pièges du contrat, vérifiés dans le code actuel

| Piège | État | Constat |
| --- | --- | --- |
| Doublon par la saisie classique | **vrai, atténué** | Avertissement de match similaire avant l'envoi (moins d'une heure, 5 derniers matchs), non bloquant et ignoré si la vérification échoue (`src/modules/newMatch/hooks/useSubmitMatch.tsx:60-64`, `NewMatch.utils.tsx:72`) |
| Déconnexion forcée après un `401` | **vrai, et plus large** | `src/auth/http.ts:53-54` ; voir « Session » ci-dessous |
| Données à rafraîchir | **vrai en partie** | `onError` rafraîchit désormais les matchs, mais ni les statistiques ni les succès (`src/hooks/useApiEndPoint/useMatch.ts:44-46`, `147-148`) |
| `crypto.randomUUID()` absent en HTTP | **vrai, sans effet ici** | `oidc-client-ts` 3.5.0 exige lui aussi un contexte sécurisé (`crypto.subtle`) : sans HTTPS ni `localhost`, on ne peut déjà pas se connecter, donc pas lancer de partie |
| Horloge | **à traiter** | Aucun chronomètre dans `src/` ; rien à réutiliser |
| 50 premiers joueurs | **périmé** | `MatchForm` n'existe plus ; `useGetAllPlayers` charge toutes les pages (`src/hooks/useApiEndPoint/usePlayer.ts:28-38`) |
| Mode mock | **sans objet** | Il répond au `POST` (`src/utils/mockApi.ts:68`), mais le mode est déclaré inutilisable (`docs/architecture/data-fetching.md:100-110`) |

### Session (non signalé par le contrat, état avant `fix/session-expiry`)

- La déconnexion forcée a **deux** déclencheurs : le `401` non rafraîchi, et l'expiration du jeton **sans aucun appel à
  l'API** (`src/context/UserContext.tsx:68-74`).
- Le jeton dure 10 minutes par défaut (`identity-server/config/config.yml:65` ; valeur de production non vérifiée). Il est
  renouvelé 60 s avant la fin (`src/auth/client.ts:15`). Si ce renouvellement échoue pour une erreur réseau autre qu'un
  dépassement de délai, la librairie ne réessaie pas : le jeton expire et l'app se déconnecte. Une coupure au mauvais
  moment pendant une partie suffit (lu dans le code, non reproduit).
- `logout()` révoque le jeton de renouvellement, supprime la session locale, puis quitte la page
  (`src/auth/client.ts:94-112`). Au retour, on arrive sur l'accueil, pas sur la partie (`src/AppContent.tsx:58`).
- Chaque renouvellement réussi recharge `/me` ; si cet appel échoue, l'app passe en `anonymous`
  (`src/context/UserContext.tsx:56-58`, `80`), et `WithProtectionRoute` remplace alors la page par « Connexion requise »
  (`src/components/withProtectionRoute/WithProtectionRoute.tsx:23`).
- `login()` ramène à l'adresse de départ (`src/auth/client.ts:45-50`) : on peut se reconnecter puis retrouver la partie.
- L'appel d'envoi avec code d'accès évite déjà la déconnexion par `skipAuthRefresh`, mais renonce aussi au renouvellement
  (`src/hooks/useApiEndPoint/useMatch.ts:160`).

### Réutilisable

- `useCreateMatch` : délai de 30 s, échec immédiat hors ligne, pas de renvoi automatique (`useMatch.ts:137-150`).
- `PlayerPanel`, `PlayerSlot`, noms affichés, ordre des cases : dans `src/modules/newMatch/`, donc non importables par une
  autre page (`docs/conventions/project-structure.md`, règles 2 et 3).
- `PageAlert` pour un retour qui reste visible (`src/components/page-alert/PageAlert.tsx`).
- Lecture prudente du stockage local : modèle dans `EnhancedTable.utils.tsx:60-92`.
- `getSaveFailureCause` classe un `409` en `unknown` (« Impossible d'enregistrer le match. Réessayez. »)
  (`SaveFeedback.utils.tsx:24-33`).
- `CreateMatchPayload` sert aussi à l'envoi avec code d'accès (`useMatch.ts:156`) : `live` ne doit pas y devenir possible.

### Code à partager entre les pages

- `PlayerPanel` et `PlayerSlot` importent `NewMatch.type.ts` et `NewMatch.utils.tsx` (cases, équipes, noms, paramètres des
  derniers matchs), et `SaveFeedback.utils.tsx` importe `formatMatchSummary`. Déplacer les seuls composants ferait dépendre
  `src/components/` d'une page : types et fonctions communs doivent suivre.
- La vérification de match similaire est imbriquée dans `useSubmitMatch` avec l'envoi par code d'accès
  (`useSubmitMatch.tsx:53-77`) : à séparer pour la partager.
- `TeamCard` contient le `ScorePicker` : non réutilisable tel quel pour la composition du direct.
- `NewMatch` part toujours de `INITIAL_VALUES` : aucun préremplissage n'existe (`NewMatch.tsx:33`, `135`).
- La mise en page sans en-tête ni menu est choisie par adresse (`src/AppContent.tsx`, `isInvitePage`).
- L'accueil a une carte vers « Nouveau match » (`Dashboard.tsx:31`) ; le compte a un `id` (`src/types/User.type.ts`).

### Divers

- Ni service worker, ni gestion de la mise en veille de l'écran, ni blocage de navigation dans `src/`.
- `docs/process/release.md` demande déjà de déployer l'API avant le front.
- `specs/match-entry-ux/1-brief.md` classait le score en direct hors périmètre et disait « rien n'est stocké sur
  l'appareil » : le match en direct change ce point pour lui-même, pas pour la saisie classique.
- Contrat recoupé avec le code de hubscore (`origin/dev`, `ed6d950`) : règles, bornes et `409` conformes
  (`LiveMatchTimeline.java`, `KickerLiveMatchRequestDTO.java`, `GlobalExceptionHandler.java:120-123`). En plus du contrat, un
  joueur inconnu, par exemple supprimé pendant la partie, donne aussi un `400` (`KickerMatchServiceDefault.java`,
  `requireKnownPlayers`) : l'écran ne peut pas l'empêcher.

## Questions ouvertes

Aucune.
