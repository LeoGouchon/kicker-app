# Rapport de vérification : Match en direct

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...63ae6f7`, le 27/12/2026 (deuxième vérification)

## Verdict

Bloqué : `npm test` échoue par intermittence à cause d'un défaut du code, et la fenêtre ajoutée par la tâche 13 répond toute seule à un double
appui sur Entrée. L'utilisateur a choisi de corriger les cinq défauts trouvés ; les tâches sont à la fin de [2-plan.md](2-plan.md).

| Problème                                                                               | Gravité    | Tâche |
| -------------------------------------------------------------------------------------- | ---------- | ----- |
| A. Joueurs placés d'après une valeur en retard : `npm test` échoue par intermittence   | bloquant   | 17    |
| B. « Ce match remplace-t-il la partie en direct ? » : un double Entrée y répond        | bloquant   | 18    |
| C. Score en attente : après un autre match, le rappel ne propose plus que d'abandonner | à corriger | 19    |
| D. Abandon confirmé après « Retour » : renvoi forcé sur « Nouveau match »              | à corriger | 20    |
| E. Un renouvellement en cours peut rouvrir la session juste après « Déconnexion »      | à corriger | 21    |
| F. Media query à 767 px, et exception des 359 px à documenter                          | convention | 22    |

Les quatre défauts de la première vérification sont corrigés : tâches 14, 15 et 16 confirmées dans le navigateur ; la tâche 13 aussi, sauf le
focus (problème B).

## Preuves automatiques

| Commande        | Résultat                                                                                                                                |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`  | exit 0, 0 erreur, 146 avertissements                                                                                                    |
| `npm run build` | exit 0                                                                                                                                  |
| `npm test`      | **exit 1** : 79 fichiers sur 80, 1189 tests passés, 23 ignorés, dont les 21 de `NewMatch.saving.test.tsx`, dont la préparation a échoué |

`NewMatch.saving.test.tsx` relancé seul passe (21 sur 21). Ce n'est pas la charge de la machine :

- antd transmet `Form.useWatch` en différé ; `selectPlayer` (`src/hooks/usePlayerPlacement.ts`) lit ce nombre de joueurs en retard ;
- un test temporaire qui retarde ce message reproduit l'échec à chaque fois ; il passe quand `selectPlayer` lit le formulaire.

À la main, le défaut est presque impossible à provoquer : il faut choisir un joueur quelques millisecondes après « 1 contre 1 ».

## Critères d'acceptation

« Tests » : les fichiers concernés sont passés dans la suite ci-dessus. « Navigateur » : refait dans cette phase, services locaux, comptes de seed.

| Critère du brief                                           | Preuve                                                                                               | Statut      |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------- |
| Exemple du contrat, 10 - 4 et corps attendu                | tests                                                                                                | ok          |
| 1 contre 1 sans échange, attaquants à `null`               | tests ; navigateur ; en base, attaquants de départ vides                                             | ok          |
| But contre son camp pour l'adversaire, au nom du fautif    | tests ; navigateur ; ligne `OWN_GOAL` en base                                                        | ok          |
| Annuler plusieurs fois                                     | tests                                                                                                | ok          |
| Deux touchers rapprochés = deux buts                       | tests                                                                                                | ok          |
| Rien ne part après le dixième but sans confirmation        | tests ; navigateur, un Entrée de plus n'envoie rien                                                  | ok          |
| Totaux du bilan                                            | tests ; navigateur, 10 - 2 avec un csc et un but sans buteur                                         | ok          |
| Temps entiers et jamais décroissants                       | tests ; 13 temps relus en base                                                                       | ok          |
| Avertissements puis blocage aux limites                    | tests                                                                                                | ok          |
| Écran allumé demandé et relâché                            | tests                                                                                                | ok          |
| L'écran du PC ne s'éteint pas                              | checklist de l'utilisateur                                                                           | non vérifié |
| Recharger redonne la partie                                | tests ; navigateur                                                                                   | ok          |
| Partie abîmée ni reprise ni envoyée                        | tests                                                                                                | ok          |
| Rien de sensible sur l'appareil                            | tests ; navigateur, champs gardés relus                                                              | ok          |
| Pas de second coup d'envoi                                 | tests                                                                                                | ok          |
| Deux onglets ne s'écrasent pas                             | tests ; navigateur non refait dans cette phase                                                       | non vérifié |
| Rappel sur l'accueil et « Nouveau match »                  | tests ; navigateur                                                                                   | ok          |
| Chaque réponse du tableau                                  | tests ; `201` et `409` réels                                                                         | ok          |
| Envoi sans réponse, renvoi, `409`                          | tests ; navigateur : `201` côté serveur, réponse coupée, rechargement, renvoi → `409`                | ok          |
| Double appui = un seul match                               | tests ; navigateur, un seul `POST` et une seule ligne en base                                        | ok          |
| Score seul prérempli, rien dans l'adresse, retour possible | tests ; navigateur                                                                                   | ok          |
| Score seul sans réponse : le déroulé ne part plus          | tests ; navigateur, mais problème C                                                                  | échec       |
| 2 contre 2 et 1 contre 1 en base et dans l'historique      | 13 actions du 2 contre 2 comparées une à une, 11 comptées pour le 1 contre 1 ; historique non ouvert | non vérifié |
| Sans connexion, pas de coup d'envoi                        | tests ; navigateur                                                                                   | ok          |
| Session perdue en cours de partie                          | tests ; navigateur : déconnexion, buts notés, reconnexion, enregistré                                | ok          |
| Avertissement d'autre compte                               | tests ; navigateur, partie de `user` finie par `admin`                                               | ok          |
| 360 × 640 et 1280, deux thèmes, clavier                    | navigateur : jeu sans défilement en 360 × 640 et 1280 × 800 ; 1 contre 1 noté au clavier             | ok          |
| La saisie classique envoie le même corps                   | `NewMatch.saving.test.tsx`, relancé seul                                                             | ok          |
| Lint, build, tests                                         | voir plus haut                                                                                       | **échec**   |

**Tests de logique** : `usePlayerPlacement` n'a pas de test propre (tâche 17). Aucun test ne vérifiait le focus de la tâche 13 (tâche 18).

## Revue de code

Faite par un agent au contexte neuf, sur toute la branche. Chaque constat a été relu dans le code ; B, C et D ont été reproduits dans le navigateur, E ne
l'a pas été. A vient de l'enquête sur `npm test`, pas de la revue.

- **Corrigés** : aucun ici, les corrections passent par les tâches 17 à 22.
- **Laissés en dette** (choix de l'utilisateur) : animation de l'effet lime en `left` et `right`, styles recopiés entre les deux onglets.
- **Points de vigilance du plan** : les cinq tiennent, vérifiés à la lecture.

## Vérification en conditions réelles

Navigateur Orca, hubscore `dev` (`ed6d950`) et identity server locaux.

| Vérification                                     | Résultat                                                                                  |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Thème clair et sombre                            | ok ; tous les écrans n'ont pas été revus dans les deux                                    |
| Largeur mobile (360 px)                          | ok : jeu, bilan, panneau des joueurs, fenêtre de remplacement                             |
| Fenêtre de remplacement                          | Échap n'envoie rien ; puis « match similaire » s'enchaîne ; focus en défaut (B)           |
| Joueurs gardés sans connexion (tâche 14)         | ok, rien dans l'URL                                                                       |
| Noms des joueurs lents, puis en échec (tâche 15) | ok : bouton en chargement, puis « Joueur introuvable » sur la bonne case                  |
| Rechargement après un enregistrement (tâche 16)  | ok, saisie vide                                                                           |
| API entièrement coupée                           | ok : « Serveur injoignable, nouvel essai en cours » et « Réessayer »                      |
| Déconnexion                                      | ok : la session de l'identity server est fermée, le mot de passe est redemandé (en local) |

**Matchs de test créés dans la base hubscore locale**, qui ont changé l'ELO local : `3cbfbd37`, `68e8efba`, `a7d5a634`, `bacdb4b5`, `a3aff88b`
(27/12/2026, 20:08 à 20:14 UTC).

## À faire par l'utilisateur

Après les corrections et la prochaine vérification :

- [ ] **Veille du PC** réglée à 1 minute : l'écran reste allumé pendant une partie.
- [ ] **Déconnexion sur l'environnement déployé** : « Se connecter » redemande le mot de passe (demande un domaine commun avec l'identity server).
- [ ] **Avant la mise en production** : hubscore avec `live` est en production.

Rôles : `user` et `admin` ont été utilisés. `MODERATOR` n'a pas été essayé ; le front ne le distingue pas ici.

À refaire en priorité à la prochaine vérification : les fenêtres et le rappel touchés par les tâches 18 à 20, deux onglets ouverts, l'historique.

## Dette et documentation

- **Raccourcis** (`shortcut:`) : aucun.
- **Ajouté à `docs/tech-debt.md`** : écart accepté sur l'animation de l'effet lime ; styles recopiés entre les deux onglets.
- **Retiré de `docs/tech-debt.md`** : rien.
- **Doc** : `docs/architecture/styling.md` dit encore qu'il n'y a pas de media queries (tâche 22). Le reste est à jour ; aucun fichier de `docs/` modifié ne
  dépasse 200 lignes.
