# Rapport de vérification : Match en direct

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...5374eb8`

## Verdict

Bloqué : la revue a trouvé une perte de partie et trois défauts plus légers. L'utilisateur a choisi de corriger les quatre ; les
tâches sont à la fin de [2-plan.md](2-plan.md).

| Constat                                         | Tâche |
| ----------------------------------------------- | ----- |
| 1. Un autre match efface la partie gardée       | 13    |
| 2. Joueurs perdus sans connexion                | 14    |
| 3. Coup d'envoi avant les noms                  | 15    |
| 4. Joueurs d'un match enregistré qui reviennent | 16    |

Tous les critères d'acceptation vérifiables passaient, mais le constat 1 enfreint une règle du brief qu'aucun critère ne couvrait.

## Preuves automatiques

| Commande        | Résultat                                                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`  | exit 0, 0 erreur, 142 avertissements                                                                                                                                                  |
| `npm run build` | exit 0                                                                                                                                                                                |
| `npm test`      | exit 0 : 80 fichiers, 1189 tests passés, 2 ignorés, 0 échec. Lancé en trois parts simultanées (`--shard`) depuis `C:\` ; avec `c:\`, tout échoue (défaut de session, voir le journal) |

## Critères d'acceptation

Tests : suite ci-dessus. Navigateur : services locaux, comptes `user` et `admin`.

| Critère du brief                                           | Preuve                                                                                                         | Statut      |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------- |
| Exemple du contrat, 10 - 4 et corps attendu                | `liveMatch.test.ts`                                                                                            | ok          |
| 1 contre 1 sans échange, attaquants à `null`               | tests ; en base, attaquant de départ vide                                                                      | ok          |
| But contre son camp pour l'adversaire, au nom du fautif    | tests ; ligne `OWN_GOAL` en base                                                                               | ok          |
| Annuler plusieurs fois                                     | tests                                                                                                          | ok          |
| Deux touchers rapprochés = deux buts                       | `PlayScreen.test.tsx`                                                                                          | ok          |
| Rien ne part après le dixième but sans confirmation        | tests ; au clavier, un appui de plus n'envoie rien                                                             | ok          |
| Totaux du bilan                                            | tests ; navigateur                                                                                             | ok          |
| Temps entiers et jamais décroissants                       | tests ; temps en base                                                                                          | ok          |
| Avertissements puis blocage aux limites                    | tests ; affichage à 41 et 50 actions vu                                                                        | ok          |
| Écran allumé demandé et relâché                            | `useWakeLock.test.ts`                                                                                          | ok          |
| L'écran du PC ne s'éteint pas                              | checklist de l'utilisateur                                                                                     | non vérifié |
| Recharger redonne la partie                                | tests ; navigateur                                                                                             | ok          |
| Partie abîmée ni reprise ni envoyée                        | tests ; navigateur                                                                                             | ok          |
| Rien de sensible sur l'appareil                            | tests ; contenu gardé relu dans le navigateur                                                                  | ok          |
| Pas de second coup d'envoi                                 | tests ; modale « Reprendre la partie en cours ? » vue                                                          | ok          |
| Deux onglets ne s'écrasent pas                             | tests ; navigateur                                                                                             | ok          |
| Rappel sur l'accueil et « Nouveau match »                  | tests ; navigateur                                                                                             | ok          |
| Chaque réponse du tableau                                  | tests ; `201` et `409` réels                                                                                   | ok          |
| Envoi sans réponse, renvoi, `409`                          | navigateur : serveur à `201`, réponse coupée dans la page, rechargement, renvoi → `409`, un seul match en base | ok          |
| Double appui = un seul match                               | tests ; navigateur, un seul `POST`                                                                             | ok          |
| Score seul prérempli, rien dans l'adresse, retour possible | tests ; navigateur                                                                                             | ok          |
| Score seul sans réponse : le déroulé ne part plus          | tests ; navigateur, réponse coupée                                                                             | ok          |
| 2 contre 2 et 1 contre 1 en base et dans l'historique      | navigateur et SQL : 12 actions du 2 contre 2 comparées une à une ; 11 actions comptées pour le 1 contre 1      | ok          |
| Sans connexion, pas de coup d'envoi                        | tests ; navigateur                                                                                             | ok          |
| Session perdue en cours de partie                          | tests ; navigateur : jetons retirés, deux buts notés, reconnexion, enregistré                                  | ok          |
| Avertissement d'autre compte                               | tests ; navigateur : affiché pour un autre compte, absent pour le même                                         | ok          |
| 360 × 640 et 1280, deux thèmes, clavier                    | 28 captures mesurées, sans défilement ni texte coupé ; fin de partie au clavier                                | ok          |
| La saisie classique envoie le même corps                   | tests existants de `newMatch`                                                                                  | ok          |
| Lint, build, tests                                         | voir plus haut                                                                                                 | ok          |

**Règles métier** : « la saisie classique d'un autre match ne touche pas à la partie gardée » est en **échec** dans un cas
(constat 1). « Les joueurs choisis suivent d'un onglet à l'autre » est en **échec** sans connexion (constat 2).

**Tests de logique** : ceux annoncés pour les tâches 3, 4, 5, 9 et 11 existent et vérifient des valeurs précises (jugé à la
lecture). Il manque le cas du constat 1.

## Revue de code

Faite par un agent au contexte neuf ; chaque constat a été relu dans le code et reproduit par un test temporaire.

**Corrigés** : aucun à ce stade.

**À corriger** :

1. **Une partie gardée est effacée par l'enregistrement d'un autre match** (`useSubmitMatch.tsx`, `NewMatch.tsx`). Après
   « Enregistrer uniquement le score final », « Nouveau match » reste prérempli. Si on remplace les joueurs pour saisir un
   autre match, l'enregistrement efface la partie sans prévenir.
2. **Sans connexion, les joueurs choisis sont perdus** en passant par l'onglet « En direct » puis en revenant (`LiveMatch.tsx`).
3. **Un coup d'envoi avant le chargement des joueurs** garde « Joueur 1 », « Joueur 2 » pour toute la partie (`Composition.tsx`).
   Les identifiants envoyés restent justes.

**À améliorer** :

4. **Les joueurs d'un match déjà enregistré reviennent après un rechargement**, quand on est arrivé par l'onglet
   « Score final » (`NewMatch.tsx`). Le score reste vide.

Les cinq points de vigilance du plan tiennent. Rien à signaler sur le correctif de déconnexion (`5374eb8`).

## Vérification en conditions réelles

| Vérification                            | Résultat                                                         |
| --------------------------------------- | ---------------------------------------------------------------- |
| Thème clair et sombre                   | ok                                                               |
| Largeur mobile (360 px)                 | ok ; dans la modale de reprise, le titre touche presque la croix |
| Partie illisible, score seul en attente | ok                                                               |
| Rechargement sur l'URL, fil d'Ariane    | ok                                                               |
| Focus après un abandon confirmé         | défaut confirmé : focus perdu (déjà en dette)                    |

**Matchs de test créés dans la base hubscore locale**, qui ont changé l'ELO local : `1feb2497`, `958552a8`, `803d6a0f`,
`486f4703` (24/12/2026, 22:09 à 22:11 UTC).

## À faire par l'utilisateur

- [ ] **Veille du PC** réglée à 1 minute : l'écran reste allumé pendant une partie.
- [ ] **Avant la mise en production** : hubscore avec `live` est en production.

Rôles : `user` et `admin` ont enregistré un match en direct. `MODERATOR` n'a pas été essayé ; le front ne le distingue pas ici.

## Dette et documentation

- **Raccourcis** (`shortcut:`) : aucun.
- **Ajouté à `docs/tech-debt.md`** : rien ; les raccourcis, écarts acceptés et limites connues du journal y sont déjà.
- **Retiré de `docs/tech-debt.md`** : rien de plus que pendant l'implémentation.
- **Doc** : `live-match.md`, sommaire, glossaire et conventions sont à jour ; aucun fichier de `docs/` modifié ne dépasse 200 lignes.
