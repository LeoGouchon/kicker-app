# Rapport de vérification : ergonomie de l'enregistrement d'un match

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...63b44c9`, branche rebasée sur `origin/dev` (`b4773b7`, copie locale : GitHub était
  injoignable).

## Verdict

Bloqué : trois défauts de l'envoi, reproduits dans le navigateur (constats 1 à 3). L'utilisateur a choisi de corriger aussi
les constats 4 à 7. Tâches créées dans [2-plan.md](2-plan.md), section « Corrections après vérification » : constat 1 →
tâche 10, 2 → 11, 3 → 12, 4 → 13, 5 → 14, 6 → 15, 7 → 16. Les critères vérifiables sans compte sont remplis, avec les
réserves du tableau.

## Preuves automatiques

| Commande        | Résultat                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| `npm run lint`  | 0 erreur, 68 avertissements                                                                              |
| `npm run build` | exit 0                                                                                                   |
| `npm test`      | 0 échec : 689 tests passés, 2 en attente, 53 fichiers (suite complète, lancée en deux moitiés `--shard`) |

- Juste après le rebase, le build et deux tests échouaient : `dev` a renommé `SIDER_PALETTE`. Corrigé (`63b44c9`).
- Un passage intermédiaire a eu 4 tests de `NewMatch` au-delà de 5 s, pendant que des contrôles dans le navigateur
  chargeaient le poste. Relancés seuls, tous passent. Ces tests restent sensibles à une machine chargée.

## Critères d'acceptation

« Navigateur » = Edge sans interface, API locale réelle en lecture, enregistrements simulés sauf mention contraire.

| Critère du brief                                                         | Preuve                                                                                        | Statut                             |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------- |
| Règle de score, tout le tableau                                          | `NewMatch.utils.test.tsx`, `getScoreError`                                                    | ok                                 |
| 7 - 0 et 0 - 0 refusés à l'écran, 10 - 0 envoyé                          | `TeamCard.test.tsx`, `NewMatch.test.tsx`                                                      | ok                                 |
| Code affiché et obligatoire seulement sans connexion                     | `NewMatch.saving.test.tsx`                                                                    | ok                                 |
| `/public-new-match`, menu et accueil mènent à `/new-match`               | navigateur, sans connexion ; retour arrière correct                                           | ok ; connecté : non vérifié        |
| Croix d'une case                                                         | `PlayerSlot.test.tsx`, `NewMatch.test.tsx`                                                    | ok                                 |
| Joueur placé barré, avec tag, non sélectionnable                         | `PlayerPanel.test.tsx`                                                                        | ok                                 |
| Score dans la carte de son équipe, annoncé                               | `TeamCard.test.tsx`, `ScorePicker.test.tsx`, navigateur                                       | ok ; lecteur d'écran : non vérifié |
| Match similaire reconnu, ou non                                          | `NewMatch.utils.test.tsx`, `findSimilarMatch`                                                 | ok                                 |
| Avertissement de doublon : annuler, confirmer, vérification en échec     | `useSubmitMatch.test.tsx`, navigateur                                                         | ok                                 |
| 360 px : 8, 9, 10 visibles, aucun choix, 0 atteignable                   | navigateur, deux thèmes (6 à 10 entiers)                                                      | ok                                 |
| Ouverture sur « 2 contre 2 », sans joueur                                | `NewMatch.test.tsx`, navigateur                                                               | ok                                 |
| 2 contre 2 incomplet non envoyé ; 1 contre 1 à deux joueurs              | `NewMatch.test.tsx`, `NewMatch.saving.test.tsx`                                               | ok                                 |
| Le panneau avance de case en case et se ferme                            | `NewMatch.test.tsx`, navigateur                                                               | ok                                 |
| « Derniers à avoir joué », puis les autres                               | `PlayerPanel.utils.test.tsx`, `PlayerPanel.test.tsx`                                          | ok                                 |
| 51e joueur trouvé et choisi                                              | `PlayerPanel.test.tsx`                                                                        | ok                                 |
| Recherche sans casse ni accents, homonymes distincts                     | `normalizeText.test.ts`, `PlayerPanel.utils.test.tsx`                                         | ok                                 |
| Page de joueurs en échec : message et « Réessayer »                      | `PlayerPanel.test.tsx`, navigateur                                                            | ok, sauf hors ligne (constat 6)    |
| Textes 400, 401, 429, 500, sans réponse ; saisie gardée                  | `SaveFeedback.utils.test.tsx`, `NewMatch.saving.test.tsx`                                     | ok                                 |
| Sans réponse : vérifier l'historique, aucun renvoi                       | `useSubmitMatch.test.tsx`, navigateur ; mais l'historique ouvert peut être périmé             | ok, avec réserve (constat 1)       |
| Code absent de la console après un échec                                 | navigateur, dont un refus de la vraie API ; le test de composant ne le prouve pas (constat 4) | ok                                 |
| Après un succès : bandeau, formulaire vide, lien                         | `NewMatch.saving.test.tsx`, `SaveFeedback.test.tsx`, navigateur                               | ok                                 |
| 360 px : bandeau d'une ligne, texte défilant, lien et croix fixes, collé | navigateur, deux thèmes (44 px)                                                               | ok                                 |
| Double appui, nouvel appui après un succès                               | `useSubmitMatch.test.tsx`, `NewMatch.saving.test.tsx`, navigateur                             | ok                                 |
| Code gardé après un succès, vide au rechargement, jamais stocké          | `NewMatch.saving.test.tsx`, navigateur                                                        | ok                                 |
| 360 px, deux thèmes : pas de débordement, « Enregistrer » visible, 44 px | navigateur, sans connexion ; le panneau ne met pas le focus sur la recherche                  | ok ; connecté : non vérifié        |
| Un match connecté et un match avec code dans l'historique                | demande un compte et un code actif                                                            | non vérifié                        |
| Code invalide refusé sans perdre la saisie                               | navigateur, vraie API locale                                                                  | ok                                 |
| Saisie confortable d'une main                                            | demande un vrai téléphone                                                                     | non vérifié                        |
| Convention sur l'`Alert` documentée                                      | diff de `docs/conventions/ui-feedback.md`                                                     | ok                                 |
| Lint, build et tests                                                     | tableau ci-dessus                                                                             | ok                                 |

## Revue de code

**Corrigé** : test du thème cassé par le rebase (`63b44c9`, `fix(theme)`).

**À traiter** (tâches 10 à 16), sauf le 8, optionnel et laissé tel quel. 1 à 3 sont « À corriger », 4 à 7 « À
améliorer » :

1. **Historique périmé après « Pas de réponse »** (`useMatch.ts`, les deux mutations) : les listes ne sont rechargées
   qu'après un succès. Reproduit : historique consulté, envoi sans réponse, clic sur « Historique » → aucune nouvelle
   demande à l'API. Si le match a été créé, il n'y apparaît pas, et on le ressaisit.
2. **Saisie modifiable pendant l'envoi** (`NewMatch.tsx`) : reproduit : 10 - 7 envoyé, corrigé en 10 - 8 pendant la
   vérification → 10 - 7 part et la correction est effacée.
3. **Échec muet si on quitte la page pendant l'envoi** (`NewMatch.tsx`, `useSubmitMatch.tsx`) : reproduit avec une
   erreur 500 : rien ne s'affiche sur la page suivante. Contraire à `ui-feedback.md`.
4. **Test du code absent de la console sans valeur** (`NewMatch.saving.test.tsx`) : `map(String)` réduit l'erreur à son
   message, et l'erreur simulée ne contient pas le code. Une régression passerait.
5. **Bandeau de succès retardé** (`useMatch.ts`) : il attend le rechargement des listes. Mesuré : 5,6 s quand elles
   prennent 4 s.
6. **Squelette sans fin hors ligne** (`PlayerPanel.tsx`, `usePlayer.ts`) : reproduit : réseau coupé avant d'arriver sur la
   page, toujours le squelette après 12 s, sans message ni « Réessayer ».
7. **Barre de défilement blanche sous les scores en thème sombre**, sur ordinateur, quand les 11 boutons ne tiennent pas
   (vu à 800 px) : trouvé dans le navigateur.
8. **Optionnel** : `handleCardClick` de `Dashboard.tsx` n'est plus qu'un alias de `navigate`.

**Points de vigilance du plan** : les cinq sont conformes.

## Vérification en conditions réelles

| Vérification                          | Résultat                                                                                           |
| ------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Thèmes clair et sombre                | ok à 360 et 1440 px, sauf la barre du constat 7                                                    |
| Largeurs                              | aucun débordement à 360, 800, 1280, 1440 et 1920 px                                                |
| « Enregistrer » sur ordinateur        | visible à 1440 × 900 et 1920 × 1080 ; à 1280 × 900 sans connexion, 32 px sous le bas de l'écran    |
| Chargement, erreur, « Réessayer »     | ok ; hors ligne, voir le constat 6                                                                 |
| Bandeau « Pas de réponse » à 360 px   | 148 px de haut, lisible, il cache une partie de la carte A                                         |
| Navigation                            | breadcrumb, menu actif, retour et rechargement ok                                                  |
| Autres pages après `overflow-x: clip` | Accueil, Classement, Historique, Duo, Mathématiques : aucun défilement horizontal à 360 et 1440 px |
| Données de test                       | aucun match créé ; un seul envoi réel, refusé (code invalide)                                      |

## À faire par l'utilisateur

- [ ] **`USER`** (services locaux) : le champ du code est absent, un match s'enregistre et apparaît dans l'historique avec
      les bons joueurs et scores ; l'accueil et le menu mènent à la page.
- [ ] **`MODERATOR` et `ADMIN`** : même page, même résultat.
- [ ] **Anonyme avec un code actif** (services locaux) : le match apparaît dans l'historique.
- [ ] **Vrai téléphone**, surtout Safari iOS, sans enregistrer sur la production : saisie d'une main, clavier ouvert sur le
      champ du code et la recherche, barre « Enregistrer » collée, pause du bandeau au toucher.
- [ ] **Firefox** et un lecteur d'écran, si possible.

## Dette et documentation

- **Ajouté à `docs/tech-debt.md`** : page Duo coupée de 30 px à 800 px de large, antérieure à la branche (mesure du
  journal).
- **Retiré de `docs/tech-debt.md`** : rien de plus que ce que la tâche 9 a retiré ; ces lignes correspondent bien à du code
  corrigé.
- **Raccourcis** : aucun `shortcut:` dans le code.
- **Doc mise à jour** : rien à compléter. Conventions, architecture et glossaire suivent le diff, tous sous 200 lignes.
