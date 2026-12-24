# Brief : garder la session pendant une coupure réseau

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Branche** : `fix/session-expiry`
- **Date** : 2026-12-23

## Besoin

Un utilisateur connecté dont le réseau coupe au moment du renouvellement de la session est déconnecté et redirigé vers
l'identity server. Il perd sa page alors que sa session est encore valable. Le renouvellement a lieu 60 s avant
l'expiration du jeton (durée par défaut : 10 min), donc une coupure courte suffit.

**Cause** (lue dans le code, à prouver par un test qui échoue) : tout échec est traité comme une fin de session.

- La librairie OIDC ne réessaie pas après une erreur réseau. Le jeton expire, et l'expiration déclenche un logout
  complet.
- Un 401 de l'API suivi d'un renouvellement raté déclenche le même logout.
- Au chargement de l'app, une erreur réseau rend l'utilisateur anonyme.

## Solution retenue

Dans toute l'app, on distingue deux cas :

- **Panne** (réseau coupé, délai dépassé, erreur 5xx, réponse illisible) : la session est gardée et le renouvellement
  est réessayé.
- **Refus** (le serveur rejette explicitement la session) : l'utilisateur devient anonyme sur place, avec
  « Se connecter », sans redirection.

## Rôles et accès

Aucun droit modifié. Utilisateur, modérateur et admin sont concernés de la même façon ; un anonyme n'a pas de session.

## Scénarios

1. En tant qu'utilisateur connecté, je garde ma session et ma page quand le réseau coupe pendant le renouvellement.
2. En tant qu'utilisateur connecté, je retrouve une session renouvelée au retour du réseau, sans rien faire.
3. En tant qu'utilisateur dont la session est refusée, je reste sur ma page, je comprends pourquoi je ne suis plus
   connecté et je peux me reconnecter.
4. En tant qu'utilisateur qui recharge la page pendant une coupure, je ne suis pas affiché comme déconnecté.

## Données et contrats

Aucun endpoint créé ni modifié. Contrats existants, lus dans le code des dépôts voisins :

- **Renouvellement** (`POST /oauth2/token`, identity server) : un refus est un HTTP 400 dont le corps contient
  `"error": "Bad Request"`, pas `invalid_grant`. Une erreur 500 a la même forme de corps
  (`"error": "Internal Server Error"`) : la présence d'un champ `error` ne suffit donc pas à reconnaître un refus.
- **Jeton de renouvellement** : à usage unique.
- **Profil** (`GET /me`, Hubscore) : 401 si le jeton est invalide ou si le compte est inconnu de Hubscore.

## Règles métier et cas limites

- **Nouveaux essais** : automatiques, de plus en plus espacés, sans abandon tant que la session n'est pas refusée. Un
  essai part aussi dès le retour du réseau ou de l'onglet.
- **Jeton expiré pendant la coupure** : l'utilisateur reste affiché connecté.
- **401 de l'API** : un renouvellement, puis un seul nouvel essai de la requête (inchangé). Si le renouvellement tombe
  en panne, la requête échoue et la session est gardée. S'il est refusé, l'utilisateur devient anonyme.
- **`/me`** : un 401 avec un jeton neuf est un refus. Une panne de `/me` garde la session.
- **Plusieurs onglets** : un refus vaut pour tous les onglets. Si un autre onglet vient de renouveler la session, elle
  est reprise au lieu de déconnecter.
- **Réponse perdue** : si le serveur a traité le renouvellement mais que sa réponse s'est perdue, l'essai suivant est
  refusé. L'utilisateur devient anonyme sur place (limite acceptée).
- **Pages protégées** : après un refus, « Connexion requise » remplace la page à la même adresse. Une saisie en cours
  y est perdue.
- **« Nouveau match »** : après un refus, la saisie reste à l'écran et le code d'accès est demandé.

## États et erreurs

- **Panne pendant l'utilisation** : rien de particulier. Les actions qui échouent montrent leur erreur habituelle.
- **Panne à l'ouverture ou au rechargement** (session présente, profil pas encore chargé) :
    - le compte reste en chargement et les pages publiques restent accessibles ;
    - les pages protégées gardent leur chargement habituel pendant **5 s**, puis affichent « Serveur injoignable,
      nouvel essai en cours » avec un bouton « Réessayer » ;
    - dès qu'un essai aboutit, la page s'affiche normalement.
- **Refus pendant l'utilisation** : notification « Votre session a expiré. Reconnectez-vous pour continuer. », une
  seule fois.
- **Refus à l'ouverture de l'app** : anonyme, sans notification.

## Tests

- **D'abord** : des tests qui reproduisent le bug et échouent sur le code actuel, pour l'expiration du jeton après un
  renouvellement coupé et pour un 401 suivi d'un renouvellement coupé.
- **Logique pure** : distinction entre panne et refus (erreur réseau, délai dépassé, 400, 500, réponse illisible) et
  espacement des essais.
- **Composants** : état de connexion selon le cas, message des pages protégées avant et après 5 s, notification unique.

## Critères d'acceptation

- [ ] 1. Le bug est reproduit par des tests qui échouent avant le correctif et passent après : prouvé par `npm test`
  avant et après, sorties notées dans le journal ; moyens : aucun.
- [ ] 2. Une panne pendant le renouvellement, même au-delà de l'expiration du jeton, garde l'utilisateur connecté, sans
  redirection : prouvé par test, puis dans le navigateur ; moyens : une session ouverte et le mode hors ligne.
- [ ] 3. Le renouvellement est réessayé après une panne, et dès le retour du réseau ou de l'onglet : prouvé par test.
- [ ] 4. Un 5xx, un délai dépassé ou une réponse illisible est traité comme une panne ; un 400 du renouvellement comme un
  refus : prouvé par test.
- [ ] 5. Un refus rend l'utilisateur anonyme sur la même adresse, avec « Se connecter » et sans redirection : prouvé par
  test, puis dans le navigateur ; moyens : une session dont le jeton de renouvellement a été révoqué.
- [ ] 6. Un refus pendant l'utilisation affiche une seule notification, et aucune à l'ouverture : prouvé par test.
- [ ] 7. Un 401 de l'API suivi d'une panne du renouvellement ne déconnecte pas : prouvé par test.
- [ ] 8. À l'ouverture pendant une panne, une page protégée affiche le message et « Réessayer » après 5 s, pas avant :
  prouvé par test, puis dans le navigateur (thèmes clair et sombre, mobile) ; moyens : une session ouverte et l'API
  bloquée.
- [ ] 9. Un refus causé par un renouvellement déjà fait dans un autre onglet ne déconnecte pas : prouvé par test.
- [ ] 10. La déconnexion volontaire fonctionne comme avant : prouvé dans le navigateur ; moyens : une session ouverte.
- [ ] 11. `npm run lint`, `npm run build` et `npm test` passent ; moyens : aucun.

## Hors périmètre

- Déconnexion volontaire, dont son comportement hors ligne.
- Mode hors ligne et mise en attente des actions.
- Bandeau « Connexion perdue » pendant l'utilisation.
- Délai de grâce sur le jeton de renouvellement, côté `identity-server`.

## Décisions

- **Panne serveur traitée comme une coupure** : elle ne dit rien sur la validité de la session.
- **Message différé à l'ouverture** : l'utilisateur demande d'attendre avant d'afficher l'erreur, car la plupart des
  pannes se règlent vite. Durée validée : 5 s.
- **Pas de profil gardé dans le navigateur** : le rôle affiché pourrait être périmé.
- **Rien d'affiché pendant une coupure en cours d'utilisation** : un bandeau serait une feature à part.
- **Notification lors d'un refus** : sans elle, le changement passe inaperçu sur une page publique.
- **Réponse perdue** : limite acceptée, le cas est rare.
- **Notification avec plusieurs onglets** (ajouté à la planification) : chaque onglet où l'utilisateur était connecté
  l'affiche une fois. Une déconnexion volontaire dans un autre onglet ne l'affiche pas.
- **ADR** : [0010](../../docs/decisions/0010-echec-du-renouvellement-de-session.md), qui remplace en partie l'ADR 0002.

## Glossaire

- Aucun.
