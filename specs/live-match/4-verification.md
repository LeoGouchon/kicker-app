# Rapport de vérification : Match en direct

- **Statut** : bloqué (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...24c5cad`, le 27/12/2026 (quatrième vérification)

## Verdict

Bloqué : un double appui sur « Coup d'envoi » ou « Annuler le dernier but » note un but que personne n'a marqué. Aucun critère du brief n'est en échec,
mais l'utilisateur a choisi de corriger les trois constats trouvés ; les tâches sont à la fin de [2-plan.md](2-plan.md).

| Constat                                                                                                    | Gravité     | Tâche |
| ---------------------------------------------------------------------------------------------------------- | ----------- | ----- |
| J. Double appui sur « Coup d'envoi » ou « Annuler le dernier but » : le second appui note un but           | à améliorer | 26    |
| K. Bilan rouvert pendant une panne du serveur : « Enregistrer » tourne sans explication                    | à améliorer | 27    |
| L. Partie illisible : un double Entrée sur « Abandonner la partie » l'efface sans que la question soit lue | optionnel   | 28    |

Les problèmes G, H et I de la troisième vérification sont corrigés (tâches 23 à 25), revus dans le navigateur.

### J. Double appui juste avant l'écran de jeu

C'est le problème G dans l'autre sens : l'écran de jeu remplace la page dès le premier appui, et ses cases répondent aussitôt. Reproduit dans le
navigateur, second appui environ 90 ms après le premier :

| Départ                                                       | Résultat                                                                              |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| « Coup d'envoi », 1280 × 800                                 | la partie commence à 1 - 0, en 1 contre 1 comme en 2 contre 2                         |
| « Coup d'envoi », 360 × 640, côté gauche                     | la partie commence à 1 - 0, but sans buteur                                           |
| « Annuler le dernier but », côté gauche                      | un dixième but est noté de nouveau, pour l'attaquant de l'équipe A : le bilan revient |
| « Annuler le dernier but », côté droit                       | un but est noté pour l'équipe B, 9 - 6                                                |
| au centre du bouton (« Coup d'envoi » à 360 × 640 seulement) | rien, l'appui tombe entre les deux équipes                                            |

Le but en trop se voit et s'annule. Le cas le plus discret est le dixième but qui change de buteur : le score du bilan reste le même, et rien ne se
corrige après l'envoi. **Correction proposée** : la garde de 500 ms du bilan, partagée avec l'écran de jeu. Elle ne contredit pas Q17, car personne ne
marque dans la demi-seconde qui suit l'affichage.

### K. Panne pendant le bilan

Backend arrêté, page rechargée sur un bilan : dix secondes après, « Enregistrer » est toujours en chargement et aucun texte ne dit pourquoi. Rien n'est
perdu, et le bouton revient seul avec le serveur. **Correction proposée** : après 5 s, « Serveur injoignable, nouvel essai en cours », comme
`WithProtectionRoute`.

### L. Partie illisible

La fenêtre s'ouvre avec le focus sur « Abandonner ». Effet faible : cette partie ne peut être ni reprise ni envoyée. **Correction proposée** : le focus
sur « Annuler », comme dans `useAbandonLiveMatch`.

## Preuves automatiques

| Commande        | Résultat                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| `npm run lint`  | exit 0, 0 erreur, 147 avertissements                                                                            |
| `npm run build` | exit 0                                                                                                          |
| `npm test`      | exit 0 : 81 fichiers sur 81, 1222 tests passés, 2 ignorés (lancé en trois parts, `--shard`, même configuration) |

Les 2 tests ignorés sont hors de la feature (`returnTo.test.ts`, `quarterChanges.test.ts`).

## Critères d'acceptation

« Tests » : les fichiers concernés sont passés dans la suite ci-dessus. « Navigateur » : refait dans cette phase, services locaux, comptes `user` et
`admin`.

| Critère du brief                                           | Preuve                                                                                                    | Statut      |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------- |
| Exemple du contrat, 10 - 4 et corps attendu                | tests                                                                                                     | ok          |
| 1 contre 1 sans échange, attaquants à `null`               | tests ; navigateur ; en base, attaquants de départ vides                                                  | ok          |
| But contre son camp pour l'adversaire, au nom du fautif    | tests ; navigateur                                                                                        | ok          |
| Annuler plusieurs fois                                     | tests ; navigateur : score, postes et identifiant                                                         | ok          |
| Deux touchers rapprochés = deux buts                       | tests ; navigateur, 50 à 75 ms d'écart                                                                    | ok          |
| Rien ne part après le dixième but sans confirmation        | tests ; navigateur : double appui aux deux tailles, rien ne part et le but reste ; voir le constat J      | ok          |
| Totaux du bilan                                            | tests ; navigateur, 10 - 4 avec deux csc et un but sans buteur                                            | ok          |
| Temps entiers et jamais décroissants                       | tests ; temps en base identiques à ceux de l'appareil                                                     | ok          |
| Avertissements puis blocage aux limites                    | tests ; navigateur : 40 et 50 actions, 1 h 52 et 2 h 01, dixième but en 50e action                        | ok          |
| Écran allumé demandé et relâché                            | tests                                                                                                     | ok          |
| L'écran du PC ne s'éteint pas                              | checklist de l'utilisateur                                                                                | non vérifié |
| Recharger redonne la partie                                | tests ; navigateur : score, postes, dernière action                                                       | ok          |
| Partie abîmée ni reprise ni envoyée                        | tests ; navigateur ; voir le constat L                                                                    | ok          |
| Rien de sensible sur l'appareil                            | tests ; navigateur, partie écrite après un vrai coup d'envoi relue en entier                              | ok          |
| Pas de second coup d'envoi                                 | tests ; navigateur, « Jouer en direct » demande de reprendre ou de supprimer                              | ok          |
| Deux onglets ne s'écrasent pas                             | tests ; navigateur, buts et annulation alternés entre deux onglets                                        | ok          |
| Rappel sur l'accueil et « Nouveau match »                  | tests ; navigateur, sans nom de joueur                                                                    | ok          |
| Chaque réponse du tableau                                  | tests ; `201`, `409` et réseau coupé réels ; `400`, `401`, `429` et `5xx` par test seulement              | ok          |
| Envoi sans réponse, renvoi, `409`                          | tests ; navigateur : réseau coupé puis renvoi ; page fermée pendant la requête, puis `409`, un seul match | ok          |
| Double appui = un seul match                               | tests ; navigateur, sur « Enregistrer » et sur « Renvoyer »                                               | ok          |
| Score seul prérempli, rien dans l'adresse, retour possible | tests ; navigateur, rechargement et « Reprendre » compris                                                 | ok          |
| Score seul sans réponse : le déroulé ne part plus          | tests ; navigateur, rechargement et adresse directe compris, puis renvoi enregistré                       | ok          |
| 2 contre 2 et 1 contre 1 en base et dans l'historique      | navigateur et SQL : actions identiques une à une ; le 1 contre 1 est relu dans l'historique               | ok          |
| Sans connexion, pas de coup d'envoi                        | tests ; navigateur, profil isolé, adresse directe                                                         | ok          |
| Session perdue en cours de partie                          | tests ; navigateur, parcours complet pour la première fois (ci-dessous)                                   | ok          |
| Avertissement d'autre compte                               | tests ; navigateur : affiché si le compte de départ diffère, absent avec le même                          | ok          |
| 360 × 640 et 1280, deux thèmes, clavier                    | navigateur : jeu sans défilement ni coupure ; 1 contre 1 fini et enregistré au clavier                    | ok          |
| La saisie classique envoie le même corps                   | tests                                                                                                     | ok          |
| Lint, build, tests                                         | voir plus haut                                                                                            | ok          |

**Session perdue** : coup d'envoi connecté, buts, déconnexion depuis un autre onglet, deux buts de plus, rechargement, fin de la partie, « Se connecter »,
retour au bilan, « Enregistrer ». Rien ne part seul, et les 13 actions sont en base.

**Tests de logique** : dix règles faussées exprès dans `liveMatch.ts` et `keptLiveMatch.ts` font chacune échouer au moins un test. Sans les corrections
des tâches 23 et 24, les 4 tests attendus échouent et les 46 autres des mêmes fichiers passent.

## Revue de code

Faite par un agent au contexte neuf, sur toute la branche. Verdict : prêt, aucun constat bloquant.

- **Corrigés** : aucun ici.
- **Non traités** : J, K et L, relus dans le code puis reproduits dans le navigateur. Les corrections passent par les tâches 26 à 28.
- **Points de vigilance du plan** : les cinq tiennent, vérifiés à la lecture.

## Vérification en conditions réelles

Navigateur Orca, hubscore et identity server locaux. L'utilisateur a demandé que l'agent se connecte lui-même, avec les comptes de développement du
jeu de données de l'identity server.

| Vérification                                     | Résultat                                                                                              |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Thème clair et sombre                            | ok : jeu, bilan et fenêtre de reprise aux deux tailles ; fenêtre de remplacement à 360 px             |
| Largeur mobile (360 px)                          | ok : aucun titre sous la croix (tâche 25)                                                             |
| Fenêtre de remplacement (tâche 24)               | ok : ouverte après deux et trois Entrée ; Tab mène aux boutons ; Échap n'envoie rien et rend le focus |
| Navigation                                       | ok : fil d'Ariane, menu actif, bouton retour, rechargement                                            |
| Joueur absent de la liste de l'API               | ok : la case est à choisir de nouveau, comme le veut le brief                                         |
| Renouvellement pendant la déconnexion (tâche 21) | test seulement                                                                                        |
| Avertissement React `ismobile` dans la console   | déjà en dette (`Header.style.tsx`), pas apporté par la branche                                        |

**Matchs de test créés dans la base hubscore locale**, qui ont changé l'ELO local : `8f431df5`, `d2a96c2b`, `ce5dd124`, `ecf08de9`, `9ccbb8d9`,
`d49e7fe6`, `c0d84bdf`, `0bbc7e38`, `491520d9` (27/12/2026, 22:25 à 22:33 UTC).

## À faire par l'utilisateur

Après la correction et la prochaine vérification :

- [ ] **Veille du PC** réglée à 1 minute : l'écran reste allumé pendant une partie.
- [ ] **Déconnexion sur l'environnement déployé** : « Se connecter » redemande le mot de passe (demande un domaine commun avec l'identity server).
- [ ] **Avant la mise en production** : hubscore avec `live` est en production.

À refaire en priorité à la prochaine vérification : les trois constats J, K et L, et le double appui sur le dixième but.

Rôles : `user` et `admin` ont été utilisés. `MODERATOR` ne l'a pas été ; le front ne le distingue pas ici.

## Dette et documentation

- **Raccourcis** (`shortcut:`) : aucun.
- **Ajouté à `docs/tech-debt.md`** : rien ; J, K et L sont corrigés plutôt qu'inscrits. Les écarts acceptés y sont déjà.
- **Retiré de `docs/tech-debt.md`** : rien.
- **Doc** : à jour ; aucun fichier de `docs/` modifié ne dépasse 200 lignes.
- **Hors de la branche** : `docs/getting-started.md` ne dit pas que la connexion locale demande aussi le front de l'identity server
  (`identity-server/frontend`, port 5180). Sans lui, « Se connecter » mène à une page vide.
