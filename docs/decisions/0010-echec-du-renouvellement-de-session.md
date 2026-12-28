# 0010. Seul un refus du serveur met fin à la session

- **Statut** : Accepté
- **Date** : 2026-12-23

Remplace le point « Échec du renouvellement » de l'[ADR 0002](0002-authentification-oidc.md). Le reste de l'ADR 0002
reste valable.

## Contexte

L'ADR 0002 prévoit un logout dès que le renouvellement de la session échoue, quelle qu'en soit la cause. Une simple
coupure réseau déconnecte donc l'utilisateur et le redirige vers l'identity server, qu'il ne peut pas joindre : il perd
sa page alors que sa session est encore valable.

Deux contraintes pèsent sur la solution :

- l'identity server répond à un refus par un 400 générique (`"error": "Bad Request"`), sans `invalid_grant`. Une
  erreur 500 a la même forme de corps : seul le statut HTTP les distingue. `oidc-client-ts` ne transmet pas ce statut,
  mais l'identity server met son libellé dans le champ `error` ;
- le refresh token est à usage unique. Si la réponse se perd après son traitement, l'essai suivant est refusé.

## Options envisagées

1. **Logout à tout échec** (ADR 0002) : simple, mais déconnecte et fait quitter la page pour une coupure passagère.
2. **Distinguer le refus de la panne, et rester sur place** : la session survit aux pannes, au prix d'une
   classification des erreurs et de nouveaux essais à gérer nous-mêmes.
3. **Option 2 et délai de grâce côté serveur** sur l'ancien refresh token : couvre aussi la réponse perdue, mais
   affaiblit la protection contre le rejeu et demande un chantier dans `identity-server`.

## Décision

Nous utilisons l'option 2 :

- **Refus** : l'identity server rejette explicitement le renouvellement, ou `GET /me` répond encore 401 avec un token
  neuf. La session locale est effacée et l'utilisateur devient anonyme **sur place**, sans redirection. Le rejet est
  reconnu par le champ `error` du corps : `Bad Request` (libellé du statut 400) ou `invalid_grant` (valeur standard).
- **Tout autre échec** (réseau, délai dépassé, 5xx, réponse illisible) : la session est gardée et le renouvellement est
  réessayé, sans abandon.
- **Plusieurs onglets** : un verrou (`navigator.locks`) ne laisse qu'un onglet renouveler à la fois, car le refresh token
  est à usage unique. Avant de conclure à un refus, on vérifie qu'un autre onglet n'a pas déjà renouvelé la session. Un
  navigateur sans cette API n'a que cette vérification.
- **Redirection vers le logout de l'identity server** : aucune. _Modifié le 2026-12-24_ : la déconnexion volontaire reste aussi
  sur la page et ferme la session de l'identity server en arrière-plan.

## Conséquences

- **Positives** : une panne ne déconnecte plus personne et ne fait plus quitter la page.
- **Négatives / coûts** :
    - une réponse perdue après la rotation du refresh token finit en refus (limite acceptée, cas rare) ;
    - après un refus, la session de l'identity server n'est pas fermée. `login` demande les identifiants
      (`prompt: 'login'`), mais le serveur ignore ce paramètre : la reconnexion peut se faire sans mot de passe ;
    - la reconnaissance d'un refus dépend du libellé que l'identity server met dans `error`. S'il change, un refus sera
      pris pour une panne : l'utilisateur ne sera pas déconnecté à tort, mais les essais continueront.
- **Suivi** : mettre à jour `architecture/auth.md` et retirer de `tech-debt.md` les dettes résolues (401 non
  rafraîchissable, `GET /me` sans réponse).
