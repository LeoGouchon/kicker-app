# Rapport de vérification : Match en direct

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...3aacb60`, le 27/12/2026 (troisième vérification)

## Verdict

Bloqué : un double appui sur le dixième but peut enregistrer le match sans que le bilan ait été lu. Le brief l'interdit (« Rien ne part sans
confirmation »). L'utilisateur a choisi de corriger les trois problèmes trouvés ; les tâches sont à la fin de [2-plan.md](2-plan.md).

| Problème                                                                                              | Gravité     | Tâche |
| ----------------------------------------------------------------------------------------------------- | ----------- | ----- |
| G. Double appui sur le dixième but : le second appui tombe sur un bouton du bilan                     | bloquant    | 23    |
| H. « Ce match remplace-t-il la partie en direct ? » : un double Entrée ouvre puis referme la question | à améliorer | 24    |
| I. « Reprendre la partie en cours ? » : à 360 px, la croix recouvre la fin du titre                   | à améliorer | 25    |

Les six problèmes A à F de la deuxième vérification sont corrigés (tâches 17 à 22) ; H est ce qui reste du problème B.

### G. Double appui sur le dixième but

Le bilan remplace l'écran de jeu dès le premier appui, et ses boutons répondent aussitôt. Le second appui arrive environ 90 ms plus tard, au même
endroit. Reproduit dans le navigateur, partie à 9 - 5, double appui sur la case d'un joueur :

| Écran                           | Bouton touché par le second appui | Résultat                                              |
| ------------------------------- | --------------------------------- | ----------------------------------------------------- |
| 360 × 640, deux buteurs         | « Enregistrer »                   | match `33524861` enregistré, bilan jamais lu          |
| 360 × 640, un buteur            | « Annuler le dernier but »        | retour à 9 - 5, le dixième but disparaît sans message |
| 1280 × 800, case de l'attaquant | « Annuler le dernier but »        | retour à 9 - 5, le dixième but disparaît sans message |
| 1280 × 800, case du défenseur   | aucun                             | bilan affiché normalement                             |

Le focus mis sur le titre ne protège que le clavier. Aucun test ne couvre ce cas : celui des deux touchers rapprochés part de 0 - 0.

### H. Double Entrée sur la question de remplacement

La tâche 18 évite bien le pire : rien n'est envoyé ni effacé. Mais dans un vrai navigateur, le focus va sur la croix, et le second Entrée ferme la
fenêtre. L'utilisateur croit que rien ne s'est passé et doit appuyer de nouveau. Le test `does not answer the question when Enter is pressed twice`
ne le voit pas : jsdom ne place pas ce focus.

### I. Croix sur le titre

À 360 px, le titre finit à 320 px et la croix commence à 316 px.

## Preuves automatiques

| Commande        | Résultat                                                  |
| --------------- | --------------------------------------------------------- |
| `npm run lint`  | exit 0, 0 erreur, 147 avertissements                      |
| `npm run build` | exit 0                                                    |
| `npm test`      | exit 0 : 81 fichiers sur 81, 1218 tests passés, 2 ignorés |

Les 2 tests ignorés sont des bugs déjà inscrits en dette ou hors de la feature (`returnTo.test.ts`, `quarterChanges.test.ts`).

## Critères d'acceptation

« Tests » : les fichiers concernés sont passés dans la suite ci-dessus. « Navigateur » : refait dans cette phase, services locaux, compte `admin`.

| Critère du brief                                           | Preuve                                                                                         | Statut      |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------- |
| Exemple du contrat, 10 - 4 et corps attendu                | tests                                                                                          | ok          |
| 1 contre 1 sans échange, attaquants à `null`               | tests ; navigateur ; en base, attaquants de départ vides                                       | ok          |
| But contre son camp pour l'adversaire, au nom du fautif    | tests ; navigateur ; lignes `OWN_GOAL` en base                                                 | ok          |
| Annuler plusieurs fois                                     | tests                                                                                          | ok          |
| Deux touchers rapprochés = deux buts                       | tests ; navigateur                                                                             | ok          |
| Rien ne part après le dixième but sans confirmation        | tests et clavier ok ; navigateur : un double appui enregistre le match (problème G)            | **échec**   |
| Totaux du bilan                                            | tests ; navigateur, 10 - 3 avec un csc et 10 - 4                                               | ok          |
| Temps entiers et jamais décroissants                       | tests ; 29 temps relus en base                                                                 | ok          |
| Avertissements puis blocage aux limites                    | tests                                                                                          | ok          |
| Écran allumé demandé et relâché                            | tests                                                                                          | ok          |
| L'écran du PC ne s'éteint pas                              | checklist de l'utilisateur                                                                     | non vérifié |
| Recharger redonne la partie                                | tests ; navigateur                                                                             | ok          |
| Partie abîmée ni reprise ni envoyée                        | tests                                                                                          | ok          |
| Rien de sensible sur l'appareil                            | tests ; navigateur, partie gardée relue en entier                                              | ok          |
| Pas de second coup d'envoi                                 | tests ; navigateur, « En direct » demande de reprendre ou de supprimer                         | ok          |
| Deux onglets ne s'écrasent pas                             | tests ; navigateur, buts et annulation alternés entre deux onglets                             | ok          |
| Rappel sur l'accueil et « Nouveau match »                  | tests ; navigateur                                                                             | ok          |
| Chaque réponse du tableau                                  | tests ; `201`, `409` et réseau coupé réels                                                     | ok          |
| Envoi sans réponse, renvoi, `409`                          | tests ; navigateur : requête coupée, rechargement, « Renvoyer » → enregistré ; `409` → effacée | ok          |
| Double appui = un seul match                               | tests ; navigateur, sur « Enregistrer » et sur « Renvoyer »                                    | ok          |
| Score seul prérempli, rien dans l'adresse, retour possible | tests ; navigateur, rechargement compris                                                       | ok          |
| Score seul sans réponse : le déroulé ne part plus          | tests ; navigateur, rechargement et adresse directe compris                                    | ok          |
| 2 contre 2 et 1 contre 1 en base et dans l'historique      | 15 et 14 actions identiques une à une ; les deux matchs sont dans l'historique                 | ok          |
| Sans connexion, pas de coup d'envoi                        | tests ; navigateur, profil isolé                                                               | ok          |
| Session perdue en cours de partie                          | tests ; navigateur : partie continuée sans connexion ; envoi après reconnexion non refait      | non vérifié |
| Avertissement d'autre compte                               | tests ; navigateur, en changeant le compte de départ de la partie gardée                       | ok          |
| 360 × 640 et 1280, deux thèmes, clavier                    | navigateur : jeu sans défilement aux deux tailles ; 1 contre 1 joué et enregistré au clavier   | ok          |
| La saisie classique envoie le même corps                   | tests                                                                                          | ok          |
| Lint, build, tests                                         | voir plus haut                                                                                 | ok          |

**Tests de logique** : les nouveaux tests des tâches 17 à 21 ont été lancés contre le code d'avant ces tâches, dans une copie à part. Les 7 tests
attendus échouent, les 59 autres des mêmes fichiers passent.

## Revue de code

Faite par un agent au contexte neuf, sur toute la branche. Un seul constat, le problème G, relu dans le code puis reproduit. H et I viennent du
parcours dans le navigateur.

- **Corrigés** : aucun ici, les corrections passent par les tâches 23 à 25.
- **Points de vigilance du plan** : les cinq tiennent, vérifiés à la lecture.

## Vérification en conditions réelles

Navigateur Orca, hubscore `dev` (`ed6d950`) et identity server locaux.

| Vérification                                     | Résultat                                                                                   |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Thème clair et sombre                            | ok : jeu à 360 px dans les deux, bilan à 360 px dans les deux, jeu à 1280 px dans les deux |
| Largeur mobile (360 px)                          | ok : jeu, bilan, panneau des joueurs, rappel ; fenêtre de reprise, voir problème I         |
| Fenêtre de remplacement                          | Échap et croix n'envoient rien ; les deux réponses font ce qu'elles disent ; problème H    |
| Score en attente après un autre match (tâche 19) | ok : joueurs et score de la partie reviennent, le renvoi efface la partie                  |
| Abandon confirmé après « Retour » (tâche 20)     | ok : on reste sur l'accueil                                                                |
| Renouvellement pendant la déconnexion (tâche 21) | test seulement                                                                             |
| Avertissement React `ismobile` dans la console   | déjà en dette (`Header.style.tsx`), pas apporté par la branche                             |

**Matchs de test créés dans la base hubscore locale**, qui ont changé l'ELO local : `09728bb1`, `33524861`, `b1172215`, `5cd28957`, `ba9d59b5`,
`6e332951` (27/12/2026, 21:04 à 21:13 UTC).

## À faire par l'utilisateur

Après la correction et la prochaine vérification :

- [ ] **Veille du PC** réglée à 1 minute : l'écran reste allumé pendant une partie.
- [ ] **Session perdue** : se déconnecter pendant une partie, noter un but, se reconnecter, enregistrer.
- [ ] **Déconnexion sur l'environnement déployé** : « Se connecter » redemande le mot de passe (demande un domaine commun avec l'identity server).
- [ ] **Avant la mise en production** : hubscore avec `live` est en production.

À refaire en priorité à la prochaine vérification : le double appui sur le dixième but, les deux fenêtres des tâches 24 et 25, et l'envoi après une
reconnexion.

Rôles : seul `admin` a été utilisé dans cette phase. Le front ne distingue pas `USER`, `MODERATOR` et `ADMIN` ici.

## Dette et documentation

- **Raccourcis** (`shortcut:`) : aucun.
- **Ajouté à `docs/tech-debt.md`** : rien.
- **Retiré de `docs/tech-debt.md`** : rien.
- **Doc** : à jour ; aucun fichier de `docs/` modifié ne dépasse 200 lignes.
