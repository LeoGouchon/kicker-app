# Rapport de vérification : Succès sur la fiche joueur

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...792e615`

## Verdict

Bloqué : le constat 4 de la revue (un sous-composant importe le `.style.tsx` de sa section, interdit par
`docs/conventions/styling.md`) demande une correction sur 4 fichiers, trop large pour cette phase. L'utilisateur a
aussi choisi de corriger les constats 5 et 6 et le reste du saut de mise en page du squelette plutôt que de les
reporter en dette. Tâches 19 à 22 ajoutées au plan (section « Corrections après vérification »), journal repassé
`en cours`. Tout le reste est vérifié : la prochaine vérification refait toutes les étapes sur le nouveau code.

## Preuves automatiques

| Commande        | Résultat                                                                                                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`  | `b488db2` puis `792e615` : exit 0, **0 erreur**, 32 avertissements, dont 13 ajoutés par la branche : 10 `quotes` (chaînes avec apostrophe) et 3 `no-unused-vars` (faux positifs), tous en dette |
| `npm run build` | `b488db2` puis `792e615` : exit 0 (`tsc -b` + `vite build`, seul l'avertissement habituel de taille de chunk)                                                                                   |
| `npm test`      | `b488db2` puis `792e615` : exit 0, 17 fichiers, **227 tests passés**, 0 échec, 2 `skip` déjà présents sur `dev` (`returnTo`, `quarterChanges`)                                                  |

## Critères d'acceptation

Conditions réelles : API du worktree hubscore `feat-achievement` (8080), front sur 5173, navigateur Orca **sans
session** (« Se connecter » affiché), le 2026-12-13.

| Critère du brief                                                                   | Preuve                                                                                                                                                                                                                                                                                                                          | Statut                               |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Section entre les cartes et la courbe, 7 succès, plus avancés d'abord, couleurs    | Tests `ACHIEVEMENT_CATALOG`, `sortByLevel`, `getRarityColor`. Réel : Hamilton (Sommet d'ELO 8, puis trois niveaux 4 dans l'ordre de l'API, puis les podiums ; champion 1 / 2, top 2 et top 3 2 / 3), Zidane et Sarkozy comparés à l'API ; or, violet et gris lisibles en thèmes sombre et clair                                 | ok                                   |
| Dates `jj/mm/aaaa` à l'heure de Paris, podiums compris                             | Tests `formatAchievementDate` (0, 3, 6 décimales, changements de jour en heure d'été et d'hiver). Réel : Hamilton champion, top 2 et top 3 au 01/07/2026 ; Sommet d'ELO 1 550 et 1 600 au 04/04/2026 dans le détail                                                                                                             | ok                                   |
| Progression « valeur / prochain seuil » et barre ; niveau maximal dit              | Tests (progression depuis le dernier seuil, valeur au seuil exact, niveau maximal). Réel : Sarkozy 22 / 25 victoires, Hamilton top 2 à 2 / 3. Aucun joueur du seed au niveau maximal                                                                                                                                            | ok                                   |
| Ex æquo comme l'API les donne                                                      | Test `shows the podium achievements of a tied champion as the API gives them`                                                                                                                                                                                                                                                   | ok                                   |
| Aucun seuil codé en dur                                                            | Tests à seuils fictifs ; relecture de `AchievementSection.utils.tsx` (aucune constante de seuil, seulement des calculs de pourcentage)                                                                                                                                                                                          | ok                                   |
| Sommet d'ELO sans valeur ; au niveau 0 avec valeur, sans barre                     | Tests `ELO peak`. Réel : Lou de Saint-Croix « Non obtenu » sans valeur ; John Doe « Non obtenu », 1 464 / 1 550, aucune barre (les autres cartes en ont une)                                                                                                                                                                    | ok                                   |
| Joueur sans succès : « Aucun succès obtenu pour l'instant », cartes « Non obtenu » | Test de composant. Réel : Lou de Saint-Croix, Elise Belleplace, Marie Blachère avant le match de test                                                                                                                                                                                                                           | ok                                   |
| Joueur sans match : pas de plantage, « — » et « ??? »                              | Tests `getStatsSummary`. Réel : Elise Belleplace et Colin Dalaska (après `make rebuild`)                                                                                                                                                                                                                                        | ok                                   |
| « Saison » = saison en cours, sinon « — » et « ??? »                               | Tests `findSeasonStats`. Réel : Lou de Saint-Croix, Lahad Miqloo, Adiboo Padidé « — » ; Hamilton 77 %                                                                                                                                                                                                                           | ok                                   |
| Saison en cours en UTC, y compris quand Paris a changé de trimestre                | Tests de frontière, rejoués sous `Europe/Paris`                                                                                                                                                                                                                                                                                 | ok                                   |
| Détail au clic et au clavier, tous les niveaux                                     | Tests de composant. Réel : Espace sur une carte (page non défilée), clic sur « Médaillé » ; fermeture par Échap, « Fermer » et clic à côté, focus rendu à la carte ; 11 niveaux du Sommet d'ELO avec seuil, date ou « Non obtenu », part des joueurs                                                                            | ok                                   |
| Match par code d'accès qui franchit un seuil : fiche à jour sans rechargement      | Réel : le 10e match de Niki Lauda était déjà en base, donc 2 contre 2 par le code `PUBLIC` donnant à Marie Blachère son 3e partenaire ; retour sur sa fiche dans le même document : Libertin niveau 1 daté du 13/12/2026, pastille « Nouveau », phrase « aucun succès » disparue. Puis `make rebuild` (accord de l'utilisateur) | ok                                   |
| Invalidations après match, suppression, recalcul                                   | Relecture de la revue indépendante (point de vigilance 6) : `matchKeys.all`, `statsKeys.all`, succès des joueurs du match ou de tous ; plus aucune clé écrite à la main                                                                                                                                                         | ok                                   |
| Même parcours pour un match enregistré connecté                                    | Pas de session dans le navigateur                                                                                                                                                                                                                                                                                               | non vérifié : checklist              |
| Suppression d'un match et recalcul de l'ELO (admin) ; échec du recalcul            | Échec : relecture de `Logged.tsx` (`onError` → « Impossible de recalculer l'ELO »). Le parcours admin demande une session admin                                                                                                                                                                                                 | ok (échec) ; non vérifié : checklist |
| Lecture des succès en `401` / `404` : section absente, personne déconnecté         | Tests du tri des erreurs et de composant. Réel, simulé dans la page (route absente → `401` anonyme) : section absente, une seule requête, fiche utilisable, aucune redirection. Relecture : `skipAuthRefresh` court-circuite renouvellement et déconnexion, y compris sur « Réessayer »                                         | ok                                   |
| Autre échec : « Impossible de charger les succès » et « Réessayer »                | Tests. Réel, simulé dans la page (`400`) : 4 essais, puis l'erreur dans la section seule ; « Réessayer » relance                                                                                                                                                                                                                | ok                                   |
| UUID bien formé mais inconnu : erreur et « Réessayer »                             | Réel : `00000000-…` → « Impossible de charger la fiche du joueur » et « Réessayer » après 7 s                                                                                                                                                                                                                                   | ok                                   |
| Lien piégé ou identifiant invalide : page introuvable sans appel à l'API           | Tests `isPlayerId`. Réel : lien piégé, UUID en majuscules, `not-a-uuid`, UUID suivi d'un caractère → page introuvable, aucun appel à l'API                                                                                                                                                                                      | ok                                   |
| Sous-titre « Partenaires »                                                         | Réel : « Au moins 5 matchs ensemble, du + au - performant »                                                                                                                                                                                                                                                                     | ok                                   |
| « Joueur créé »                                                                    | Relecture du diff de `CreatePlayer.tsx`                                                                                                                                                                                                                                                                                         | ok                                   |
| Un visiteur anonyme voit les succès                                                | Réel, sans session                                                                                                                                                                                                                                                                                                              | ok                                   |
| Vérification du profil (thèmes, mobile, chargement, vide, navigation)              | Voir la section suivante : tout est conforme sauf le saut de mise en page du squelette desktop, réduit (`792e615`) mais pas annulé                                                                                                                                                                                              | échec partiel : tâche 22             |
| Dette et doc à jour                                                                | Lignes P1 soldées et ajoutées comme prévu par le brief ; compléments de cette vérification ci-dessous                                                                                                                                                                                                                           | ok                                   |
| Lint, build, tests ; CI de la PR verte                                             | Preuves ci-dessus ; pas encore de PR                                                                                                                                                                                                                                                                                            | ok ; CI non vérifiée                 |

**Tests de logique** : chaque tâche de logique du plan a son test colocalisé, avec de vraies valeurs attendues
(`currentSeason`, `apiError`, `gridColumns`, `Player.utils`, `AchievementSection.utils`). Seule faiblesse trouvée : le
test de la touche Espace ne voit pas le `preventDefault` (constat 5, tâche 20).

## Revue de code

Revue indépendante par un sous-agent (contexte neuf), chaque constat relu dans le code.

- **Corrigés** :
    - constat 2 : l'infobulle de la pastille disait « Palier débloqué… », terme à éviter du glossaire → « Niveau
      obtenu ces 7 derniers jours », commit `1908010`, tests de la carte verts (13) ;
    - constat 3 : `docs/process/add-a-page.md` citait `uuidRegex`, supprimé par la branche → exemple `isPlayerId` et
      regex ancrée, commit `451e0b0` ;
    - constat de la vérification réelle : le squelette desktop (cartes de 166 px contre 116 px) faisait sauter la
      section de 56 px (3 colonnes) à 92 px (4 colonnes) au chargement → trois lignes de squelette, saut ramené à 8 et
      36 px, commit `792e615`, mesuré dans le navigateur ; le reste fait l'objet de la tâche 22.
- **Écarté** : constat 1 (la fenêtre de détail se viderait pendant son animation de fermeture). Observé dans le
  navigateur : le titre et le contenu restent affichés jusqu'à la fin de l'animation (texte présent à 70 % puis 4 %
  d'opacité). Pas de flash.
- **Rouverts en tâches de correction** (choix de l'utilisateur) : constat 4 (badge de rareté importé depuis le
  `.style.tsx` de la section → tâche 19), constat 5 (test Espace → tâche 20), constat 6 (texte du niveau et couleur de
  barre écrits deux fois → tâche 21), reste du saut du squelette (tâche 22).
- **Reporté en dette** : constat 7 (avertissements `no-unused-vars`).
- **Points de vigilance du plan** : les 5 sont tenus (relecture, tests, et en conditions réelles pour 1 à 3).
  Réserves de la revue, sans action : la lecture des stats de la fiche n'a pas `skipAuthRefresh` (dette P1 existante
  « 401 non rafraîchissable ») ; le recalcul n'invalide pas les matchs (décision du plan) ; un `unlockedRatio` absent
  afficherait « NaN % » (le contrat hubscore le garantit, même branche que l'endpoint).

## Vérification en conditions réelles

| Vérification            | Résultat                                                                                                                                                                                                                   |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thème sombre et clair   | ok à 1280 px et 390 px : couleurs de rareté, cartes atténuées du niveau 0, fenêtre de détail lisibles                                                                                                                      |
| Largeur mobile (390 px) | ok : quatre lignes compactes de 68 px, « Voir les 3 autres succès », ni date ni badge, largeur du document 390 px ; fenêtre de détail à 16 px de marge, rien de coupé                                                      |
| Chargement              | échec partiel : squelette à la forme de la grille, mais saut de 8 px (3 colonnes) et 36 px (4 colonnes) à l'arrivée des succès, après `792e615` (tâche 22) ; lignes compactes non remesurées (70 px pour 68 px au journal) |
| Vide et erreurs         | ok : « Aucun succès obtenu pour l'instant », section masquée sur `401`, erreur avec « Réessayer » sur `400` (simulés dans la page), erreur de fiche sur UUID inconnu                                                       |
| Navigation              | ok : fil d'Ariane « Accueil / Joueur », lien partenaire vers une autre fiche (succès du nouveau joueur), retour arrière, rechargement sur l'URL ; aucune entrée de menu pour la fiche, comme avant                         |
| Page introuvable        | ok pour l'absence d'appel ; préexistant, reporté en dette : l'URL devient `/player/<id>/*` et le bouton retour reste piégé                                                                                                 |
| Données de test         | un match `PUBLIC` (Marie Blachère et John Doe contre Julia Gelato et Paul Lefevre, 10-5), effacé par `make rebuild` dans le worktree hubscore ; base revenue au seed (Marie Blachère 2 matchs, Niki Lauda 9)               |

## À faire par l'utilisateur

À la prochaine vérification, après les tâches 19 à 22 :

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

- **Ajouté à `docs/tech-debt.md`** :
    - P1 : redirection relative de la fiche à l'identifiant invalide (URL `/player/<id>/*`, bouton retour piégé),
      préexistante ;
    - P2 : écart accepté de l'échec du recalcul (texte fixe sans message de l'API, messages hubscore en anglais) ;
    - Outillage : règle de base `no-unused-vars` qui signale les noms de paramètres des types de fonction.
- **Retiré de `docs/tech-debt.md`** : rien de plus que les lignes déjà soldées par la branche (invalidations, spinner
  et identifiant de la fiche, échec muet du recalcul).
- **Doc mise à jour** : `docs/process/add-a-page.md` (validation d'un paramètre d'URL). Le reste de l'étape
  « Documenter » est couvert par la branche : conventions, architecture, glossaire, sommaires. Aucune variable
  d'environnement ajoutée. Tous les fichiers de `docs/` touchés restent sous 200 lignes.
