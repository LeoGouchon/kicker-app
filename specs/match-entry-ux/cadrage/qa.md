# Persona QA : ergonomie de l'enregistrement d'un match

## Ce que je retiens

À jour du tour 2, tout est tranché : les deux pages (Q1), l'ensemble du parcours (Q2), on reste sur la page après
l'enregistrement (Q3), kicker-app seul (Q4), messages français selon la cause (Q5), tous les joueurs (Q6), un écran avec
panneau de joueurs (Q7), format visible (Q9), derniers à avoir joué puis tous (Q10, Q14), choix de 0 à 10 par équipe
(Q11), confirmation en bandeau (Q12, Q16), code gardé tant qu'on reste sur la page (Q15). Ce qui vient de moi est marqué
_proposé_.

### Règles métier et cas limites

- **Score** (glossaire) : valide si exactement un des deux vaut 10 et l'autre est entre 0 et 9, quel que soit l'ordre de
  saisie. Un score invalide reste possible à saisir (Q11) : il est refusé avec « Un des deux scores doit être égal à
  10 », et rien n'est envoyé. Un 0 est un score saisi, pas un score absent. Pour 10 - 10, le texte précise qu'une seule
  équipe peut avoir 10 _(proposé)_.
- **Rangée de score** : 11 valeurs, de 0 à 10. Elle s'ouvre sur les scores proches de 10, sans rien présélectionner
  _(proposé)_ ; les petits scores s'atteignent par glissement. Elle y revient quand le score est vidé _(proposé)_.

  | Équipe A | Équipe B | Attendu                                                            |
  | -------- | -------- | ------------------------------------------------------------------ |
  | 10       | 0        | accepté                                                            |
  | 0        | 10       | accepté                                                            |
  | 10       | 9        | accepté                                                            |
  | 10       | 10       | refusé (l'API l'accepterait)                                       |
  | 0        | 0        | refusé (le formulaire le laisse passer aujourd'hui, l'API refuse)  |
  | 7        | 0        | refusé (le formulaire le laisse passer aujourd'hui, l'API refuse)  |
  | 0        | 7        | refusé                                                             |
  | 7        | 3        | refusé                                                             |
  | 10       | absent   | refusé, score à compléter                                          |
  | 0        | absent   | refusé, score à compléter                                          |

- **Format** : « 2 contre 2 » au départ ; il faut alors 4 joueurs, et 2 en « 1 contre 1 ».
- **Passage de 2 contre 2 à 1 contre 1** : les seconds joueurs sont retirés, ne sont jamais envoyés et redeviennent
  disponibles. Les premiers joueurs et le score restent _(proposé)_.
- **Joueur unique** : un joueur déjà placé ne peut pas l'être une seconde fois ; il le peut de nouveau s'il est retiré.
- **Panneau** : après un choix, il passe à la case vide suivante ; il se ferme quand toutes sont remplies. Modifier une
  case déjà remplie ne touche pas aux autres _(proposé)_.
- **« Derniers à avoir joué »** : joueurs des derniers matchs enregistrés, par n'importe qui. Aucun joueur n'est
  prérempli. Un joueur récent n'apparaît pas deux fois dans la liste. Sans match récent, ou si les récents ne se chargent pas, la liste complète suffit et rien ne bloque _(proposé)_.
- **Tous les joueurs** : ceux au-delà du 50e sont proposés, sans doublon. Limite acceptée (Q4) : l'API ne garantit pas
  l'ordre, un joueur peut en théorie manquer entre deux pages.
- **Recherche** : insensible aux accents et à la casse, dans les deux sens _(proposé)_.
- **Code d'accès** : gardé après un succès (« Rejouer » et « Nouveau match » compris) et après un échec ; perdu au
  rechargement ou en quittant la page. Rien n'est stocké sur l'appareil.
- **Double appui** sur « Enregistrer » : un seul match créé _(proposé)_.

### États et erreurs

- **Chargement des joueurs** : visible, et distinct d'une liste vide _(proposé)_.
- **Échec du chargement des joueurs**, même d'une seule page : message et « Réessayer », jamais une liste incomplète
  sans le dire ; la saisie est gardée _(proposé)_.
- **Vide** : texte explicite, distinct pour « aucun joueur » et « recherche sans résultat » _(proposé)_.
- **Saisie incomplète ou invalide** : rien n'est envoyé ; l'erreur est montrée à l'endroit concerné _(proposé)_.
- **Succès** : on reste sur la page. Un bandeau rappelle le match enregistré et propose « Rejouer avec les mêmes joueurs »
  (garde format et joueurs, vide le score), « Nouveau match » (vide joueurs et score) et un lien vers l'historique. Il ne
  disparaît pas seul.
- **Après un succès, pas de renvoi du même match** _(proposé, à accorder avec UX)_ : le bandeau ne bloque pas la page, donc
  un formulaire resté rempli pourrait créer un doublon. Le score est vidé dès le succès ; « Enregistrer » sans nouveau
  score montre l'erreur du score. Le bandeau disparaît au choix d'une des deux actions ou à l'enregistrement suivant.
- **Échec de l'enregistrement** : message en français, toute la saisie est conservée. Écart accepté à la convention.

  | Cause                              | Le message dit                                                       |
  | ---------------------------------- | -------------------------------------------------------------------- |
  | Code refusé (401, page publique)   | le code n'est pas accepté, sans dire s'il est inconnu, expiré ou révoqué |
  | Trop d'essais (429)                | patienter avant de réessayer, sans dire que le code est faux         |
  | Saisie refusée par l'API           | le match est refusé, vérifier joueurs et score                       |
  | Pas de réponse (réseau)            | vérifier l'historique avant de réessayer, le match a pu être créé    |
  | Autre erreur _(proposé)_           | impossible d'enregistrer le match, réessayer                         |

- **Session expirée pendant la saisie** (page connectée) : comportement actuel inchangé _(proposé hors périmètre)_.

### Tests

- Tests unitaires obligatoires : règle de score (tout le tableau), composition selon le format, joueurs disponibles, ordre
  récents puis tous sans doublon, recherche, réunion des pages de joueurs, texte d'erreur selon la cause (400, 401, 429,
  500, sans réponse).
- Tests de composant (API simulée) : envoi des bons joueurs et scores, changement de format, échec avec saisie gardée,
  succès et ses deux actions.
- Les tests automatiques rendent la version mobile mais ne mesurent pas la mise en page : débordement, zones tactiles et
  bouton toujours visible se prouvent dans le navigateur.

### Critères d'acceptation

« Services locaux » = API et identity server locaux. Aucun match de test sur l'API de production : il y modifierait
l'ELO.

- [ ] La règle de score donne le résultat attendu pour chaque ligne du tableau, dont 10 - 0 et 0 - 10 acceptés, 0 - 0,
      7 - 0 et 0 - 7 refusés : prouvé par test unitaire ; moyens : aucun.
- [ ] À l'écran, 7 - 0 et 0 - 0 affichent le message de score et n'envoient rien ; corriger en 10 - 0 fait disparaître le
      message et envoie 10 et 0, en saisissant A puis B, et B puis A : prouvé par test de composant ; moyens : aucun.
- [ ] À 360 px, à l'ouverture, 8, 9 et 10 sont entièrement visibles pour chaque équipe sans glisser, aucun score n'est
      choisi, et 0 s'atteint en glissant la rangée : prouvé dans le navigateur ; moyens : session ouverte pour la page
      connectée.
- [ ] La page s'ouvre sur « 2 contre 2 », sans joueur prérempli : prouvé par test de composant ; moyens : aucun.
- [ ] Un 2 contre 2 incomplet n'envoie rien et montre ce qui manque ; après passage en 1 contre 1, seuls deux joueurs
      sont envoyés : prouvé par test de composant ; moyens : aucun.
- [ ] Le panneau passe à la case vide suivante et ne permet pas de placer deux fois un joueur : prouvé par test de
      composant ; moyens : aucun.
- [ ] « Derniers à avoir joué » vient en premier, puis tous les autres, sans doublon ; si les derniers matchs sont absents
      ou en erreur, la liste complète s'affiche : prouvé par test unitaire et test de composant ; moyens : aucun.
- [ ] Un 51e joueur peut être trouvé et choisi : prouvé par test avec deux pages simulées ; moyens : aucun.
- [ ] « leo » et « LÉO » trouvent « Léo » : prouvé par test unitaire ; moyens : aucun.
- [ ] Si une page de joueurs échoue, un message et « Réessayer » s'affichent : prouvé par test de composant, puis dans le
      navigateur, API coupée ; moyens : services locaux.
- [ ] Les réponses 400, 401 (page publique), 429, 500 et l'absence de réponse affichent chacune le texte prévu en
      français, jamais celui de l'API, et gardent joueurs, score et code : prouvé par test unitaire et test de composant ;
      moyens : aucun. Le 429 n'est prouvé que par simulation.
- [ ] Sans réponse de l'API, le message invite à vérifier l'historique, et rien n'est relancé seul : prouvé par test de
      composant, puis dans le navigateur, API coupée ; moyens : services locaux.
- [ ] Après un échec sur la page publique, le code d'accès n'apparaît pas dans la console : prouvé par test (code
      « SECRET123 » absent de tout appel à la console), puis dans la console du navigateur ; moyens : services locaux.
- [ ] Après un succès, le bandeau reste affiché ; « Rejouer » garde les 4 joueurs et vide le score, « Nouveau match » vide
      les joueurs et le score, le lien mène à l'historique : prouvé par test de composant ; moyens : aucun.
- [ ] Après un succès, appuyer de nouveau sur « Enregistrer » ne crée pas de second match _(proposé)_ : prouvé par test de
      composant ; moyens : aucun.
- [ ] Sur la page publique, le code reste après « Rejouer » et « Nouveau match », est vide après rechargement, et n'est
      dans aucun stockage du navigateur : prouvé par test de composant, puis dans le navigateur ; moyens : services
      locaux, un code actif.
- [ ] Un double appui ne crée qu'un match : prouvé par test de composant ; moyens : aucun.
- [ ] À 360 px, sur les deux pages : aucun défilement horizontal de la page (seules les rangées de score
      glissent), « Enregistrer » toujours visible hors panneau ouvert, boutons de score et cases de joueur d'au moins
      44 px, ouvrir le panneau n'ouvre pas le clavier : prouvé dans le navigateur (taille et focus mesurés), thèmes clair et sombre ; moyens : session ouverte pour la page connectée.
- [ ] Un match saisi sur chaque page apparaît dans l'historique avec les bons joueurs et scores : prouvé dans le
      navigateur ; moyens : services locaux, un compte utilisateur, au moins 4 joueurs, un code actif créé par un admin.
- [ ] Un code invalide est refusé avec le texte prévu, sans perdre la saisie : prouvé dans le navigateur ; moyens :
      services locaux.
- [ ] La saisie est confortable d'une main, clavier du téléphone compris : prouvé par la checklist de l'utilisateur ;
      moyens : un vrai téléphone sur la préversion, sans enregistrer si elle pointe vers la production.
- [ ] La convention sur le bandeau (`Alert`) est dans la documentation : prouvé par relecture du diff ; moyens : aucun.
- [ ] `npm run lint`, `npm run build` et `npm test` passent : prouvé par ces commandes ; moyens : aucun.

### Hors périmètre

- Tout changement de hubscore (Q4) : refus de 10 - 10 et des scores au-delà de 10, tri stable des joueurs. À noter en
  dette.
- Modes de jeu : prochaine feature (Q13), rien à prouver ici.
- Détection par l'API de deux matchs identiques _(proposé)_.

## Faits trouvés

- **Confirmé, 0 traité comme absent** : `!scoreB` et `!scoreA` valent vrai pour 0
  (`src/modules/newMatch/components/matchForm/MatchForm.tsx:154`, `:235`).
- **Confirmé, validateurs différents** : seul celui de l'équipe A refuse deux scores inférieurs à 10
  (`MatchForm.tsx:170`) ; celui de B ne refuse que l'égalité (`MatchForm.tsx:247`). Ensemble, les deux défauts laissent
  passer « x - 0 » avec x de 0 à 9 (dont 0 - 0). « 0 - 7 » et « 7 - 3 » sont bien refusés, par le champ de l'équipe A
  seulement. Lu dans le code, pas exécuté.
- **Corrigé au tour 1 : l'API contrôle en partie le score.** Elle refuse un match dont aucun score ne vaut 10
  (`KickerMatches.java:96`, `:108`), donc « 7 - 0 » et « 0 - 0 » passent le formulaire mais ne sont pas enregistrés. Elle
  accepterait 10 - 10 ou 12 - 10. Lu dans hubscore, `origin/main` 1.6.0.
- L'API refuse en 400 un premier joueur manquant, un 1 contre 2 et un joueur en double
  (`KickerMatchServiceDefault.java:86`, `:93`, `:103`).
- **Confirmé, échec muet** sur la page connectée : pas de `onError`, le bouton passe seulement en rouge
  (`src/modules/newMatch/NewMatch.tsx:19`, `MatchForm.tsx:272`). Déjà dans `docs/tech-debt.md:23`.
- Pas de message de succès sur la page connectée, seulement une redirection vers l'historique (`NewMatch.tsx:22`).
- La page publique affiche le message de l'API (`src/modules/publicNewMatch/PublicNewMatch.tsx:20`), en anglais :
  « Invalid access code », « Access code is not active » (`KickerMatchAccessCodeServiceDefault.java:66`, `:71`).
  Un écart à la convention a déjà été accepté pour cette raison (`docs/tech-debt.md:47`).
- Échec du chargement des joueurs ignoré : seuls `isLoading` et `data` sont lus (`MatchForm.tsx:51`). Même chose pour la
  liste des matchs du jour, où une erreur s'affiche « Aucun match aujourd'hui » (`PublicNewMatch.tsx:31`, `:88`).
- Une seule page de 50 joueurs est chargée (`MatchForm.tsx:51`). 50 est aussi le maximum de l'API
  (`PlayerControllerV1.java:47`), qui ne fixe aucun ordre : au-delà, des joueurs manquent sans avertissement.
- Recherche : les accents sont retirés des noms mais pas de la saisie (`MatchForm.tsx:83-88`) ; taper « léo » ne trouve
  pas « Léo ».
- Le second joueur requis dépend de l'autre équipe sans `dependencies` (`MatchForm.tsx:126-136`, `:207-217`) : un
  message affiché peut rester après correction de l'autre équipe, à vérifier dans le navigateur.
- Aucun test n'existe pour `newMatch` ni `publicNewMatch`. Simuler l'API dans un test de composant se fait déjà
  (`src/components/account-menu/AccountMenu.test.tsx:12`).
- Le mode mock de l'app est inutilisable (`docs/tech-debt.md:106`) : les preuves en navigateur exigent les services
  locaux (`docs/getting-started.md`, « Prérequis »).
- Supprimer un match de test demande le rôle admin (`KickerMatchController.java:138`).
- L'API répond 401 pour un code refusé, et 400 pour toute erreur interne non prévue comme pour une saisie refusée
  (`GlobalExceptionHandler.java:31-45`) : le statut 400 seul ne prouve pas que la saisie est en cause.

## Questions ouvertes

Aucune.
