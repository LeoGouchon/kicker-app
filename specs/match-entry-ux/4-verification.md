# Rapport de vérification : ergonomie de l'enregistrement d'un match

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...fdf584d`. Quatrième vérification, après la correction de la tâche 20 ; toutes les
  étapes ont été refaites.

## Verdict

Prêt pour la PR, validé par l'utilisateur. Les constats retenus des trois premières vérifications sont corrigés, aucun bug bloquant
n'a été trouvé, et la relecture indépendante conclut « prêt ».

## Preuves automatiques

| Commande        | Résultat                                           |
| --------------- | -------------------------------------------------- |
| `npm run lint`  | 0 erreur, 73 avertissements                        |
| `npm run build` | exit 0                                             |
| `npm test`      | 0 échec : 708 tests passés, 2 ignorés, 53 fichiers |

Tests lancés en deux moitiés simultanées (`--shard`, 3 workers chacune), en même temps que lint et build. **Avant correction, la
suite a échoué deux fois sur trois**, toujours par dépassement de délai sur un poste chargé : voir « Corrigés ».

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
| « Derniers à avoir joué », puis les autres                               | `PlayerPanel.utils.test.tsx`, `PlayerPanel.test.tsx`                            | ok                                 |
| 51e joueur trouvé et choisi                                              | `PlayerPanel.test.tsx`                                                          | ok                                 |
| Recherche sans casse ni accents, homonymes distincts                     | `normalizeText.test.ts`, `PlayerPanel.utils.test.tsx`                           | ok                                 |
| Page de joueurs en échec : message et « Réessayer »                      | `PlayerPanel.test.tsx` ; navigateur hors ligne : message après 9 s              | ok                                 |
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

**Tâche 20** : confirmée par la relecture et dans le navigateur, API simulée : joueurs qui ne répondent jamais, message après 12 s,
une seule requête, puis « Réessayer » affiche la liste et le focus reste dans le panneau.

**Points de vigilance du plan** : les cinq sont conformes. La réserve sur le cinquième (se connecter pendant la fenêtre de doublon)
est déjà dans `docs/tech-debt.md`.

**Corrigés** : des tests instables, sans changement du code de l'app.

- `3a5d0c7` : la préparation des tests de la page n'attendait qu'1 s par étape. Preuve : avec une API simulée retardée dans la
  seule préparation, échec avant, succès après.
- `fdf584d` : limite de 15 s par test au lieu de 5 s, pour tout le projet. Preuve : deux tests dépassaient 5 s avec lint et build à
  côté ; sous la même charge, tout passe.

**Non traité**, reporté dans `docs/tech-debt.md` :

1. **Optionnel : « Enregistrer » tourne sans fin si `/me` ne répond pas** (`src/context/UserContext.tsx`). Lu dans le code, non
   reproduit : un connecté recharge la page, l'API ne répond pas à `/me`, et le bouton reste en chargement, sans message. La branche
   ne touche pas ce fichier et l'ancienne page connectée attendait déjà ainsi. Conseil : le noter en dette, car une limite de temps
   seule ferait passer l'utilisateur pour un anonyme.

## Vérification en conditions réelles

Edge sans interface, sans connexion. « API locale » = vraies lectures sur les services locaux.

| Vérification                          | Résultat                                                                                                  |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Thèmes clair et sombre                | mesurés à 360, 800, 1280, 1440 et 1920 px, API locale ; captures regardées : clair à 360, sombre à 1440   |
| Largeurs                              | aucun débordement                                                                                         |
| « Enregistrer » visible               | à 360, 1440 et 1920 px ; sans connexion, sous le bas de l'écran à 800 × 900 (52 px) et 1280 × 900 (32 px) |
| Chargement, erreur, « Réessayer »     | joueurs muets : 12 s ; hors ligne : 9 s ; matchs muets : joueurs affichés en moins de 8 s                 |
| Envoi figé                            | « Pas de réponse » après 30,6 s, saisie rendue                                                            |
| Saisie bloquée pendant l'envoi        | aucun décalage, deux thèmes ; tout redevient modifiable après une erreur 500                              |
| Page quittée pendant l'envoi          | le message s'affiche, en échec comme en succès                                                            |
| Bandeau « Pas de réponse » à 360 px   | 148 px de haut                                                                                            |
| Navigation                            | redirection, menu, accueil, retour et rechargement ok                                                     |
| Autres pages après `overflow-x: clip` | Accueil, Historique, Duo, Classement, Mathématiques : aucun défilement horizontal à 360 et 1440 px        |
| Console                               | avertissement React sur la prop `ismobile`, dette déjà connue                                             |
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

- **Ajouté à `docs/tech-debt.md`** : le constat non traité (`/me` sans réponse).
- **Retiré de `docs/tech-debt.md`** : rien de plus que ce que la tâche 9 a retiré.
- **Raccourcis** : aucun `shortcut:` dans le code.
- **Doc mise à jour** : `docs/conventions/testing.md` (limite de 15 s par test). Tous les fichiers de doc touchés restent sous 200
  lignes.
