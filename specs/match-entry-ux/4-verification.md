# Rapport de vérification : ergonomie de l'enregistrement d'un match

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...ef9efb5`. Troisième vérification, après les corrections des tâches 17 à 19 ; toutes les
  preuves ont été refaites.

## Verdict

Bloqué : l'utilisateur a choisi de corriger le constat 1 avant la PR. Tâche créée dans [2-plan.md](2-plan.md), section
« Corrections après la troisième vérification » : constat 1 → tâche 20. Le constat 2 est reporté dans `docs/tech-debt.md`. Les dix
constats des deux premières vérifications sont corrigés et aucun bug bloquant n'a été trouvé.

## Preuves automatiques

| Commande        | Résultat                                           |
| --------------- | -------------------------------------------------- |
| `npm run lint`  | 0 erreur, 73 avertissements                        |
| `npm run build` | exit 0                                             |
| `npm test`      | 0 échec : 702 tests passés, 2 ignorés, 53 fichiers |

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

**Corrections 17 à 19** : confirmées par la relecture indépendante et dans le navigateur, API simulée :

- 17 : envoi figé, « Pas de réponse » après 30,2 s, saisie rendue et déverrouillée, un seul envoi ;
- 18 : matchs muets, joueurs affichés 4 à 5 s après l'ouverture du panneau, à 360 et 1440 px ;
- 19 : Entrée depuis le code ou un score, le focus est sur « Enregistrer » pendant et après l'envoi, en échec comme en succès,
  sans que la page défile.

**Points de vigilance du plan** : les cinq sont conformes ; le cinquième a une réserve, le constat 2.

**Corrigé** : rien, aucun constat « À corriger ».

**À corriger** (tâche 20) : constat 1. **Reporté dans `docs/tech-debt.md`** : constat 2.

1. **À améliorer, conseillé avant la PR : la liste des joueurs n'a pas de limite de temps** (`usePlayer.ts`,
   `fetchPlayerPage`). Reproduit : joueurs qui ne répondent jamais, toujours le squelette après 35 s, sans message ni
   « Réessayer ». Même défaut que les tâches 17 et 18, sur la seule donnée indispensable à la saisie. Correction : un `timeout`
   sur cette lecture, et moins de nouveaux essais : avec 10 s et les trois essais par défaut, le message n'arriverait
   qu'après environ 47 s.
2. **Optionnel : un code peut partir alors qu'on vient de se connecter** (`useSubmitMatch.tsx`). Lu dans le code, non reproduit :
   la fenêtre de doublon est ouverte, on se connecte dans un autre onglet, puis « Enregistrer quand même » envoie le match avec
   le code. Le brief l'interdit, mais le cas est rare et le match est bien enregistré. Correction : relire l'état de connexion
   après la confirmation.

## Vérification en conditions réelles

| Vérification                          | Résultat                                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Thèmes clair et sombre                | mesurés à 360, 800, 1280, 1440 et 1920 px, API locale ; captures regardées à 360 et 1440 px        |
| Largeurs                              | aucun débordement                                                                                  |
| « Enregistrer » visible               | à 360, 1440 et 1920 px ; sans connexion, 32 px sous le bas à 800 × 900 et à 1280 × 900             |
| Chargement, erreur, « Réessayer »     | hors ligne et API coupée : ok ; voir aussi le constat 1                                            |
| Bandeau « Pas de réponse » à 360 px   | 148 px de haut, lisible                                                                            |
| Navigation                            | redirection, menu, accueil, retour et rechargement ok                                              |
| Autres pages après `overflow-x: clip` | Accueil, Historique, Duo, Classement, Mathématiques : aucun défilement horizontal à 360 et 1440 px |
| Console                               | seul avertissement React : la prop `ismobile`, dette déjà connue                                   |
| Données de test                       | aucun match créé ; un seul envoi réel, refusé (code invalide)                                      |

## À faire par l'utilisateur

- [ ] **`USER`** (services locaux) : le champ du code est absent, un match s'enregistre et apparaît dans l'historique avec
      les bons joueurs et scores ; l'accueil et le menu mènent à la page.
- [ ] **`MODERATOR` et `ADMIN`** : même page, même résultat.
- [ ] **Anonyme avec un code actif** (services locaux) : le match apparaît dans l'historique, le code reste dans le champ.
- [ ] **Vrai téléphone**, surtout Safari iOS, sans enregistrer sur la production : saisie d'une main, clavier ouvert sur le
      champ du code et la recherche, barre « Enregistrer » collée, pause du bandeau au toucher.
- [ ] **Firefox** et un lecteur d'écran, si possible.

## Dette et documentation

- **Ajouté à `docs/tech-debt.md`** : l'écart accepté du texte défilant du bandeau et le constat 2.
- **Retiré de `docs/tech-debt.md`** : rien de plus que ce que la tâche 9 a retiré.
- **Raccourcis** : aucun `shortcut:` dans le code.
- **Doc mise à jour** : rien à compléter à cette passe. Tous les fichiers de doc touchés restent sous 200 lignes.
