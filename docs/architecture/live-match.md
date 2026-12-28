# Match en direct

Comment une partie notée but par but est gardée sur l'appareil, partagée entre les pages et envoyée une seule fois.

## Fichiers clés

- `src/utils/live-match/liveMatch.type.ts` : type de la partie gardée (`KeptLiveMatch`) et de l'état de l'envoi.
- `src/utils/live-match/liveMatch.ts` : règles du jeu (score, postes, limites, bilan, corps envoyé).
- `src/utils/live-match/keptLiveMatch.ts` : lecture prudente de la partie gardée et transitions de l'envoi.
- `src/hooks/keptLiveMatchStore.ts` : stockage, onglets, repli en mémoire. `src/hooks/useKeptLiveMatch.ts` le lit dans React.
- `src/pages/live-match/LiveMatch.tsx` : choisit l'écran d'après la partie gardée.
- `src/pages/live-match/hooks/useSendLiveMatch.ts` : envoi de la partie avec son déroulé.
- `src/modules/newMatch/hooks/useSubmitMatch.tsx` : envoi du score seul, depuis « Nouveau match ».
- `src/components/live-match-reminder/LiveMatchReminder.tsx` : rappel sur l'accueil et sur « Nouveau match ».

## La partie gardée

Une seule partie par navigateur, en JSON, sous la clé `localStorage` `kicker.liveMatch`. Elle est écrite au coup d'envoi puis
à chaque action, et effacée une fois le match enregistré ou la partie abandonnée.

```ts
export type KeptLiveMatch = {
    version: 1;
    id: string;
    startedAt: number;
    starterId: string;
    teamSize: TeamSize;
    players: Partial<Record<PlayerSlotName, KeptPlayer>>;
    events: LiveMatchEvent[];
    delivery: LiveMatchDelivery;
    isScoreOnly: boolean;
};
```

- **`id`** : créé au coup d'envoi, il ne change jamais. L'API s'en sert pour reconnaître un match déjà enregistré (`409`).
- **`starterId`** : identifiant technique du compte de départ, pour prévenir si un autre compte reprend la partie.
- **`players`** : identifiant et nom affiché seulement. `playerA1` et `playerB1` sont les attaquants de départ.
- **Jamais gardés** : jeton, e-mail, rôle, code d'accès. Rien non plus dans l'URL ni dans la console.
- **Score, postes et vainqueur** ne sont pas stockés : `liveMatch.ts` les déduit de `events`.

`parseKeptLiveMatch` vérifie la forme **et** les règles (joueurs différents, temps jamais décroissants, 50 actions et 2 heures au plus,
rien après le dixième but). Un contenu refusé donne le statut `unreadable` : `/live-match` propose de l'abandonner, et le
rappel ne s'affiche pas, faute de score lisible.

## L'écran affiché

| Partie gardée                   | Écran de `/live-match`                              |
| ------------------------------- | --------------------------------------------------- |
| aucune                          | `Composition`, dans `WithProtectionRoute`           |
| illisible                       | `Result` avec « Abandonner la partie »              |
| `delivery` vaut `score-unknown` | `PendingScore` : finir l'enregistrement, abandonner |
| sans vainqueur                  | `PlayScreen`                                        |
| avec un vainqueur               | `MatchSummary` : bilan et envoi                     |

Un écran remplace l'autre dès le premier appui (coup d'envoi, dixième but, but annulé, reprise). Pendant 500 ms, les deux colonnes de l'écran de jeu
et les boutons du bas du bilan ignorent donc les appuis, sans changer d'aspect (`useIgnoreDoubleTap`) : le second appui d'un double appui noterait
sinon un but, ou tomberait sur « Enregistrer ». Ensuite, deux touchers rapprochés sont bien deux buts. Dans un test, `skipDoubleTapDelay`
(`LiveMatch.testHelpers.tsx`) passe ce délai.

## L'état de l'envoi

`delivery` est une seule valeur, pour que les cas impossibles ne puissent pas s'écrire :

| Valeur                       | Sens                                                                         |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `none`                       | rien n'est parti, ou l'envoi n'a rien laissé (`401`)                         |
| `live-unknown`               | la partie est partie sans réponse claire : elle est peut-être enregistrée    |
| `live-refused`               | refusée (`400`) dès le premier envoi : elle n'est pas enregistrée            |
| `live-refused-after-unknown` | refusée après un envoi sans réponse, qui l'a peut-être enregistrée           |
| `score-unknown`              | le score seul est parti sans réponse claire : le déroulé ne peut plus partir |

`live-unknown` et `score-unknown` sont écrits **avant** le départ de la requête : fermer la page pendant l'envoi compte ainsi
comme une absence de réponse.

### Transitions

| Depuis                                    | Événement                                      | Vers                         | Fonction          |
| ----------------------------------------- | ---------------------------------------------- | ---------------------------- | ----------------- |
| `none`, `live-unknown`, avec un vainqueur | départ de la partie                            | `live-unknown`               | `startLiveSend`   |
| envoi parti de `none`                     | `400`                                          | `live-refused`               | `settleLiveSend`  |
| envoi parti de `live-unknown`             | `400`                                          | `live-refused-after-unknown` | `settleLiveSend`  |
| envoi de la partie                        | `401`                                          | l'état d'avant l'envoi       | `settleLiveSend`  |
| envoi de la partie                        | réseau, délai, `429`, `5xx`, réponse illisible | `live-unknown`               | `settleLiveSend`  |
| `score-unknown`                           | réponse tardive à l'envoi de la partie         | `score-unknown`, inchangé    | `settleLiveSend`  |
| `none`, `live-refused`                    | annulation de la dernière action               | `none`                       | `undoLastAction`  |
| `none`, `live-refused`, `score-unknown`   | départ du score seul, si `isScoreOnly`         | `score-unknown`              | `startScoreSend`  |
| envoi du score seul                       | `400`, `401`                                   | l'état d'avant l'envoi       | `settleScoreSend` |
| envoi du score seul                       | toute autre erreur                             | `score-unknown`              | `settleScoreSend` |

- **Enregistré** : un `201` efface la partie, et un `409` aussi quand elle part avec son déroulé. Un succès dont le corps
  n'est pas un match (page d'un proxy) compte comme une absence de réponse.
- **Transition interdite** : `startLiveSend` et `startScoreSend` rendent `undefined`, et rien ne part.
- **Renvoi** : à la main seulement, avec le même `id`. La recherche d'un match similaire n'a lieu que depuis `none`.
- Pendant la requête, le bilan montre l'état d'avant l'envoi, sinon « Pas de réponse claire » s'afficherait trop tôt.
- **Serveur injoignable** : tant que la session se vérifie, le bouton d'envoi est en chargement. Au bout de 5 s, le bilan l'explique, avec le même
  délai et le même texte que `WithProtectionRoute` (`useServerUnreachable`).

## Le store : onglets et repli en mémoire

`keptLiveMatchStore` vit hors de React, et `useKeptLiveMatch` le lit avec `useSyncExternalStore`. Un envoi se règle donc même si
la page a été quittée.

```ts
const update = (id: string, change: (match: KeptLiveMatch) => KeptLiveMatch | undefined): KeptLiveMatch | undefined => {
    const match = getMatch(id);
    const changed = match && change(match);

    if (changed) write(JSON.stringify(changed));

    return changed;
};
```

- **Relire avant d'écrire** : `update` part du contenu actuel du stockage, pas de celui du dernier rendu. Un onglet n'écrase
  donc pas les actions de l'autre.
- **Vérifier l'identifiant** : une réponse tardive ne touche pas à une partie commencée depuis.
- **`start`** refuse de remplacer une partie gardée, même illisible.
- **Autres onglets** : l'événement `storage` provoque un nouveau rendu.
- **Stockage refusé ou plein** : la partie reste en mémoire (`isVolatile`) et une alerte demande de ne pas recharger. Une version
  plus ancienne déjà stockée y reste, car l'effacer pourrait tout perdre.

## Revenir sur une partie en cours

Le menu n'a pas d'entrée propre au direct : « Nouveau match » reste en surbrillance sur `/live-match` (`getMenuPath`).
« Nouveau match » a deux onglets, « Score final » (`/new-match`) et « En direct » (`/live-match`), dans `MatchModeHeader`. Les joueurs
choisis suivent d'un onglet à l'autre par l'état du routeur (`useMatchDraft`), jamais par l'URL ; le coup d'envoi et l'enregistrement les en retirent.
L'onglet « En direct » et « Jouer en direct » (accueil) passent par `useOpenLiveMatch`. Si une partie est
gardée, une modale rappelle les joueurs et le score, et propose de la reprendre ou de la supprimer ; la fermer ne change rien. Elle ne s'ouvre pas pour une partie
illisible ou en `score-unknown` : la page a déjà ses propres choix. « Reprendre », dans le rappel, l'adresse directe et un
rechargement ramènent à la partie sans rien demander.

## Plein écran

`AppContent` masque son shell sur `/live-match` tant qu'une partie est gardée, sauf en `score-unknown`, sans changer d'arbre
React : la page garde son état et son bandeau. Voir [routing.md](routing.md#pages-plein-écran).

`useWakeLock` garde l'écran allumé pendant le jeu, au plus jusqu'à 2 heures ; un refus de l'appareil est sans effet.

## Enregistrer uniquement le score final

Possible depuis `none` et `live-refused` (`canFinishWithScoreOnly`), donc jamais quand la partie est peut-être déjà enregistrée.

1. `chooseScoreOnly` met `isScoreOnly` à `true`, puis « Nouveau match » s'ouvre. Rien ne passe par l'URL.
2. « Nouveau match » lit la partie gardée à l'ouverture et remplit les joueurs, ainsi que le score si une équipe a 10 buts.
3. À l'envoi, `startScoreSend` relit l'état : si un autre onglet a envoyé ou repris la partie, rien ne part et la page
   demande de recharger.
4. La partie n'est effacée qu'une fois le match enregistré.

Si les joueurs ne sont plus ceux de la partie (`hasSamePlayers` : l'ordre dans l'équipe ne compte pas), une fenêtre demande avant tout
envoi si le match la remplace (`useAskReplacesLiveMatch`). « Remplacer la partie » suit les étapes ci-dessus. « C'est un autre match »
envoie une saisie ordinaire : la partie n'est ni verrouillée ni effacée, quelle que soit la réponse. Une fois cet autre match
enregistré, la saisie reprend les joueurs et le score de la partie, comme après un rechargement. Fermer la fenêtre n'envoie rien.

« Reprendre » (`resumeLiveMatch`), noter ou annuler remet `isScoreOnly` à `false`. En `score-unknown`, il ne reste qu'à vérifier
l'historique, renvoyer le score ou abandonner ; « Nouveau match » l'affiche dès l'ouverture, avec le lien « Historique ».

## Limites connues

- **Deux onglets qui envoient le score seul en même temps** : si l'un reste sans réponse puis que l'autre est refusé, la partie
  redevient reprenable, avec un risque de doublon (voir [../tech-debt.md](../tech-debt.md)).
- **Score choisi à la main** (partie sans vainqueur) : il n'est pas gardé et se choisit de nouveau après un rechargement.
- **Quitter puis revenir pendant l'envoi** : le bilan montre « Pas de réponse claire » alors que la requête court encore. Un
  renvoi porte le même `id`, donc sans doublon.
- **HTTP hors `localhost`** : le coup d'envoi échoue, car `crypto.randomUUID` n'y existe pas (voir
  [../tech-debt.md](../tech-debt.md)).
- **Recharger sans réseau** n'affiche pas l'app ; la partie gardée revient avec le réseau.
