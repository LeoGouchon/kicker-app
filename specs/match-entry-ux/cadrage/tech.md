# Persona Tech : ergonomie de l'enregistrement d'un match

## Ce que je retiens

### Données et contrats

Tous les échanges nécessaires au parcours actuel existent :

- **Enregistrer un match, connecté** : existant. Joueur 1 de chaque équipe obligatoire, joueur 2 pour les deux équipes ou
  aucune, joueurs distincts, deux scores dont un vaut 10.
- **Enregistrer un match avec un code d'accès** : existant, public. Même match, plus le code.
- **Lister les joueurs** : existant, public, paginé, 50 par page au plus, sans recherche par nom ni tri garanti.
- **Lister les matchs** : existant, public, filtrable par joueur et par date. Il permet d'afficher les derniers matchs ou
  de proposer des joueurs récents sans rien ajouter au backend.
- La réponse à l'enregistrement contient déjà le match complet (gain d'ELO, chance de victoire) : un récapitulatif
  après l'enregistrement ne demande pas de nouvel appel.

### Règles

- Tous les joueurs peuvent être choisis (Q6) : l'app charge toutes les pages de joueurs, retire les doublons et trie.
  Si une page échoue, la liste est en erreur avec « Réessayer », jamais incomplète sans le dire.
- Joueurs récents en premier, puis tous les autres, sans préremplissage (Q10). Ce sont ceux des
  derniers matchs enregistrés par n'importe qui, sous le titre « Derniers à avoir joué » (Q14), du plus récent au plus
  ancien, sans changement du backend. Un joueur n'apparaît qu'une fois dans la liste. Si les matchs ne se chargent
  pas, la liste complète reste utilisable, sans les récents.
- La saisie refuse tout score que le backend refuserait, dans les deux équipes, y compris quand un score vaut 0.
- Chaque équipe garde ses choix de 0 à 10, en plus grand, avec les scores proches de 10 visibles d'emblée (Q11).
- Un échec d'enregistrement n'est jamais silencieux et ne vide pas la saisie.
- Le code d'accès reste rempli tant qu'on reste sur la page, y compris après « Rejouer » et « Nouveau match ». Il n'est
  ni stocké sur l'appareil (Q15), ni écrit dans la console.
- Causes d'échec distinguées : code d'accès refusé (inconnu, expiré ou révoqué, sans dire lequel), trop d'essais
  (patienter), saisie refusée, panne ou réseau (vérifier l'historique avant de réessayer).

### Décisions déjà données par les conventions

- Les deux pages sont concernées (Q1). Le formulaire commun devient un composant partagé dans la même PR, dans un
  dossier en kebab-case, avec son propre style. Aucune page n'importe plus rien de l'autre.
- Les deux pages existantes restent où elles sont : leur migration vers `src/pages/` est réservée à une PR dédiée. Aucune
  page nouvelle n'est créée, donc aucun conflit avec la convention.
- Dettes soldées au passage : formulaire importé d'une page à l'autre, type du match à créer en double, champs en
  français, échec silencieux de la page connectée, helper de message d'erreur local.
- La validation du score et le choix des joueurs disponibles deviennent de la logique pure testée.
- Kicker-app seul (Q4). À noter en dette côté hubscore : liste des joueurs sans tri stable, scores 10 - 10 et 12 - 10
  acceptés.
- Texte français selon la cause de l'échec (Q5) : écart accepté à la convention `ui-feedback.md`. La cause se déduit du
  code HTTP ou de l'absence de réponse, jamais du texte anglais.
- Format « 1 contre 1 » ou « 2 contre 2 » choisi en haut, 2 contre 2 au départ (Q9). C'est un état de l'interface : le
  contrat ne change pas, un 1 contre 1 s'enregistre sans joueur 2. Repasser en 1 contre 1 ne doit jamais envoyer un
  joueur 2 choisi avant.
- Confirmation dans un bandeau `Alert` dans la page (Q12), avec « Rejouer avec les mêmes joueurs », « Nouveau match » et
  un lien vers l'historique. La règle « retour avec action ou lien, ou qui doit rester visible : `Alert` ; retour bref :
  `message` » entre dans la convention de feedback, dans la même PR (Q16). Pas d'écart, et pas d'ADR : c'est une
  précision de convention.
- L'écriture des erreurs dans la console est retirée des deux enregistrements de match, comme le demande la convention.
- Pas de nouvelle librairie, pas d'ADR : antd suffit.

### Hors périmètre proposé

- Modes de jeu : prochaine feature (Q13). Rien au glossaire, ni préparé dans le code.
- Migration des pages vers `src/pages/`, mode mock, brouillon hors ligne.

## Faits trouvés

Front :

- `MatchForm` est utilisé par les deux pages (`src/modules/newMatch/NewMatch.tsx:14`,
  `src/modules/publicNewMatch/PublicNewMatch.tsx:42`), qui partagent aussi `NewMatch.style.tsx`. Dette P2 connue.
- « On ne déplace pas un module existant au détour d'une feature » et « Partagé dès la 2e page, dans la même PR »
  (`docs/conventions/project-structure.md`).
- Seuls les 50 premiers joueurs sont chargés (`MatchForm.tsx:51`). Aucun message si leur chargement échoue.
- **Bug de score** : les validateurs traitent un score adverse de 0 comme absent (`!scoreB`, `!scoreA`,
  `MatchForm.tsx:154` et `:235`). « 5 - 0 » (0 pour l'équipe 2) passe donc la validation, puis le backend le refuse. Les
  deux validateurs ne sont pas symétriques.
- Sur `/new-match`, cet échec n'affiche aucun message, le bouton devient seulement rouge (`NewMatch.tsx`, dette P1).
- La recherche retire les accents des noms mais pas ceux de la saisie : taper « é » ne trouve rien
  (`filterPlayerOption`, `MatchForm.tsx`).
- Les joueurs s'affichent « Prénom N » : deux homonymes de même initiale sont indiscernables (`MatchForm.tsx:54`).
- Le type du match à créer est en double (`MatchPayload` dans `MatchForm.tsx`, `CreateMatchPayload` dans `useMatch.ts:19`)
  et les champs sont en français (`joueurA1`…). Dettes P2.
- **Fuite du code d'accès** : en cas d'échec, `console.error` écrit l'erreur axios, dont le corps de la requête contient le
  code (`useCreatePublicMatch`, `useMatch.ts`). La convention interdit déjà ce `try/catch` (`docs/conventions/api-hooks.md`).
- `Alert` n'est utilisée qu'une fois (`src/modules/auth/AuthCallbackPage.tsx:29`), avec la prop `title` d'antd 6.
- L'enregistrement invalide déjà matchs, stats et succès des joueurs (`invalidateAfterMatchCreated`, `useMatch.ts`).
- Le compte connecté expose son joueur lié, s'il existe (`src/types/User.type.ts`, `useUser()`) : le préremplir est
  possible sans appel supplémentaire.
- Réutilisable : `MatchLine`, `Panel`, et le helper de message d'erreur local à `PublicNewMatch.tsx` (à mutualiser).
  Aucun test sur les pages ni le formulaire.

Backend (`C:/Users/lgouc/orca/hubscore`, lu sur `origin/main` v1.6.0 ; `orca/workspaces/hubscore/dev` n'a qu'un dossier
`config`) :

- `GET /api/v1/players` : `size` limité à 50, filtres `sport` et `teamId` seulement, aucun tri dans la requête : l'ordre
  et le découpage en pages ne sont pas garantis (`PlayerControllerV1.getPlayers`, `PlayerServiceDefault.getPlayers`).
- Le filtre `sport=kicker` ne renvoie que les joueurs d'une team « kicker » (`PlayerSpecifications.bySport`).
- `GET /kicker/**` et `GET /players/**` sont publics ; `POST /kicker/matches` demande une connexion, sans rôle
  particulier ; `POST /kicker/matches/public` est public (`SecurityConfig`).
- Règle de score côté backend : l'un des deux vaut 10, rien de plus (`KickerMatches.isFinished`). 10 - 10 ou 12 - 10 y
  passeraient : seule l'interface les empêche, alors que le glossaire dit « l'un des deux vaut exactement 10 ».
- Les messages d'erreur du backend sont en anglais (« Match must be finished to create it », « Invalid access code »).
- Aucun moyen pour un non-admin de corriger ou supprimer un match (`DELETE` réservé à `ADMIN`).

Joueurs récents, sources possibles sans changement du backend :

- `GET /kicker/matches` est public, trié du plus récent au plus ancien, 50 matchs par page au plus, et chaque match porte
  ses joueurs (id, prénom, nom). La même source marche connecté et anonyme.
- Le même endpoint accepte `playerIds` : il donne les matchs d'un joueur, donc ses partenaires et adversaires récents. Il
  faut un compte lié à un joueur ; impossible en anonyme.
- `useGetMatches` (`useMatch.ts`) couvre les deux cas. Sa clé est invalidée après chaque enregistrement : les récents se
  mettent à jour seuls.
- `created_by` d'un match n'est jamais rempli (dette hubscore, notée « à confirmer ») : impossible de proposer « les
  joueurs que j'ai saisis » depuis le backend.
- Le glossaire range « joueur récent » dans les termes à éviter, sous **Joueur actif** (un match dans les 90 derniers
  jours).

Limitation de débit (`429`), émise par nginx devant hubscore : ADR 0010 et `specs/public-api-protection/1-brief.md` du
dépôt hubscore. Ce brief prévoit une PR kicker-app séparée pour ne pas relancer une requête sur `429` et afficher le
refus. Ici, seul l'enregistrement d'un match traite le `429` ; à coordonner si cette PR sort avant.

## Défauts retenus

À corriger à la relecture du brief s'ils ne conviennent pas :

- **Derniers à avoir joué** : 8 joueurs au plus, tirés des 10 derniers matchs, sans limite d'ancienneté. Ils sortent de la
  liste alphabétique qui suit, pour n'apparaître qu'une fois.
- **Retour en 1 contre 1** : les joueurs 2 déjà choisis sont retirés.
- **Emplacements** : formulaire partagé dans `src/components/`, pages laissées dans `src/modules/`. C'est ce que disent
  les conventions, donc pas de question.

## Questions ouvertes

Aucune.
