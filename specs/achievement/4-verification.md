# Rapport de vérification : Succès sur la fiche joueur

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...580ef11`

Deuxième vérification, après la réouverture du 2026-12-13 (tâches 19 à 22). Toutes les étapes sont refaites sur le
nouveau code. Depuis la première vérification (`792e615`), seuls la section, la carte, le détail, le squelette et le
badge de rareté ont changé : hooks, mutations et `Player.tsx` sont identiques (`git diff --stat 792e615..HEAD`).

## Verdict

Prêt après la checklist ci-dessous. Tous les critères vérifiables sans compte sont tenus ; le constat 2 de la revue
est corrigé ici (`580ef11`), les constats 1, 3 et 4 sont reportés en dette par choix de l'utilisateur. Restent les
parcours connectés (`USER`, `MODERATOR`, `ADMIN`) et, si le front part avant le backend, le contrôle en production.

## Preuves automatiques

| Commande        | Résultat (`b7273c7`, puis `580ef11` après la correction du constat 2)                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`  | exit 0, **0 erreur**, 32 avertissements, dont 13 dans les fichiers de la branche : 10 `quotes` (chaînes avec apostrophe) et 3 `no-unused-vars` (faux positifs), déjà en dette |
| `npm run build` | exit 0 (`tsc -b` + `vite build`, seul l'avertissement habituel de taille de chunk)                                                                                            |
| `npm test`      | exit 0, 17 fichiers, **229** puis **230 tests passés**, 0 échec, 2 `skip` déjà présents sur `dev` (`returnTo`, `quarterChanges`)                                              |

## Critères d'acceptation

Conditions réelles : API du worktree hubscore `feat-achievement` (8080, Docker), front de ce worktree sur 5173,
navigateur Orca **sans session** (« Se connecter » affiché), le 2026-12-13. Le seed a été reconstruit depuis la
première vérification : les dates citées par le brief (04/04/2026) ont bougé, chaque fiche est comparée à la réponse
de l'endpoint.

| Critère du brief                                                                   | Preuve                                                                                                                                                                                                                                                                                                                                                                       | Statut                               |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Section entre les cartes et la courbe, 7 succès, plus avancés d'abord, couleurs    | Tests `ACHIEVEMENT_CATALOG`, `sortByLevel`, `getRarityColor`. Réel : Hamilton (Sommet d'ELO 8, puis les trois niveaux 4 dans l'ordre de l'API, puis les podiums ; champion 1 / 2, top 2 et top 3 2 / 3), Zidane, Sarkozy, John Doe comparés à l'API ; or, violet et gris lisibles en thèmes sombre et clair                                                                  | ok                                   |
| Dates `jj/mm/aaaa` à l'heure de Paris, podiums compris                             | Tests `formatAchievementDate` (0, 3, 6 décimales, changements de jour en heure d'été et d'hiver). Réel : Hamilton champion, top 2 et top 3 au 01/07/2026 ; Sommet d'ELO 1 550 et 1 600 au 06/04/2026 dans le détail (même jour dans l'API)                                                                                                                                   | ok                                   |
| Progression « valeur / prochain seuil » et barre ; niveau maximal dit              | Tests (progression depuis le dernier seuil, valeur au seuil exact, niveau maximal, `levelText` des trois cas). Réel : Sarkozy 22 / 25 victoires, Hamilton top 2 à 2 / 3. Aucun joueur du seed au niveau maximal                                                                                                                                                              | ok                                   |
| Ex æquo comme l'API les donne                                                      | Test `shows the podium achievements of a tied champion as the API gives them`                                                                                                                                                                                                                                                                                                | ok                                   |
| Aucun seuil codé en dur                                                            | Tests à seuils fictifs ; aucune constante de seuil dans `AchievementSection.utils.tsx` ; le squelette prend la taille du catalogue, pas des seuils                                                                                                                                                                                                                           | ok                                   |
| Sommet d'ELO sans valeur ; au niveau 0 avec valeur, sans barre                     | Tests `ELO peak`. Réel : Lou de Saint-Croix « Non obtenu » sans valeur ; John Doe « Non obtenu », 1 464 / 1 550, seule carte sans barre                                                                                                                                                                                                                                      | ok                                   |
| Joueur sans succès : « Aucun succès obtenu pour l'instant », cartes « Non obtenu » | Test de composant. Réel : Lou de Saint-Croix, Elise Belleplace, Colin Dalaska                                                                                                                                                                                                                                                                                                | ok                                   |
| Joueur sans match : pas de plantage, « — » et « ??? »                              | Tests `getStatsSummary`. Réel : Elise Belleplace et Colin Dalaska (« — » deux fois, « ??? » deux fois, catalogue à 0, états vides de la courbe, de l'historique, de Partenaires et d'Adversaires)                                                                                                                                                                            | ok                                   |
| « Saison » = saison en cours, sinon « — » et « ??? »                               | Tests `findSeasonStats`. Réel : Lou de Saint-Croix « — » ; Hamilton 77 % ; Sarkozy « ??? » en ELO de saison                                                                                                                                                                                                                                                                  | ok                                   |
| Saison en cours en UTC, y compris quand Paris a changé de trimestre                | Tests de frontière, rejoués sous `Europe/Paris` (`getCurrentSeason under Europe/Paris`)                                                                                                                                                                                                                                                                                      | ok                                   |
| Détail au clic et au clavier, tous les niveaux                                     | Tests de composant, dont celui de la tâche 20 (`fireEvent.keyDown` renvoie `false`). Réel : Espace sur la carte « Habitué », page non défilée (`scrollY` 0 avant et après) ; clic sur « Libertin » et « Vers l'infini… » ; fermeture par Échap, « Fermer » et clic à côté, focus rendu à la carte ; 9 niveaux d'Habitué avec seuil, date ou « Non obtenu », part des joueurs | ok                                   |
| Match par code d'accès qui franchit un seuil : fiche à jour sans rechargement      | Preuve de la première vérification reprise, choix de l'utilisateur : match `PUBLIC` qui donne à Marie Blachère son 3e partenaire, Libertin niveau 1 daté du jour sans rechargement, puis `make rebuild`. Hooks, mutations et `Player.tsx` inchangés depuis (`792e615..HEAD`) ; aucune écriture dans la base cette fois                                                       | ok (preuve reprise)                  |
| Invalidations après match, suppression, recalcul                                   | Revue indépendante : `matchKeys.all`, `statsKeys.all`, succès des joueurs du match ou de tous ; aucune clé écrite à la main, clés complètes. Hors périmètre, la page « Mathématiques » n'est pas invalidée (constat 4, en dette)                                                                                                                                             | ok                                   |
| Même parcours pour un match enregistré connecté                                    | Pas de session dans le navigateur                                                                                                                                                                                                                                                                                                                                            | non vérifié : checklist              |
| Suppression d'un match et recalcul de l'ELO (admin) ; échec du recalcul            | Échec : `Logged.tsx` (`onError` → « Impossible de recalculer l'ELO »), inchangé depuis `792e615`. Le parcours admin demande une session admin                                                                                                                                                                                                                                | ok (échec) ; non vérifié : checklist |
| Lecture des succès en `401` / `404` : section absente, personne déconnecté         | Tests du tri des erreurs et de composant (`renders nothing on a 401/404 response`). Réel, simulé dans la page (route absente → `401` anonyme) : section absente, **une seule requête**, fiche utilisable, URL inchangée, « Se connecter » toujours affiché                                                                                                                   | ok                                   |
| Autre échec : « Impossible de charger les succès » et « Réessayer »                | Tests. Réel, simulé dans la page (`400`) : 4 essais (à 0, 1, 3 et 7 s), puis l'erreur dans la section seule, le reste de la fiche affiché ; « Réessayer » relance et affiche les succès                                                                                                                                                                                      | ok                                   |
| UUID bien formé mais inconnu : erreur et « Réessayer »                             | Réel : `00000000-…` → « Impossible de charger la fiche du joueur » et « Réessayer » après 7 s                                                                                                                                                                                                                                                                                | ok                                   |
| Lien piégé ou identifiant invalide : page introuvable sans appel à l'API           | Tests `isPlayerId`. Réel : lien piégé (chargement direct), UUID en majuscules, `not-a-uuid`, UUID suivi d'un caractère → « Page introuvable », **aucun appel** à l'API (entrées `performance` filtrées sur 8080)                                                                                                                                                             | ok                                   |
| Sous-titre « Partenaires »                                                         | Réel : « Au moins 5 matchs ensemble, du + au - performant »                                                                                                                                                                                                                                                                                                                  | ok                                   |
| « Joueur créé »                                                                    | Diff de `CreatePlayer.tsx`                                                                                                                                                                                                                                                                                                                                                   | ok                                   |
| Un visiteur anonyme voit les succès                                                | Réel, sans session                                                                                                                                                                                                                                                                                                                                                           | ok                                   |
| Vérification du profil (thèmes, mobile, chargement, vide, navigation)              | Voir la section suivante : tout est conforme, sauf le saut de 7,2 px du squelette mobile, reporté en dette P3 (choix de l'utilisateur)                                                                                                                                                                                                                                       | ok ; écart mobile en dette           |
| Dette et doc à jour                                                                | Lignes P1 soldées et ajoutées comme prévu par le brief ; voir « Dette et documentation »                                                                                                                                                                                                                                                                                     | ok                                   |
| Lint, build, tests ; CI de la PR verte                                             | Preuves ci-dessus ; pas encore de PR                                                                                                                                                                                                                                                                                                                                         | ok ; CI non vérifiée                 |

**Tests de logique** : chaque tâche de logique du plan a son test colocalisé, avec de vraies valeurs attendues
(`currentSeason`, `apiError`, `gridColumns`, `Player.utils`, `AchievementSection.utils`). Les tests ajoutés par les
corrections échouent quand la logique casse : journal pour les tâches 20 à 22, et contrôles refaits dans cette phase
(« Non obtenu » modifié dans `toAchievementViews` → 1 échec ; `visibility: hidden` retiré des lignes du squelette →
1 échec ; fichiers restaurés, 103 tests verts).

## Revue de code

Revue indépendante par un sous-agent (contexte neuf), sur `origin/dev...b7273c7`. Chaque constat est relu dans le
code. Aucun interdit du profil dans le nouveau code ; les 5 points de vigilance du plan sont tenus (relecture et
tests, et en conditions réelles pour 1 à 3).

- **Corrigé** : constat 2 (à améliorer). La fenêtre de détail était rendue dans le corps de la section : une
  relecture en échec (données gardées par TanStack, erreur affichée) la démontait et perdait le focus, puis un
  « Réessayer » réussi la rouvrait seule. Elle est rendue à côté du corps, commit `580ef11`. Preuve : le nouveau test
  `keeps the detail open when a refetch fails with the data still cached` échoue avant la correction (fenêtre
  introuvable) et passe après ; en conditions réelles, fenêtre « Cible à abattre » ouverte, relecture forcée en `400`
  (4 essais) : l'erreur remplace la grille derrière la fenêtre, qui reste ouverte avec le focus ; fermée puis
  « Réessayer » : pas de réouverture. Le focus revient alors sur `body`, la carte d'origine n'existant plus pendant
  l'erreur.
- **Reportés en dette** (choix de l'utilisateur) : constat 1 (squelette mobile, saut de 7,2 px, P3), constat 3 (teinte
  de rareté recopiée dans la carte et le détail, P3), constat 4 (page « Mathématiques » jamais invalidée après une
  mutation, antérieur à la branche, P2).
- **Réserves de la revue, sans action** : un `401` / `404` sur une relecture après un premier chargement réussi
  (jeton révoqué) masque toute la section, fenêtre comprise : très rare, et conforme au brief (section masquée).

## Vérification en conditions réelles

| Vérification            | Résultat                                                                                                                                                                                                                                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thème sombre et clair   | ok à 1280 px (sombre et clair) et 390 px (sombre) : couleurs de rareté, cartes atténuées du niveau 0, pastille « Nouveau », fenêtre de détail et marqueurs de niveau (`RarityBadge` déplacé) lisibles                                                                                                                                   |
| Largeur mobile (390 px) | ok : quatre lignes compactes de 68,2 px, « Voir les 3 autres succès », ni date ni badge, largeur du document 390 px ; fenêtre de détail à 16 px de marge, aucun débordement (`scrollWidth` = `clientWidth`)                                                                                                                             |
| Chargement              | seule la lecture des succès retardée dans la page, navigation sans rechargement : **328,4 px** en chargement et chargée à 1280 px (3 colonnes, bouton réservé), **284,4 px** des deux côtés à 1600 px (4 colonnes, 7 cartes, pas de bouton). À 390 px : 400 px en chargement, 392,8 px chargée, **saut de 7,2 px**, reporté en dette P3 |
| Vide et erreurs         | ok : « Aucun succès obtenu pour l'instant », section masquée sur `401`, erreur avec « Réessayer » sur `400` (simulés dans la page), erreur de fiche sur UUID inconnu ; après `580ef11`, relecture en échec avec la fenêtre ouverte (voir la revue)                                                                                      |
| Navigation              | ok : fil d'Ariane « Accueil / Joueur », lien partenaire vers Zidane dans le même document (succès de Zidane dans l'ordre de l'API), retour arrière, rechargement sur l'URL ; aucune entrée de menu pour la fiche, comme avant                                                                                                           |
| Console                 | seulement des avertissements antérieurs à la branche : prop `ismobile` transmise au DOM (déjà en dette), `Card size="default"` et `List` dépréciés d'antd hors du code de la feature                                                                                                                                                    |

## À faire par l'utilisateur

- [ ] **USER** (session du seed, identity server local 8081) : enregistrer un match connecté qui franchit un seuil,
      sans y jouer ; revenir sur la fiche d'un joueur du match sans recharger : succès et stats à jour. Pas de bouton
      de suppression de match ni de recalcul.
- [ ] **MODERATOR** : comme `USER` ; aucun bouton de recalcul dans le menu du compte.
- [ ] **ADMIN** : supprimer un match récent, puis ouvrir la fiche d'un joueur de ce match : succès et stats à jour ;
      lancer le recalcul de l'ELO : message « Recalcul de l'ELO effectué ». Puis `make rebuild` dans le worktree
      hubscore.
- [ ] **Production, si le front part avant le backend** : ouvrir une fiche joueur en anonyme puis connecté : pas de
      section « Succès », pas d'erreur, pas de déconnexion ni de redirection.

## Dette et documentation

- **Raccourcis** : aucun `shortcut:` dans le code ni dans le journal.
- **Ajouté à `docs/tech-debt.md`** :
    - P2 : données de la page « Mathématiques » hors des fabriques de clés, jamais invalidées après une mutation
      (constat 4, antérieur à la branche ; la branche avait retiré l'avertissement de `api-hooks.md`) ;
    - P3 : saut de 7,2 px du squelette mobile des succès (constat 1) ;
    - P3 : teinte de rareté recopiée dans la carte et le panneau du détail (constat 3).
- **Déjà dans `docs/tech-debt.md`** (première vérification) : redirection relative de la fiche à l'identifiant
  invalide (P1, constatée à nouveau : URL `/player/<id>/*`), écart accepté de l'échec du recalcul (P2), règle
  `no-unused-vars` (Outillage), lignes ajoutées par le brief (dates au fuseau du navigateur, saison en UTC, filet
  d'erreur de rendu, `rank` déclaré à tort). Les 10 avertissements `quotes` relèvent de la ligne « Outillage » du
  conflit ESLint/Prettier.
- **Retiré de `docs/tech-debt.md`** : invalidations après les mutations, spinner sans fin et identifiant non vérifié
  de la fiche, échec muet du recalcul (soldés par la branche).
- **Doc** : `docs/conventions/styling.md` liste `RarityBadge` dans ses « Fichiers clés » (tâche 19) ; le satellite
  `AchievementCard.skeleton.tsx` suit `project-structure.md`, déjà documenté. Le reste de l'étape « Documenter » était
  couvert à la première vérification. Aucune variable d'environnement ajoutée. Tous les fichiers de `docs/` touchés
  restent sous 200 lignes (le plus long : `docs/glossary.md`, 155).
