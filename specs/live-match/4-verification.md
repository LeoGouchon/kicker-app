# Rapport de vérification : Match en direct

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md) · **Plan** : [2-plan.md](2-plan.md) · **Journal** : [3-execution.md](3-execution.md)
- **Commits vérifiés** : `origin/dev...4e16730`, les 27 et 28/12/2026 (cinquième vérification)

## Verdict

Prêt après la checklist ci-dessous. Les constats J, K et L de la quatrième vérification sont corrigés et revus dans le navigateur. La revue a trouvé
trois problèmes de plus, corrigés dans cette phase ; un constat optionnel est inscrit en dette.

| Problème trouvé ici                                                                                                   | Correction |
| --------------------------------------------------------------------------------------------------------------------- | ---------- |
| M. Au doigt, après un échange de postes, l'info-bulle couvre la case de l'attaquant : les buts suivants sont perdus   | `a7abcf1`  |
| N. Score seul envoyé sans réponse : « Nouveau match » rouvert ne dit plus que le match est peut-être déjà enregistré  | `62294a9`  |
| O. Score seul envoyé sans réponse, puis autre compte : `/live-match` ne dit pas que la partie vient d'un autre compte | `4e16730`  |

**Pourquoi M n'avait pas été vu** : les vérifications précédentes cliquaient à la souris. Avec de vrais événements tactiles, trois appuis de suite sur la
case de l'attaquant ne notaient rien, sans rien signaler, ce que Q17 interdit. Après la correction : trois appuis, trois buts, aux deux tailles.

## Preuves automatiques

Lancées sur `4e16730`, après la dernière correction.

| Commande        | Résultat                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| `npm run lint`  | exit 0, 0 erreur, 148 avertissements                                                                            |
| `npm run build` | exit 0                                                                                                          |
| `npm test`      | exit 0 : 81 fichiers sur 81, 1233 tests passés, 2 ignorés (lancé en trois parts, `--shard`, même configuration) |

Les 2 tests ignorés sont hors de la feature (`returnTo.test.ts`, `quarterChanges.test.ts`).

## Critères d'acceptation

« Tests » : les fichiers concernés sont passés dans la suite ci-dessus. « Navigateur » : refait dans cette phase, services locaux, compte `user`.

| Critère du brief                                           | Preuve                                                                                                         | Statut      |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------- |
| Exemple du contrat, 10 - 4 et corps attendu                | tests                                                                                                          | ok          |
| 1 contre 1 sans échange, attaquants à `null`               | tests ; navigateur ; en base, attaquants de départ vides                                                       | ok          |
| But contre son camp pour l'adversaire, au nom du fautif    | tests ; navigateur et base                                                                                     | ok          |
| Annuler plusieurs fois                                     | tests ; navigateur : trois annulations, score et postes rétablis                                               | ok          |
| Deux touchers rapprochés = deux buts                       | tests ; navigateur, 60 ms d'écart ; au doigt après un échange (problème M)                                     | ok          |
| Rien ne part après le dixième but sans confirmation        | tests ; navigateur : 6 doubles appuis sur le dixième but et 6 sur « Annuler le dernier but », aux deux tailles | ok          |
| Totaux du bilan                                            | tests ; navigateur, 10 - 2 avec un csc et un but sans buteur                                                   | ok          |
| Temps entiers et jamais décroissants                       | tests ; temps en base identiques à ceux de l'appareil                                                          | ok          |
| Avertissements puis blocage aux limites                    | tests ; navigateur : 40 et 50 actions, 1 h 52 et 2 h 01, dixième but en 50e action                             | ok          |
| Écran allumé demandé et relâché                            | tests                                                                                                          | ok          |
| L'écran du PC ne s'éteint pas                              | checklist de l'utilisateur                                                                                     | non vérifié |
| Recharger redonne la partie                                | tests ; navigateur                                                                                             | ok          |
| Partie abîmée ni reprise ni envoyée                        | tests ; navigateur : un double Entrée la garde (constat L)                                                     | ok          |
| Rien de sensible sur l'appareil                            | tests ; navigateur : champs de la partie relus après un vrai coup d'envoi                                      | ok          |
| Pas de second coup d'envoi                                 | tests ; navigateur, « Jouer en direct » demande de reprendre ou de supprimer                                   | ok          |
| Deux onglets ne s'écrasent pas                             | tests ; navigateur, buts et annulation alternés entre deux onglets                                             | ok          |
| Rappel sur l'accueil et « Nouveau match »                  | tests ; navigateur, puis absent après l'enregistrement                                                         | ok          |
| Chaque réponse du tableau                                  | tests ; `201`, `409` et envoi interrompu réels ; `400`, `401`, `429` et `5xx` par test seulement               | ok          |
| Envoi sans réponse, renvoi, `409`                          | tests ; navigateur : page rechargée une fois la requête partie, « Renvoyer », `409`, un seul match en base     | ok          |
| Double appui = un seul match                               | tests ; navigateur, sur « Enregistrer » et « Renvoyer »                                                        | ok          |
| Score seul prérempli, rien dans l'adresse, retour possible | tests ; navigateur, avec et sans vainqueur, rechargement et « Reprendre » compris                              | ok          |
| Score seul sans réponse : le déroulé ne part plus          | tests ; navigateur : requête interrompue, adresse directe, avertissement dès la réouverture (problème N)       | ok          |
| 2 contre 2 et 1 contre 1 en base et dans l'historique      | navigateur et SQL : 13 et 10 actions identiques une à une ; historique relu                                    | ok          |
| Sans connexion, pas de coup d'envoi                        | tests ; navigateur, adresse directe                                                                            | ok          |
| Session perdue en cours de partie                          | tests ; navigateur : déconnexion depuis un autre onglet, buts, rechargement, reconnexion, enregistrement       | ok          |
| Avertissement d'autre compte                               | tests ; navigateur : jeu, bilan et score sans réponse (problème O) ; absent avec le même compte                | ok          |
| 360 × 640 et 1280, deux thèmes, clavier                    | navigateur : jeu et bilan sans défilement ni coupure ; 1 contre 1 joué et envoyé au clavier seul               | ok          |
| La saisie classique envoie le même corps                   | tests                                                                                                          | ok          |
| Lint, build, tests                                         | voir plus haut                                                                                                 | ok          |

L'« autre compte » du navigateur est simulé : la partie gardée porte un autre identifiant de départ que celui du compte `user` connecté.

**Tests de logique** : dix règles faussées exprès dans `liveMatch.ts` et `keptLiveMatch.ts` font chacune échouer au moins un test.

## Revue de code

Faite par un agent au contexte neuf, sur toute la branche, sans lui montrer les rapports précédents. Chaque constat a été relu dans le code, et M mesuré
dans le navigateur avant d'être accepté.

- **Corrigés** : M, N et O, chacun avec un test qui échouait avant. Pour O, la règle « peut-être déjà enregistré » existait déjà dans
  `LiveMatchLoss.tsx` : elle est maintenant partagée et testée (`isMaybeSaved`, `liveMatch.ts`). O a été corrigé avec l'accord de l'utilisateur.
- **Non traité** (optionnel) : le même bouton de 44 px est défini quatre fois (`PlayerPanel.style.tsx`, deux fois ; `LiveMatch.style.tsx` ;
  `PendingScore.style.tsx`). Sans effet pour l'utilisateur, inscrit en dette (P3).
- **Points de vigilance du plan** : les cinq tiennent, vérifiés à la lecture.

## Vérification en conditions réelles

Navigateur Orca, hubscore et identity server locaux. L'agent s'est connecté lui-même, avec l'accord de l'utilisateur, au compte de développement `user`.

| Vérification                          | Résultat                                                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Constat J : doubles appuis            | ok : 10 sur « Coup d'envoi », 3 sur « Reprendre » et 6 sur « Annuler le dernier but », aucun but en trop |
| Constat K : hubscore en pause         | ok : rien à 3,5 s, l'alerte à 8 s, puis elle disparaît et « Renvoyer » répond quand hubscore repart      |
| Thème clair et sombre                 | ok : jeu, limite, bilan, score sans réponse                                                              |
| Largeur mobile (360 px)               | ok : aucun débordement ; titres des deux fenêtres à côté de la croix                                     |
| Fenêtre de remplacement               | ok : ouverte après un double Entrée ; « C'est un autre match » garde la partie et rend son score         |
| Navigation                            | ok : menu actif, onglets, fil d'Ariane, retour, rechargement                                             |
| Renouvellement pendant la déconnexion | test seulement (tâche 21)                                                                                |
| Avertissement React dans la console   | prop booléenne transmise au DOM ; sans doute `ismobile`, déjà en dette (nom non relu)                    |

**Session perdue pendant la mise en veille du PC** : l'identity server a émis un nouveau jeton (02:30 UTC) que le navigateur n'a jamais utilisé. C'est la
limite acceptée par l'[ADR 0010](../../docs/decisions/0010-echec-du-renouvellement-de-session.md), hors de cette branche. L'app est passée à « non
connecté » sur place, comme prévu.

**Matchs de test créés dans la base hubscore locale**, qui ont changé l'ELO local : `878e9795` (27/12), `ae17de8f`, `955197a2`, `68e85b1f`,
`debbb973`, `1c06f572` (28/12).

## À faire par l'utilisateur

- [ ] **Vrai téléphone**, si possible : échanger les postes puis noter un but aussitôt ; noter un but juste après le coup d'envoi (les appuis des 500
      premières millisecondes sont ignorés). Demande une adresse en HTTPS : le coup d'envoi échoue sur `http://<ip locale>`.
- [ ] **Veille du PC** réglée à 1 minute : l'écran reste allumé pendant une partie.
- [ ] **Déconnexion sur l'environnement déployé** : « Se connecter » redemande le mot de passe (demande un domaine commun avec l'identity server).
- [ ] **Avant la mise en production** : hubscore avec `live` est en production.

Rôles : seul `user` a servi ici ; `admin` avait servi à la vérification précédente. `MODERATOR` n'a pas été essayé ; le front ne les distingue pas ici.

## Dette et documentation

- **Raccourcis** (`shortcut:`) : aucun.
- **Ajouté à `docs/tech-debt.md`** : le bouton de 44 px défini quatre fois (P3). Les écarts acceptés y sont déjà.
- **Retiré de `docs/tech-debt.md`** : rien.
- **Doc mise à jour** : `docs/architecture/live-match.md` (avertissement à la réouverture de « Nouveau match »). Aucun fichier de `docs/` modifié ne
  dépasse 200 lignes.
- **Hors de la branche** : `docs/getting-started.md` ne dit pas que la connexion locale demande aussi le front de l'identity server
  (`identity-server/frontend`, port 5180). Sans lui, « Se connecter » mène à une page vide.
