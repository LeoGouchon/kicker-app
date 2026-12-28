# Persona Sécurité : Match en direct

## Ce que je retiens

### Rôles et accès

| Rôle                         | Voit                                                  | Peut faire                                                                      | Est refusé                    |
| ---------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------- |
| Anonyme                      | une invitation à se connecter, ou la partie déjà gardée | se connecter ; continuer, terminer ou abandonner la partie gardée               | coup d'envoi, envoi du direct |
| `USER`, `MODERATOR`, `ADMIN` | tout le parcours                                      | noter et envoyer un match en direct, même sans y jouer                          | rien                          |

- Le serveur est le seul garant : il refuse un envoi sans connexion. L'écran évite seulement de commencer une partie
  qu'on ne pourrait pas envoyer. La règle vaut aussi en tapant `/live-match`.
- Pendant la vérification de la connexion, ni coup d'envoi ni envoi, et pas de message « non connecté ».
- L'entrée de menu et le lien dans « Nouveau match » sont visibles de tous ; la page demande la connexion.
- **Sans session en cours de partie** (Q1 bis) : l'écran de jeu reste ouvert, y compris après un rechargement ou une
  déconnexion volontaire. Tout reste local ; seul l'envoi demande la connexion. Le correctif `fix/session-expiry` est un
  prérequis, livré avant l'implémentation.
- **Autre compte** (Q2) : si le compte connecté n'est pas celui du coup d'envoi, l'app le dit sans nommer personne, et
  précise que le match sera enregistré au nom du compte connecté. Il peut reprendre, envoyer ou abandonner, avec
  confirmation. Revenir avec le compte de départ n'affiche rien. Si un envoi est resté sans réponse, le texte ne promet
  pas l'auteur : le match a pu être enregistré au nom du premier compte.
- **Score seul** (Q4, Q14) : « Nouveau match » garde ses propres règles : sans code si on est connecté, avec un code
  d'accès sinon. Le match en direct, lui, n'est jamais envoyé avec un code.
- Aucun droit nouveau : un connecté peut déjà enregistrer un match qu'il n'a pas joué.

### Données gardées sur le téléphone

- Seulement ce qui sert à reprendre et à envoyer : identifiant de la partie, joueurs, attaquants de départ, actions et
  temps. Les noms des joueurs sont déjà publics.
- Jamais de jeton, d'e-mail, de rôle ni de code d'accès dans la partie gardée. Le compte du
  coup d'envoi y figure par son seul identifiant technique, jamais affiché ni envoyé.
- La partie est effacée au `201`, au `409`, une fois le score seul enregistré, ou après un abandon confirmé. Une déconnexion ne l'efface pas (contrat).
- Conséquence acceptée : sur un appareil partagé, la personne suivante, même anonyme, peut trouver la partie. Le rappel
  sur l'accueil et « Nouveau match » (Q13) montre le score, sans nom de joueur ni de compte.
- Les joueurs et le score passés à « Nouveau match » ne vont pas dans l'adresse : un lien partagé ne doit pas pouvoir
  préremplir un match.
- La partie reste gardée en ouvrant « Nouveau match » (Q15). Si l'envoi du score seul reste sans réponse, le déroulé ne
  peut plus être envoyé, même après un rechargement ou avec un autre compte : on vérifie l'historique, on renvoie le
  score seul ou on abandonne.
- L'écran reste allumé du coup d'envoi au dixième but, tant que l'écran de jeu est affiché (Q16). Conséquence acceptée :
  un téléphone posé près du baby-foot reste déverrouillé pendant la partie. La veille normale revient au bilan ou en
  quittant.

### Entrées non fiables

- La partie relue sur le téléphone peut être abîmée, modifiée ou venir d'une ancienne version : elle est contrôlée avec
  les règles du contrat avant d'être reprise. Illisible, elle ne bloque pas l'app : un message le dit et propose de
  l'abandonner, sans l'effacer en silence.
- L'identifiant de la partie est tiré par le générateur aléatoire sûr du navigateur, y compris là où
  `crypto.randomUUID()` manque. Jamais `Math.random()`, ni une valeur déduite des joueurs ou de l'heure.
- Après la connexion, le retour ne se fait que vers une page de l'app.

### États et erreurs

- Les textes viennent de l'app, en français. Le message de l'API et le détail de ses champs ne sont ni affichés ni
  écrits dans la console ; le contenu de la partie non plus.
- `401` : la partie est gardée, on demande de se reconnecter, puis on renvoie avec le même identifiant. Rien n'a été
  enregistré : un `401` seul ne verrouille pas la partie (Q8).
- `409` : « déjà enregistré », sans affirmer que le contenu est identique, puisque l'API ne le dit pas.
- Aucun renvoi automatique, même au retour de la connexion (Q7) : la personne confirme, car le match part au nom du compte connecté.

### Tests et critères d'acceptation

- [ ] Sans connexion, y compris par l'adresse directe, le coup d'envoi est impossible et la connexion est proposée :
      prouvé par test de composant, puis dans le navigateur ; moyens : aucun.
- [ ] Session perdue en cours de partie : l'écran reste ouvert, on note encore des buts, et l'envoi demande la connexion :
      prouvé par test de composant, puis dans le navigateur ; moyens : services locaux, un compte utilisateur.
- [ ] Avec un autre compte que celui du coup d'envoi, l'avertissement s'affiche avant la reprise, l'envoi ou l'abandon ;
      avec le même compte, il n'apparaît pas : prouvé par test de composant, puis dans le navigateur ; moyens : services
      locaux, les deux comptes de seed.
- [ ] « Nouveau match » prérempli ne montre ni joueur ni score dans l'adresse : prouvé par test de composant ; moyens :
      aucun.
- [ ] Une partie gardée abîmée ou contraire au contrat n'est ni reprise ni envoyée, et l'app reste utilisable : prouvé par
      test unitaire et de composant ; moyens : aucun.
- [ ] La partie gardée ne contient ni jeton, ni e-mail, ni code d'accès : prouvé par test de composant ; moyens : aucun.
- [ ] Un `401` à l'envoi garde la partie ; après reconnexion, elle repart avec le même identifiant : prouvé par test de
      composant, puis dans le navigateur ; moyens : services locaux, un compte utilisateur.
- [ ] Après un envoi du score seul resté sans réponse, l'envoi du déroulé n'est plus possible, même après un
      rechargement : prouvé par test de composant ; moyens : aucun.
- [ ] Un `400` n'affiche pas le texte de l'API et n'écrit rien dans la console : prouvé par test de composant ; moyens :
      aucun.

### Hors périmètre

- Chiffrer la partie gardée : elle ne contient rien de secret.
- Empêcher un connecté d'inventer un match : déjà possible avec la saisie classique.
- La règle de session de toute l'app : correctif séparé `fix/session-expiry`, avec son ADR (Q1 bis).
- Changer la durée de session ou l'identity server.

## Faits trouvés

- « Nouveau match » est public ; seul le champ du code dépend de la connexion (`src/routes/index.tsx:43`,
  `src/modules/newMatch/NewMatch.tsx`). La règle « connecté obligatoire » est donc nouvelle sur ce parcours.
- `WithProtectionRoute` remplace la page par « Connexion requise » dès que l'état n'est plus `authenticated`
  (`src/components/withProtectionRoute/WithProtectionRoute.tsx:23`). Autour de l'écran de partie, il l'interromprait
  à l'expiration de la session.
- Le contrat ne cite qu'une déconnexion forcée, après un `401` (`src/auth/http.ts:46-58`, exact). Il y en a une seconde,
  **sans aucun appel à l'API** : à l'expiration du jeton, la session est vidée et la page part vers la déconnexion
  (`src/context/UserContext.tsx:67-75`). Elle peut donc tomber en pleine partie, par exemple si le renouvellement
  a échoué faute de réseau.
- Au chargement, tout échec du renouvellement ou de `/me`, réseau compris, rend le visiteur `anonymous`
  (`src/context/UserContext.tsx:56-58`) : « anonyme » ne veut pas toujours dire « sans session ».
- Après une déconnexion, on revient à l'accueil, pas à la page quittée (`src/modules/auth/LogoutCallbackPage.tsx:14`,
  `docs/architecture/auth.md`).
- `login()` ramène à la page de départ et filtre les adresses externes (`src/auth/client.ts:28-49`). Faille connue et
  limitée de `getReturnTo` : `docs/tech-debt.md`.
- La session OIDC est déjà dans `localStorage` (`src/auth/client.ts:19`) : y garder une partie n'ajoute pas d'exposition
  notable. Convention à venir : clés préfixées `kicker.` (`docs/tech-debt.md`).
- Précédent de contrôle d'une valeur relue du stockage : `src/modules/duo/components/enhancedTable/EnhancedTable.utils.tsx:57-87`.
- L'identifiant du compte est disponible avec son e-mail et son rôle (`src/types/User.type.ts`).
- hubscore garde l'auteur d'un match mais ne le renvoie pas (`specs/match-entry-ux/1-brief.md`, « Doublons ») : une
  attribution au mauvais compte ne se voit pas dans l'app.
- Les textes d'erreur français par cause existent, mais `409` tombe dans « autre erreur » et `401` connecté aussi
  (`src/modules/newMatch/components/save-feedback/SaveFeedback.utils.tsx:24-33`).

## Questions ouvertes

- aucune
