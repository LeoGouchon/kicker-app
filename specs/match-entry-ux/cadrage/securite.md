# Persona Sécurité : ergonomie de l'enregistrement d'un match

## Ce que je retiens

### Rôles et accès

La refonte couvre les deux pages (Q1) et ne change aucun droit. L'historique reste ouvert à tous : le lien proposé après
l'enregistrement (Q3) fonctionne aussi pour un anonyme.

| Rôle                           | Page connectée                         | Page publique                                   |
| ------------------------------ | -------------------------------------- | ----------------------------------------------- |
| Anonyme                        | Refusé : écran « Connexion requise »   | Enregistre un match avec un code d'accès        |
| Utilisateur, modérateur, admin | Enregistre un match, sans code d'accès | Peut l'ouvrir par l'URL ; le code reste demandé |

- Le serveur reste le seul garant : session valide pour la page connectée, code d'accès valide pour la page publique.
- Les contrôles du formulaire (score, joueurs distincts, format du code) aident la saisie et ne sont pas une protection.

### Données et exposition

- Le code d'accès suffit à enregistrer un match sans compte. Il ne doit apparaître ni dans une URL, ni dans un message,
  ni dans un log.
- Le sélecteur montre le prénom et l'initiale du nom. La refonte ne montre pas plus de données personnelles à un
  anonyme.
- Le code d'accès est gardé tant qu'on reste sur la page publique (Q15) : « Rejouer » et « Nouveau match » le
  conservent. Il est perdu au rechargement ou en quittant la page, y compris vers l'historique. Il n'est jamais stocké
  sur l'appareil.
- Les joueurs récents (Q10, Q14) sont ceux des derniers matchs enregistrés, par n'importe qui, déjà visibles de tous. Rien n'est stocké sur l'appareil pour les
  établir : sur un appareil partagé, on ne voit pas qui l'a utilisé avant.

### Erreurs

- Un échec garde la saisie et affiche un texte français selon la cause (Q5), jamais le message brut du serveur. Pour un
  code refusé, le texte ne dit pas s'il est inconnu, expiré ou révoqué.
- Trop d'essais (429) : le texte demande de patienter avant de réessayer, sans dire que le code est faux. La saisie et le
  code sont gardés, et l'enregistrement n'est jamais relancé tout seul.
- Un code refusé reste dans le champ pour être corrigé.
- Un code refusé sur la page publique ne déconnecte pas un utilisateur qui a une session ouverte (comportement actuel à
  conserver).

## Faits trouvés

- `/new-match` est protégée par la connexion, sans condition de rôle ; `/public-new-match` n'a aucune protection de
  route (`src/routes/index.tsx`, `src/components/withProtectionRoute/WithProtectionRoute.tsx`).
- Le menu et l'accueil envoient un utilisateur connecté vers `/new-match` et un anonyme vers `/public-new-match`
  (`src/hooks/useMenuItems.tsx:55`, `src/modules/dashboard/Dashboard.tsx:23`).
- Le code part dans le corps de `POST /kicker/matches/public`, avec `skipAuthRefresh`, donc sans déconnexion sur un 401
  (`src/hooks/useApiEndPoint/useMatch.ts:137`, `src/auth/http.ts:44`).
- Le code n'est mémorisé nulle part, et le formulaire entier, code compris, est vidé après chaque succès : il faut le
  ressaisir à chaque match (`src/modules/publicNewMatch/PublicNewMatch.tsx:75`).
- En cas d'échec, l'erreur axios complète est écrite dans la console du navigateur. Elle contient la requête, donc le
  code d'accès (`src/hooks/useApiEndPoint/useMatch.ts:140`). Absent de `docs/tech-debt.md`.
- La page publique affiche tel quel le message d'erreur renvoyé par le serveur
  (`src/modules/publicNewMatch/PublicNewMatch.tsx:22`). La page connectée n'affiche aucun message (déjà dans
  `docs/tech-debt.md`).
- Le type `Player` déclare le nom complet et le sélecteur n'affiche que l'initiale. La page publique appelle le même
  hook : si l'API renvoie bien le nom complet aux anonymes, il est déjà lisible dans la réponse réseau
  (`src/types/Player.type.ts`, `src/modules/newMatch/components/matchForm/MatchForm.tsx:51-54`).
- L'historique et l'accueil n'ont pas de protection de route, et le menu propose « Historique » à tous
  (`src/routes/index.tsx`, `src/hooks/useMenuItems.tsx`). Un anonyme lit donc déjà tous les matchs.
- La page publique affiche déjà à un anonyme les 10 derniers matchs du jour, avec leurs joueurs et des liens vers leurs
  fiches (`src/modules/publicNewMatch/PublicNewMatch.tsx:31`, `src/components/matchLine/MatchLine.tsx`). Proposer des
  joueurs récents tirés des matchs n'expose rien de nouveau.
- Un code peut expirer ou être révoqué, et son nombre d'usages est suivi (`src/types/KickerMatchAccessCode.type.ts`).
- Backend (dépôt hubscore, `origin/main` à `47b8b66`) :
    - un code inconnu, expiré ou révoqué reçoit la même réponse, 401 « Invalid access code », et le code n'est pas écrit
      dans les logs (`GlobalExceptionHandler.java`) ;
    - la gestion des codes est réservée aux admins (`KickerMatchAccessCodeController.java`) ;
    - la lecture des joueurs renvoie le nom complet (`PlayerResponseDTO.java`) et elle est publique (`SecurityConfig.java`,
      relevé par Tech) ;
    - la limitation des essais de code est prévue au proxy nginx, pas dans l'application : environ 10 saisies par minute
      et par IP (rafale de 10), réussies ou non, et 10 requêtes par seconde (rafale de 30) pour l'ensemble. Au-delà, la
      réponse est un 429 (`docs/decisions/0010-limitation-debit-proxy-nginx.md`, statut « Proposé »). Son déploiement en
      production n'est pas confirmé dans le dépôt.

## Questions ouvertes

- aucune
