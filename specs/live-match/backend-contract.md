# Match en direct : contrat du backend pour kicker-app

Entrée du cadrage de la feature « Match en direct » côté kicker-app, à donner à `/gouchon:feature`. Ce fichier dit ce que
hubscore a livré et les règles à respecter. Il ne remplace pas le brief : l'écran et le parcours restent à cadrer.
À copier dans `specs/live-match/backend-contract.md` une fois la branche créée (comme `specs/achievement/`).

**Statut du contrat** : confirmé, livré et vérifié côté backend. Aucun endpoint n'est « à créer ».

**Sources qui font foi** (dépôt `hubscore`, branche `dev`, PR #69, commit `ed6d950`) :

- `specs/live-match/1-brief.md` (besoin et règles) et `4-verification.md` (preuves) ;
- `docs/architecture/api.md`, `docs/decisions/0011-match-en-direct-journal-evenements.md`, `docs/glossary.md`.

## Le besoin

Aujourd'hui, un match s'enregistre une fois terminé, avec son score. Les joueurs veulent poser le téléphone à côté du
baby-foot et noter chaque but pendant la partie, pour garder qui a marqué, à quel poste et quand. Ces données serviront
plus tard à des statistiques.

1. On choisit 2 ou 4 joueurs ; en 2 contre 2, l'attaquant et le défenseur de départ de chaque équipe.
2. On note chaque action : but avec buteur, but sans buteur (personne n'a vu), but contre son camp au nom du fautif,
   échange de postes d'une équipe.
3. On peut annuler la dernière action, plusieurs fois de suite si besoin.
4. Au dixième but d'une équipe, on confirme et le match part **en une seule fois**.

Le résultat est un match ordinaire : historique, ELO, classements et succès comme d'habitude.

## L'appel

`POST /kicker/matches`, déjà appelé par `useCreateMatch` (`src/hooks/useApiEndPoint/useMatch.ts`), avec un champ facultatif
`live` en plus. Sans `live`, rien ne change. **Connexion obligatoire** ; tout rôle convient, même sans jouer dans le match.

```json
{
    "player1AId": "<A1>",
    "player2AId": "<A2>",
    "player1BId": "<B1>",
    "player2BId": "<B2>",
    "scoreA": 10,
    "scoreB": 4,
    "live": {
        "id": "<UUID créé au coup d'envoi>",
        "startingAttackerAId": "<A1>",
        "startingAttackerBId": "<B1>",
        "events": [
            { "type": "GOAL", "team": "A", "playerId": "<A1>", "elapsedMs": 1000 },
            { "type": "POSITION_SWAP", "team": "A", "playerId": null, "elapsedMs": 2000 },
            { "type": "GOAL", "team": "A", "playerId": "<A1>", "elapsedMs": 3000 },
            { "type": "GOAL", "team": "A", "playerId": "<A2>", "elapsedMs": 4000 },
            { "type": "OWN_GOAL", "team": "B", "playerId": "<A1>", "elapsedMs": 5000 },
            { "type": "GOAL", "team": "B", "playerId": null, "elapsedMs": 6000 },
            { "type": "POSITION_SWAP", "team": "B", "playerId": null, "elapsedMs": 7000 },
            { "type": "GOAL", "team": "B", "playerId": "<B1>", "elapsedMs": 8000 },
            { "type": "GOAL", "team": "B", "playerId": "<B2>", "elapsedMs": 9000 },
            { "type": "GOAL", "team": "A", "playerId": "<A2>", "elapsedMs": 10000 },
            { "type": "GOAL", "team": "A", "playerId": "<A2>", "elapsedMs": 10001 },
            { "type": "GOAL", "team": "A", "playerId": "<A2>", "elapsedMs": 10002 },
            { "type": "GOAL", "team": "A", "playerId": "<A2>", "elapsedMs": 10003 },
            { "type": "GOAL", "team": "A", "playerId": "<A2>", "elapsedMs": 10004 },
            { "type": "GOAL", "team": "A", "playerId": "<A2>", "elapsedMs": 10005 },
            { "type": "GOAL", "team": "A", "playerId": "<A2>", "elapsedMs": 10006 }
        ]
    }
}
```

Types proposés (conventions kicker-app : `type`, pas d'`enum`) :

```ts
export type LiveMatchEvent = {
    type: 'GOAL' | 'OWN_GOAL' | 'POSITION_SWAP';
    team: 'A' | 'B';
    playerId: string | null;
    elapsedMs: number;
};

export type LiveMatch = {
    id: string;
    startingAttackerAId: string | null;
    startingAttackerBId: string | null;
    events: LiveMatchEvent[];
};
```

| Événement       | `team`                                          | `playerId`                                        |
| --------------- | ----------------------------------------------- | ------------------------------------------------- |
| `GOAL`          | équipe qui marque                               | buteur, joueur de `team` ; `null` si inconnu      |
| `OWN_GOAL`      | équipe **qui gagne le but** (adverse du fautif) | fautif, obligatoire, joueur de l'**autre** équipe |
| `POSITION_SWAP` | équipe qui échange ses postes                   | toujours `null`                                   |

Un but contre son camp dont on ne connaît pas le fautif se note comme un `GOAL` sans buteur pour l'équipe qui en profite.

## Règles vérifiées par le serveur

Une seule règle violée donne `400`, et rien n'est enregistré. L'écran doit donc empêcher ces cas pendant la partie.

- **Fin** : le dixième but d'une équipe est le **dernier** événement (ni but ni échange après) ; l'autre équipe a de 0 à 9.
- **Score** : `scoreA` et `scoreB` sont exactement ceux des événements. Aucun but n'est retiré : une partie jouée avec la
  règle de bar passe par la saisie classique.
- **2 contre 2** : 4 joueurs différents et les deux attaquants de départ, chacun dans son équipe. Échange permis à tout
  moment avant la fin, même avant le premier but.
- **1 contre 1** : attaquants de départ à `null`, aucun échange.
- **Temps** : `elapsedMs` est un entier, en millisecondes depuis le coup d'envoi, jamais décroissant (égalité permise),
  7 200 000 au plus (2 heures).
- **Taille** : de 1 à 50 événements, buts et échanges confondus.
- **Poste** : jamais envoyé, le serveur le déduit des attaquants de départ et des échanges.
- **Date du match** : celle de la réception par le serveur, même pour un envoi tardif.

## Réponses et conduite à tenir

| Réponse              | Sens                                                 | Côté front                                                                                 |
| -------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `201`                | enregistré ; corps `Match` habituel, sans le déroulé | effacer la partie locale, rafraîchir les données                                           |
| `409`                | `live.id` déjà enregistré, contenu identique ou non  | dire « déjà enregistré », effacer la partie locale, rafraîchir aussi, **ne plus renvoyer** |
| `400`                | règle violée                                         | garder la partie, ne pas renvoyer telle quelle                                             |
| `401`                | non connecté                                         | garder la partie, se reconnecter, renvoyer avec le même `live.id`                          |
| réseau, `5xx`, `429` | on ne sait pas si le match est enregistré            | garder la partie, renvoyer avec le **même** `live.id`                                      |

- Après une coupure, `409` est la réponse **normale** si le premier envoi avait réussi. Ce n'est pas une erreur à montrer
  en rouge. L'API ne dit pas si le contenu diffère : une correction faite entre-temps n'est pas prise en compte.
- Format d'erreur : `{ "message": "...", "errors": { "<champ>": "..." } }`, en anglais, à ne pas afficher tel quel.

## Obligations du front

- Créer `live.id` **au coup d'envoi**, une seule fois par partie, et ne jamais le changer, même après une annulation.
- Demander la connexion **avant** le coup d'envoi.
- Garder la partie sur le téléphone à chaque action, jusqu'au `201` ou au `409` : elle survit à un rechargement, à la
  fermeture de l'onglet et à une déconnexion.
- Prévenir **pendant** la partie à l'approche de 50 événements ou de 2 heures, pas à l'envoi. Au-delà, la partie
  s'enregistre par son score final, avec la saisie classique et sans déroulé.
- Une partie abandonnée avant 10 et une action annulée ne sont jamais envoyées.

## Pièges repérés dans le code actuel (`origin/dev` de kicker-app)

- **Doublon par la saisie classique** : sans `live`, l'API n'a aucune protection contre le double envoi. Après un envoi en
  direct au résultat inconnu, ne pas proposer la saisie classique : le match pourrait compter deux fois.
- **Déconnexion forcée** : dans `src/auth/http.ts`, un `401` suivi d'un rafraîchissement raté appelle `logout()`, qui quitte
  la page. Une partie gardée seulement en mémoire serait perdue.
- **Données à rafraîchir** : `useCreateMatch` n'invalide matchs, statistiques et succès que dans `onSuccess`. Un `409` doit
  le faire aussi.
- **`crypto.randomUUID()`** n'existe qu'en HTTPS ou sur `localhost` : absent si on teste depuis un téléphone sur
  `http://<ip locale>`.
- **Horloge** : `performance.now()` repart de zéro au rechargement et `Date.now()` peut reculer. Dans les deux cas, borner
  chaque temps par le précédent et arrondir à l'entier.
- **Liste des joueurs** : `MatchForm` ne charge que les 50 premiers joueurs.
- **Mode mock** : `src/utils/mockApi.ts` répond déjà à `/kicker/matches` ; voir s'il faut y simuler le `409`.

## Hors périmètre du backend

- Relire le déroulé : aucune route ne le renvoie, donc aucun écran ne peut l'afficher après l'envoi.
- `live` avec un code d'accès (`POST /kicker/matches/public`) : refusé en `400`.
- Suivi à distance, reprise sur un autre appareil, WebSocket, règle de bar, changement de joueur en cours de partie,
  correction d'un match enregistré (seul un admin peut le supprimer).

## À trancher au cadrage du front

- Entrée du parcours : nouvelle page ou choix dans « Créer un match » ; URL et menu.
- Geste pour noter un but, un but contre son camp et un but sans buteur, à une main et sans se tromper.
- Écran qui reste allumé pendant la partie ou non.
- Partie non envoyée retrouvée à l'ouverture : reprise proposée, abandon, une ou plusieurs parties gardées.
- Partie commencée par un compte et envoyée par un autre : l'auteur du match est le compte connecté **à l'envoi**.
- Ce qu'on propose après un `400` inattendu.

## Vocabulaire

Définis dans le glossaire hubscore, à ajouter à celui de kicker-app : **match en direct** (pas « live » ni « match en
cours »), **buteur** (l'auteur d'un but contre son camp n'en est pas un), **but contre son camp**, **poste** (attaquant ou
défenseur, 2 contre 2 seulement), **échange de postes**.

## Mise en production

**Le backend doit partir avant le front.** Au 2026-12-23, il est sur `dev`, pas encore en production. Une API plus ancienne
ne connaît pas `live` : elle risque d'enregistrer le match en ignorant le déroulé, sans erreur.

## Tester en local

1. **API** : dans un checkout de `hubscore` à jour avec `dev`, `make dev` (port 8080). Si l'image date d'avant la PR #69,
   `make rebuild`, qui **efface la base locale** de ce checkout.
2. **Identity server** démarré (port 8081), puis `make dev` dans kicker-app (port 5173). Comptes de seed :
   `user@gmail.com` / `user` et `admin@gmail.com` / `admin`.
3. **À rejouer** : 2 contre 2 complet ; 1 contre 1 ; coupure réseau puis renvoi ; double appui sur « Confirmer » ;
   rechargement en cours de partie ; session expirée au moment de l'envoi.
4. **Voir le déroulé** : seulement en SQL, tables `kicker_live_matches` et `kicker_live_match_events`.
