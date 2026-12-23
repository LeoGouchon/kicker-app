# Rapport de vérification : ergonomie de l'enregistrement d'un match

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...3efc4b2`. Seconde vérification, après les corrections des tâches 10 à 16 ; toutes les
  preuves ont été refaites.

## Verdict

Bloqué : l'utilisateur a choisi de corriger trois améliorations avant la PR. Tâches créées dans [2-plan.md](2-plan.md), section
« Corrections après la seconde vérification » : constat 1 → tâche 17, 2 → 18, 3 → 19. Les sept constats de la première
vérification sont corrigés et aucun bug bloquant n'a été trouvé.

## Preuves automatiques

| Commande        | Résultat                                           |
| --------------- | -------------------------------------------------- |
| `npm run lint`  | 0 erreur, 72 avertissements                        |
| `npm run build` | exit 0                                             |
| `npm test`      | 0 échec : 701 tests passés, 2 ignorés, 53 fichiers |

## Critères d'acceptation

« Navigateur » = Edge sans interface, sans connexion. Sauf mention contraire, l'API est simulée ; « API locale » = vraies
lectures sur les services locaux.

| Critère du brief                                                         | Preuve                                                                          | Statut                             |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ---------------------------------- |
| Règle de score, tout le tableau                                          | `NewMatch.utils.test.tsx`, `getScoreError`                                      | ok                                 |
| 7 - 0 et 0 - 0 refusés à l'écran, 10 - 0 envoyé                          | `TeamCard.test.tsx`, `NewMatch.test.tsx`                                        | ok                                 |
| Code affiché et obligatoire seulement sans connexion                     | `NewMatch.saving.test.tsx`                                                      | ok                                 |
| `/public-new-match`, menu et accueil mènent à `/new-match`               | navigateur, retour arrière compris                                              | ok ; connecté : non vérifié        |
| Croix d'une case                                                         | `PlayerSlot.test.tsx`, `NewMatch.test.tsx`                                      | ok                                 |
| Joueur placé barré, avec tag, non sélectionnable                         | `PlayerPanel.test.tsx`                                                          | ok                                 |
| Score dans la carte de son équipe, annoncé                               | `TeamCard.test.tsx`, `ScorePicker.test.tsx`, navigateur                         | ok ; lecteur d'écran : non vérifié |
| Match similaire reconnu, ou non                                          | `NewMatch.utils.test.tsx`, `findSimilarMatch`                                   | ok                                 |
| Avertissement de doublon : annuler, confirmer, vérification en échec     | `useSubmitMatch.test.tsx` ; annuler et confirmer aussi dans le navigateur       | ok                                 |
| 360 px : 8, 9, 10 visibles, aucun choix, 0 atteignable                   | navigateur, API locale, deux thèmes (6 à 10 entiers)                            | ok                                 |
| Ouverture sur « 2 contre 2 », sans joueur                                | `NewMatch.test.tsx`, navigateur                                                 | ok                                 |
| 2 contre 2 incomplet non envoyé ; 1 contre 1 à deux joueurs              | `NewMatch.test.tsx`, `NewMatch.saving.test.tsx`                                 | ok                                 |
| Le panneau avance de case en case et se ferme                            | `NewMatch.test.tsx`, navigateur                                                 | ok                                 |
| « Derniers à avoir joué », puis les autres                               | `PlayerPanel.utils.test.tsx`, `PlayerPanel.test.tsx`                            | ok, avec réserve (constat 2)       |
| 51e joueur trouvé et choisi                                              | `PlayerPanel.test.tsx`                                                          | ok                                 |
| Recherche sans casse ni accents, homonymes distincts                     | `normalizeText.test.ts`, `PlayerPanel.utils.test.tsx`                           | ok                                 |
| Page de joueurs en échec : message et « Réessayer »                      | `PlayerPanel.test.tsx` ; navigateur hors ligne : message après 8 s              | ok                                 |
| Textes 400, 401, 429, 500, sans réponse ; saisie gardée                  | `SaveFeedback.utils.test.tsx`, `NewMatch.saving.test.tsx`, navigateur           | ok                                 |
| Sans réponse : vérifier l'historique, aucun renvoi                       | `useSubmitMatch.test.tsx`, navigateur : l'historique est bien redemandé         | ok                                 |
| Code absent de la console après un échec                                 | `NewMatch.saving.test.tsx`, navigateur, dont un refus de la vraie API           | ok                                 |
| Après un succès : bandeau, formulaire vide, lien                         | `NewMatch.saving.test.tsx`, `SaveFeedback.test.tsx`, navigateur                 | ok                                 |
| 360 px : bandeau d'une ligne, texte défilant, lien et croix fixes, collé | navigateur (44 px de haut, à 8 px du haut une fois la page défilée)             | ok                                 |
| Double appui, nouvel appui après un succès                               | `useSubmitMatch.test.tsx`, `NewMatch.saving.test.tsx`, navigateur               | ok                                 |
| Code gardé après un succès, vide au rechargement, jamais stocké          | `NewMatch.saving.test.tsx`, navigateur                                          | ok ; code actif : non vérifié      |
| 360 px, deux thèmes : pas de débordement, « Enregistrer » visible, 44 px | navigateur, API locale ; ouvrir le panneau ne met pas le focus sur la recherche | ok ; connecté : non vérifié        |
| Un match connecté et un match avec code dans l'historique                | demande un compte et un code actif                                              | non vérifié                        |
| Code invalide refusé sans perdre la saisie                               | navigateur, vraie réponse de l'API locale                                       | ok                                 |
| Saisie confortable d'une main                                            | demande un vrai téléphone                                                       | non vérifié                        |
| Convention sur l'`Alert` documentée                                      | diff de `docs/conventions/ui-feedback.md`                                       | ok                                 |
| Lint, build et tests                                                     | tableau ci-dessus                                                               | ok                                 |

## Revue de code

**Corrections 10 à 16** : confirmées par la relecture indépendante et, sauf la 13 (couverte par son test), dans le navigateur
ou par les tests :

- 10 : après « Pas de réponse », l'historique est redemandé à l'API ;
- 11 : les 35 éléments gardent leur place, un score touché pendant l'envoi ne change pas ;
- 12 : page quittée pour l'historique, le résultat s'affiche, en erreur comme en succès ;
- 14 : prouvé par `useSubmitMatch.test.tsx`, non remesuré dans le navigateur ;
- 15 : hors ligne, le message s'affiche, puis la liste revient seule au retour du réseau ;
- 16 : barre aux couleurs du thème, 0 atteignable à la molette et au clavier.

**Points de vigilance du plan** : les cinq sont conformes.

**Corrigé** : la doc ne disait pas pourquoi `useGetAllPlayers` a son propre mode réseau (`data-fetching.md`).

**À corriger** (tâches 17 à 19) : constats 1 à 3. **Reportés dans `docs/tech-debt.md`** : constats 4 et 5.

1. **À améliorer, conseillé avant la PR : l'envoi n'a pas de limite de temps** (`useMatch.ts`, les deux `POST`). Si le
   réseau se fige sans se couper, le formulaire reste grisé jusqu'à l'abandon par le navigateur, et « Pas de réponse » n'arrive
   qu'à ce moment. Lu dans le code, non reproduit. Correction : `timeout: 30_000` sur les deux envois.
2. **À améliorer : des matchs qui ne répondent pas bloquent le choix des joueurs** (`PlayerPanel.tsx`, `useGetMatches`).
   Reproduit : joueurs reçus, matchs en attente, toujours le squelette après 15 s. Correction : une limite de 5 s sur cette
   lecture, partagée avec l'accueil, l'historique et la fiche joueur.
3. **À améliorer : le focus se perd quand on envoie avec Entrée depuis le champ du code** (`NewMatch.tsx`). Reproduit : le champ
   est désactivé pendant l'envoi, et après un refus le focus n'est plus nulle part. Gêne au clavier et au lecteur d'écran.
   Effet de la tâche 11.
4. **Optionnel : le message affiché après avoir quitté la page dure 3 s**, court pour « Pas de réponse… » (`NewMatch.tsx`).
5. **Optionnel : la version ordinateur du panneau (fenêtre) n'a pas de test** (`PlayerPanel.tsx`) ; elle a été ouverte dans le
   navigateur à 1440 px.

## Vérification en conditions réelles

| Vérification                          | Résultat                                                                                                  |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Thèmes clair et sombre                | mesurés à 360, 800, 1280, 1440 et 1920 px ; captures regardées : sombre à 360 et 800, clair à 360 et 1440 |
| Largeurs                              | aucun débordement                                                                                         |
| « Enregistrer » visible               | à 360, 1440 et 1920 px ; sans connexion, 52 px sous le bas à 800 × 900 et 32 px à 1280 × 900              |
| Chargement, erreur, « Réessayer »     | hors ligne : ok ; voir aussi le constat 2                                                                 |
| Bandeau « Pas de réponse » à 360 px   | 148 px de haut, lisible                                                                                   |
| Navigation                            | redirection, menu, accueil, retour et rechargement ok                                                     |
| Autres pages après `overflow-x: clip` | Accueil, Historique, Duo, Classement, Mathématiques : aucun défilement horizontal à 360 et 1440 px        |
| Console                               | seul avertissement React : la prop `ismobile`, dette déjà connue                                          |
| Données de test                       | aucun match créé ; un seul envoi réel, refusé (code invalide)                                             |

## À faire par l'utilisateur

- [ ] **`USER`** (services locaux) : le champ du code est absent, un match s'enregistre et apparaît dans l'historique avec
      les bons joueurs et scores ; l'accueil et le menu mènent à la page.
- [ ] **`MODERATOR` et `ADMIN`** : même page, même résultat.
- [ ] **Anonyme avec un code actif** (services locaux) : le match apparaît dans l'historique, le code reste dans le champ.
- [ ] **Vrai téléphone**, surtout Safari iOS, sans enregistrer sur la production : saisie d'une main, clavier ouvert sur le
      champ du code et la recherche, barre « Enregistrer » collée, pause du bandeau au toucher.
- [ ] **Firefox** et un lecteur d'écran, si possible.

## Dette et documentation

- **Ajouté à `docs/tech-debt.md`** : constats 4 et 5 (page Duo coupée à 800 px : ajoutée à la première passe).
- **Retiré de `docs/tech-debt.md`** : rien de plus que ce que la tâche 9 a retiré.
- **Raccourcis** : aucun `shortcut:` dans le code.
- **Doc mise à jour** : `docs/architecture/data-fetching.md` (mode réseau de la liste des joueurs). Tous les fichiers de doc
  touchés restent sous 200 lignes.
