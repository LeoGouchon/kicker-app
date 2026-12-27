# Journal d'exécution : Match en direct

- **Statut** : en cours (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

Une ligne par tâche, ajoutée quand la tâche est faite. Une tâche absente n'est pas faite.

- **Tâche 1** : faite. Commit `refactor(new-match): share match entry rules and components`. Vérification : lint, build, tests (780 passés, 2 ignorés) ok.
- **Tâche 2** : faite. Commit `refactor(new-match): share player placement and similar match check`. Vérification : lint, build, tests (821 passés, 2 ignorés) ok.
- **Tâche 3** : faite. Commit `feat(live-match): add the rules of a live match`. Vérification : lint, build, tests (821 passés, 2 ignorés) ok.
- **Tâche 4** : faite. Commit `feat(live-match): keep the live match on the device`. Vérification : lint, build, tests (971 passés, 2 ignorés) ok.
- **Tâche 5** : faite. Commit `feat(live-match): add the call that saves a live match`. Vérification : lint, build, tests (971 passés, 2 ignorés) ok.
- **Tâche 6** : faite. Commit `feat(live-match): add the page and the choice of players`. Vérification : lint, build, tests (986 passés, 2 ignorés) ok.
- **Tâche 7** : faite. Commit `feat(live-match): add the full-screen game`. Vérification : lint, build, tests (1033 passés, 2 ignorés) ok.
- **Tâche 8** : faite. Commit `feat(live-match): add the summary of the match`. Vérification : lint, build, tests (1077 passés, 2 ignorés) ok.
- **Tâche 10** : faite. Commit `feat(live-match): remind of a match not saved yet`. Vérification : lint, build, tests (1077 passés, 2 ignorés) ok.
- **Tâche 9** : faite. Commit `feat(live-match): send the match once and handle every answer`. Vérification : lint, build, tests (1124 passés, 2 ignorés) ok.
- **Tâche 11** : faite. Commit `feat(live-match): finish with the score alone`. Vérification : lint, build, tests (1163 passés, 2 ignorés) ok.
- **Tâche 12** : faite. Commit `test(live-match): cover full matches and document the feature`. Vérification : lint, build, tests (`npm test` tel quel : 1166 passés, 2 ignorés) ok.
- **Tâche 13** : faite. Commit `fix(live-match): keep the live match when another match is saved`. Vérification : lint, build, tests (1204 passés, 2 ignorés) ok.
- **Tâche 14** : faite. Commit `fix(live-match): keep the chosen players when signed out`. Vérification : lint, build, tests (1205 passés, 2 ignorés) ok.
- **Tâche 15** : faite. Commit `fix(live-match): wait for the player names before the kick-off`. Vérification : lint, build, tests (1209 passés, 2 ignorés) ok.
- **Tâche 16** : faite. Commit `fix(new-match): forget the chosen players once the match is saved`. Vérification : lint, build, tests (`npm test` tel quel : 1210 passés, 2 ignorés) ok.
- **Tâche 17** : faite. Commit `fix(new-match): place players from the form, not from late values`. Vérification : lint, build, tests (`npm test` trois fois de suite : 1213 passés, 2 ignorés) ok.
- **Tâche 18** : faite. Commit `fix(live-match): leave the replacement question unanswered on a double Enter`. Vérification : lint, build, tests (1214 passés, 2 ignorés) ok.
- **Tâche 19** : faite. Commit `fix(new-match): bring the pending score back after another match`. Vérification : lint, build, tests (1216 passés, 2 ignorés) ok.
- **Tâche 20** : faite. Commit `fix(new-match): stay on the page when a late abandon is confirmed`. Vérification : lint, build, tests (1217 passés, 2 ignorés) ok.
- **Tâche 21** : faite. Commit `fix(auth): stay signed out when a renewal ends during the logout`. Vérification : lint, build, tests (1218 passés, 2 ignorés) ok.
- **Tâche 22** : faite. Commit `refactor(player-panel): read the phone breakpoint from antd`. Vérification : lint, build, tests (1218 passés, 2 ignorés) ok.
- **Tâche 23** : faite. Commit `fix(live-match): ignore a double tap on the tenth goal`. Vérification : lint, build, tests (`npm test` tel quel : 1222 passés, 2 ignorés) ok ; navigateur : double appui sur les quatre cases, à 360 × 640 et 1280 × 800, un puis deux buteurs, rien ne part et le dixième but reste.
- **Tâche 24** : faite. Commit `fix(new-match): keep the replacement question open on a double Enter`. Vérification : lint, build, tests (1222 passés, 2 ignorés) ok ; navigateur, à 360 px : double puis triple Entrée, la fenêtre reste ouverte ; Tab mène aux deux boutons ; Échap ferme et rend le focus à « Enregistrer ».
- **Tâche 25** : faite. Commit `fix(live-match): keep the cross off the title of the resume dialog`. Vérification : lint, build, tests (1222 passés, 2 ignorés) ok ; navigateur à 360, 412 et 1280 px : aucun des deux titres ne passe sous la croix.
- **Tâche 26** : faite. Commit `fix(live-match): ignore a double tap that opens the game`. Vérification : lint, build, tests (1225 passés, 2 ignorés) ok ; navigateur, à 360 × 640 et 1280 × 800 : double appui sur « Coup d'envoi » (un puis deux joueurs par équipe), « Annuler le dernier but » (à gauche, au centre, à droite) et « Reprendre », aucun but noté ; un but noté ensuite compte.
- **Tâche 27** : faite. Commit `fix(live-match): say that the server is unreachable on the summary`. Vérification : lint, build, tests (1228 passés, 2 ignorés) ok ; navigateur, hubscore en pause, bilan rechargé : rien au début, l'alerte ensuite (sans défilement à 360 × 640 et 1280 × 800), puis elle disparaît et « Enregistrer » répond quand hubscore repart.
- **Tâche 28** : faite. Commit `fix(live-match): keep an unreadable match on a double Enter`. Vérification : lint, build, tests (1229 passés, 2 ignorés) ok ; navigateur, à 360 × 640 et 1280 × 800 : le focus arrive sur « Annuler », le second Entrée garde la partie et rend le focus au bouton ; Tab puis Entrée abandonne.

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

- **Toutes les tâches** : la suite tourne avec `--pool=vmThreads` et `TZ=UTC` (`currentSeason.test.ts` dans le pool par défaut) ; même isolation par fichier, 1 min 15 s au lieu de 3 min ; `npm test` tel quel est lancé avant de conclure.
- **Toutes les tâches** : les commandes partent de `C:\` avec un C majuscule ; avec `c:\`, vitest est chargé en double et tous les fichiers de test échouent. Défaut de la session, pas du code.
- **Tâche 4** : `settleLiveSend` ne change rien si la partie est déjà en `score-unknown` ; une réponse tardive d'un autre onglet rouvrirait sinon l'envoi en direct après l'envoi du score, au risque d'un doublon. Il retire aussi `isScoreOnly`, et `settleScoreSend` le remet.
- **Tâche 4** : `src/test/setup.ts` (hors carte des fichiers) vide aussi le store après chaque test, sinon la copie en mémoire passe d'un test à l'autre ; un `vi.mock` du store risque de ne pas s'appliquer, car le setup le charge avant.
- **Tâche 4** : si le stockage refuse une écriture alors qu'une version plus ancienne y est, cette version y reste ; l'effacer pourrait perdre toute la partie. Un rechargement ramènerait alors l'ancien état, envoi compris ; l'alerte `isVolatile` demande de ne pas recharger.
- **Tâche 5** : `docs/conventions/api-hooks.md` cite `useCreateLiveMatch` dans l'exception des mutations qui n'attendent pas le rafraîchissement ; il suit la même règle que `useCreateMatch` et la doc serait devenue fausse.
- **Tâche 6** : `LiveMatch` reprend la taille de la partie gardée pendant le rendu ; la composition suivante la conserve donc aussi après un abandon, et la tâche 9 n'a plus à le faire.
- **Tâche 6** : `LiveMatch.test.tsx` est créé dès maintenant pour les tests propres à la page ; la tâche 12 le complète.
- **Tâche 6** : pour une partie illisible, le bouton de renoncement est « Annuler » (« Continuer la partie » serait faux), et l'effacement n'a lieu que si elle est toujours illisible à la confirmation, sinon une partie commencée dans un autre onglet serait perdue.
- **Tâche 6** : panneau fermé avec tous les joueurs choisis → le focus va sur « Coup d'envoi » ; le plan ne le précisait pas.
- **Tâche 6** : `crypto.randomUUID()` n'existe qu'en HTTPS ou sur `localhost` ; le coup d'envoi échoue donc depuis un téléphone sur `http://<ip locale>`. Sans effet en production.
- **Tâche 7** : `src/AppContent.test.tsx` tourne dans le pool de vitest par défaut, car le pool rapide ne charge pas `@ant-design/icons`.
- **Tâche 7** : `useAbandonLiveMatch` est en `.tsx` (il contient du JSX), et le pied de dialogue commun passe dans `src/components/dialog-footer/` au lieu d'une troisième copie.
- **Tâche 7** : `nameLastAction` est ajouté à `liveMatch.ts` pour nommer « Annuler : But de Léa M » sans la minute.
- **Tâche 7** : pendant le choix du fautif, « Quitter » et « Autres actions » restent actifs, alors que le plan ne garde que les deux joueurs et « Annuler » ; rien n'est perdu et on peut toujours sortir.
- **Tâche 7** : les deux limites atteintes à la fois n'affichent que celle des 2 heures, car annuler n'y change rien.
- **Tâche 7** : `100dvh` est un minimum et non une hauteur fixe, pour qu'un écran très bas défile au lieu de couper le contenu. La tenue à 360 × 640 px est calculée, pas encore vue en navigateur.
- **Tâche 8** : pendant l'envoi, le bilan garde l'état d'avant la requête ; le store est déjà en `live-unknown`, ce qui afficherait trop tôt « Pas de réponse claire ».
- **Tâche 8** : l'avertissement « peut-être déjà enregistré au nom du premier compte » vaut aussi pour `live-refused-after-unknown` ; le plan ne cite que `live-unknown`, mais le brief vise tout envoi sans réponse.
- **Tâche 8** : le bilan est limité à 640 px de large, pour garder le nombre de buts près du nom ; alertes, score et colonnes sont partagés avec l'écran de jeu (`game-alert/`, `match-alerts/`, `game-score/`, `team-columns/`).
- **Tâche 10** : si un autre onglet commence une partie alors qu'un bandeau de résultat est déjà affiché sur « Nouveau match », le rappel se place dessous et non dessus ; rien n'est recouvert, l'ordre redevient normal à la visite suivante.
- **Tâche 9** : `useSendLiveMatch` rend `sendingId` au lieu de `isSending` ; une réponse tardive d'une ancienne partie ne bloque pas la nouvelle et ne libère pas son verrou.
- **Tâche 9** : l'échec a une valeur de plus, `refused-after-unknown`, pour que le `message` affiché hors de la page conseille aussi de vérifier l'historique.
- **Tâche 9** : partie abandonnée pendant l'envoi, puis échec → rien n'est affiché, car « La partie est gardée » serait faux.
- **Tâche 9** : un succès dont le corps n'est pas un match (page d'un proxy, par exemple) compte comme « sans réponse claire » ; la partie est gardée et le renvoi donnera `409` si le match existe.
- **Tâche 9** : quitter la page puis y revenir pendant l'envoi montre « Pas de réponse claire » et « Renvoyer » alors que la requête court encore ; un renvoi porte le même identifiant, donc sans doublon.
- **Tâche 11** : un joueur prérempli n'est retiré qu'après un rechargement réussi de la liste depuis l'ouverture, jamais pendant un envoi ni si la case a été remplie à la main.
- **Tâche 11** : dans le rappel, « Abandonner la partie » est inactif pendant l'envoi du score seul ; et abandonner ne vide pas une saisie ordinaire en cours.
- **Tâche 11** : un `200` qui n'est pas un match compte comme sans réponse, comme en tâche 9. Si la partie a changé et que la page est déjà quittée, aucun message, car rien n'est parti.
- **Tâche 11** : l'assertion de `MatchSummary.test.tsx` sur `live-refused` compte maintenant le bouton du score seul, comme la tâche 8 du plan l'annonçait.
- **Tâche 11** (limite connue) : deux onglets envoient le score seul en même temps ; si l'un reste sans réponse puis que l'autre reçoit un refus certain, la partie redevient reprenable, avec un risque de doublon. Le corriger demanderait un champ de plus dans la partie gardée ; cas très rare.
- **Tâche 11** (limite connue) : un score choisi à la main (partie sans vainqueur) n'est pas gardé ; après un envoi sans réponse puis un rechargement, il faut le choisir de nouveau.
- **Tâche 12** : le parcours au clavier a révélé que le focus se perdait après l'enregistrement ; il va maintenant sur le titre « Match en direct ». Le même défaut après un abandon confirmé est inscrit en dette, à confirmer en navigateur.
- **Tâche 12** : `overview.md` et `testing.md` sont aussi mis à jour (store de la partie, dossier `pages/`, setup des tests), car ils n'étaient plus vrais.
- **Retour utilisateur** : les cases des joueurs étaient restées neutres alors que la maquette les montre en vert forêt ; le plan ne citait pas cette couleur. Elles lisent maintenant `--kicker-player-zone-*`, avec un contour jaune pendant le choix du fautif.
- **Retour utilisateur** : revenir par « Nouveau match » ou l'accueil avec une partie gardée ouvre une modale (joueurs, score, « Abandonner » et « Continuer » côte à côte). « Reprendre » et recharger ne demandent rien. Échap et la croix ne perdent rien. Le brief est complété.
- **Retour utilisateur** : sur l'accueil, la carte vert forêt devient « Jouer en direct », sur la même ligne que les deux autres actions, un tiers chacune ; « Saisir un score » (ancien « Enregistrer un nouveau match ») passe en fond clair.
- **Retour utilisateur** : cases des joueurs plus hautes, 96 px au moins (64 px une fois la limite atteinte, où elles sont inactives). La place libre est partagée entre le score et les équipes au lieu de deux moitiés égales : 115 px à 320 × 568, 133 px à 360 × 640 (83 avant), sans défilement.
- **Retour utilisateur** : deux lignes du menu servaient à enregistrer un match. « Match en direct » est retiré du menu ; sur « Nouveau match », le lien devient un bouton, et le fil d'Ariane du direct passe par cette page.
- **Retour utilisateur** : la carte « Jouer en direct » porte le badge « Nouveau » des succès, déplacé dans `src/components/new-badge/`. Il est à retirer à la main (inscrit en dette).
- **Retour utilisateur** : le bouton « Noter un match en direct » semblait ajouté après coup. « Nouveau match » a maintenant deux onglets, « Score final » et « En direct », et les joueurs choisis suivent de l'un à l'autre.
- **Retour utilisateur** : le panneau de choix montre toutes les places du match, une ligne chacune (pointillés si elle est vide, lime animé pour celle en cours). Un appui sur une ligne y mène, sa croix retire le joueur, « Terminé » ferme. Lignes de 36 px au lieu de 44, pour laisser de la place à la liste. Les 4 cases de la page restent.
- **Retour utilisateur** : le panneau prend presque tout l'écran d'un petit téléphone (24 px laissés en haut, 720 px au plus).
- **Retour utilisateur** : dans la modale de partie en cours, « Abandonner » se lisait comme « annuler ». Les choix sont maintenant « Supprimer » et « Reprendre », et le contenu prend toute la largeur (icône retirée).
- **Retour utilisateur** : espacements de « Nouveau match » et de la composition revus selon la loi de proximité : 8 px dans un groupe, 16 px entre deux groupes d'une carte, 24 px entre les cartes et les sections. La marge d'antd sous chaque champ laissait plus de vide dans une carte (32 px) qu'entre les deux (16 px). Une erreur agrandit maintenant la carte au lieu de remplir une place réservée.
- **Retour utilisateur** : le bouton d'échange des postes montre deux flèches opposées au lieu d'une flèche double.
- **Tâches 13 à 16** : faites dans la conversation et non par un sous-agent chacune ; elles sont petites et se suivent dans les mêmes fichiers.
- **Tâche 13** : la fenêtre est dans un fichier à part, `useAskReplacesLiveMatch.tsx`, comme celle du match similaire ; `useSubmitMatch` reçoit la partie entière au lieu de son identifiant, pour comparer les joueurs.
- **Tâche 13** : aucun bouton n'a le focus à l'ouverture de la fenêtre, sinon un double appui sur Entrée répondrait à la question.
- **Tâche 13** : des équipes inversées (A et B échangées) comptent comme des joueurs différents, comme l'écrit le plan ; la question est alors posée.
- **Tâche 15** : « Joueur introuvable » apparaît à l'appui sur « Coup d'envoi », comme « Veuillez choisir un joueur », et non dès l'échec de la liste.
- **Tâche 16** : une suite lancée en trois parts simultanées, avec lint et build, a dépassé le délai de deux tests (`NewMatch.scoreOnly.test.tsx`, `TeamCard.test.tsx`) ; la même suite lancée seule passe. Cause probable : machine surchargée.
- **Retour utilisateur** : `NewMatch.scoreOnly.test.tsx` prépare les styles d'antd dans un `beforeAll`, comme les fichiers voisins ; son premier test ne porte plus ce coût, qui l'avait mené à la limite des 15 s.
- **Tâches 17 à 22** : faites dans la conversation et non par un sous-agent chacune, comme les tâches 13 à 16.
- **Tâche 17** : les trois `npm test` sont lancés l'un après l'autre, chacun en deux parts simultanées (`--shard`, 7 workers au total, comme par défaut) ; même configuration, mêmes tests.
- **Tâche 17** : `handlePanelClosed`, dans les deux pages, lit aussi la taille dans le formulaire ; il choisit le champ qui reçoit le focus et avait le même retard.
- **Tâche 18** : corrige la décision « Tâche 13 : aucun bouton n'a le focus », qui était fausse ; antd remplace `autoFocusButton: null` par le bouton principal.
- **Tâches 18 à 22** : la suite tourne en deux parts simultanées (7 workers au total) : pool rapide `vmThreads`, et pool par défaut pour `AppContent.test.tsx` et `currentSeason.test.ts` ; lint et build passent avant, pas en même temps que les tests.
- **Tâche 19** : la saisie reprend le score de la partie dans tous les cas où elle est encore gardée avec `isScoreOnly`, donc aussi avant tout envoi du score seul ; c'est ce que fait un rechargement.
- **Tâche 21** : un renouvellement encore en cours à la fin de `logout` n'est pas attendu ; `AccountMenu` recharge la page aussitôt, ce qui l'interrompt dans cet onglet.
- **Tâches 23 à 25** : faites dans la conversation et non par un sous-agent chacune, comme les tâches 13 à 22.
- **Tâche 23** : la garde est posée une seule fois, sur le groupe des boutons du bas (`onClickCapture`), et non dans chaque bouton ; un bouton ajouté plus tard est donc protégé aussi. Le lien « Historique » l'est également.
- **Tâche 23** : un test de plus que le plan, pour « Se connecter » sans connexion ; c'est le troisième bouton que le plan cite.
- **Tâche 24** : le texte de la fenêtre devient un composant, `components/replacement-question/`, que le plan ne prévoyait pas. Il prend le focus dans un minuteur, comme les boutons d'antd : la fenêtre doit d'abord retenir l'élément qui avait le focus, pour le lui rendre à la fermeture.
- **Tâche 24** : vérifiée dans le navigateur sans compte, avec un code d'accès factice et sans rien envoyer. La session `admin` avait été refusée au renouvellement, pendant une série de rechargements ; pas reproduit ni cherché plus loin.
- **Tâche 24** : la suite tourne en trois parts simultanées (7 workers au total), en UTC, après lint et build.
- **Tâche 25** : « Ce match remplace-t-il la partie en direct ? » avait le même défaut à 412 px (titre jusqu'à 373 px, croix dès 360 px). Le style est donc partagé, dans `src/components/dialog-title/`, au lieu de `src/hooks/useOpenLiveMatch.style.tsx`.
- **Tâches 26 à 28** : faites dans la conversation et non par un sous-agent chacune, comme les tâches 13 à 25.
- **Tâche 26** : la garde couvre toute action des deux colonnes, donc aussi l'échange des postes et « Contre son camp », que le second appui atteignait à 360 px.
- **Tâche 27** : l'alerte n'a pas de bouton « Réessayer », contrairement à `WithProtectionRoute` ; les nouveaux essais sont automatiques, et le bilan a déjà ses propres boutons.

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code : aucun.

## Bilan

- **Jouer et garder** : `/live-match` permet de choisir les joueurs, de noter la partie en plein écran, de corriger et de voir
  le bilan. La partie survit à un rechargement et se partage entre onglets.
- **Envoyer** : un seul match enregistré, avec une conduite pour chaque réponse du serveur ; à défaut, le score seul passe par
  « Nouveau match » prérempli. Un rappel s'affiche sur l'accueil et « Nouveau match ».
- **Taille** : environ 3 000 lignes ajoutées hors tests, contre 1 500 à 2 000 estimées au plan.
- **Corrections après la première vérification** (tâches 13 à 16) : les quatre constats de [4-verification.md](4-verification.md) sont
  corrigés, chacun avec un test qui échouait avant.
- **Corrections après la deuxième vérification** (tâches 17 à 22) : les six problèmes A à F sont corrigés. A à E ont chacun un test qui
  échouait avant ; F (media queries) est un changement de style, sans test.
- **Corrections après la troisième vérification** (tâches 23 à 25) : les problèmes G, H et I sont corrigés, et revus dans le navigateur. G et H
  ont chacun un test qui échouait avant ; I est un changement de style, sans test.

À regarder en priorité à la prochaine vérification :

1. **Envoi après une reconnexion** : se déconnecter pendant une partie, noter un but, se reconnecter, enregistrer. Toujours pas refait en
   navigateur.
2. **Double appui sur le dixième but** : revu sur les quatre cases, à 360 × 640 et 1280 × 800, avec un puis deux buteurs. Pas sur un vrai téléphone.
3. **Double appui sur « Annuler le dernier but »** : on revient au jeu, et le second appui peut tomber sur la case d'un joueur, donc noter un but.
   Vu une fois, sans effet, à 360 px. Le brief veut qu'aucun toucher ne soit ignoré pendant le jeu (Q17) ; rien n'est changé.
4. **Les deux fenêtres des tâches 24 et 25** : vues en thème sombre seulement.
5. **Session refusée** pendant une série de rechargements (décision de la tâche 24) : à surveiller si cela se reproduit.
6. **Tests** : lancer `npm test` sans autre commande lourde à côté ; une machine surchargée peut faire dépasser un délai.
7. **Jamais refait en navigateur** : la tâche 21, prouvée par test seulement.
