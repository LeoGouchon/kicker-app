# Succès : ce que fournit le backend

Entrée du cadrage de la feature « Succès » côté kicker-app. Ce fichier résume ce que hubscore a livré sur sa branche
`feat/achievement` et ce que le front peut appeler. Il ne remplace pas le brief : le besoin du front reste à cadrer
avec `/gouchon:feature`.

**Sources qui font foi** (worktree hubscore `C:/Users/leogo/orca/workspaces/hubscore/feat-achievement`) :

- `specs/achievement/1-brief.md` : besoin, règles métier, cas limites ;
- `specs/achievement/4-verification.md` : preuves et checklist restante ;
- `docs/architecture/achievements.md` : mécanique ; `docs/architecture/api.md` : endpoint ;
- `docs/decisions/0008-succes.md` (ADR) et `docs/glossary.md` (termes **Succès**, **Niveau de succès**, **Podium de
  saison**, **Top 2 de saison**, **top 3 de saison**, **Sommet d'ELO**).

## État du backend (2026-12-11, après la vérification de la révision)

- Branche hubscore `feat/achievement` : révision top 2 / top 3 implémentée et vérifiée, les quatre phases validées,
  **prête pour la PR**. 181 tests verts, Docker compris, et vérification en conditions réelles. **21 commits locaux
  pas encore poussés, pas de PR, rien en production.**
- Restent : vérification des droits `USER`, CI de la PR, deux contrôles de production.
- **Révision du 2026-12-13** : chaque niveau gagne `unlockedRatio`, la part des joueurs qui l'ont obtenu (brief
  hubscore, décisions Q1 à Q6 de cette révision). Champ ajouté, sans rupture.
- Conséquence : en local, le front doit tourner contre l'API lancée **depuis le worktree hubscore
  `feat-achievement`** ; le front ne part pas en production avant le backend (l'endpoint n'existe pas encore en prod).

## Ce qui a été fait côté backend

- **Mécanique générique des succès** : un succès est une règle du code avec des seuils fixes, découpée en niveaux de
  succès. La base garde, par joueur et par succès, les niveaux obtenus avec leur date et la valeur actuelle. La
  lecture ne recalcule rien. Ajouter un succès = ajouter une règle, sans migration ni changement de contrat.
- **7 premiers succès** (seuils provisoires, réajustables par un simple déploiement) :

| Code                | Libellé (brief)        | Valeur mesurée                              | Seuils                                        |
| ------------------- | ---------------------- | ------------------------------------------- | --------------------------------------------- |
| `MATCHES_PLAYED`    | Matchs joués           | matchs joués                                | 10, 50, 100, 250, 500, 1000, 1500, 2000, 5000 |
| `WINS`              | Victoires              | matchs gagnés                               | 10, 25, 50, 100, 250, 500, 1000               |
| `DISTINCT_PARTNERS` | Partenaires différents | partenaires distincts en 2 contre 2         | 3, 5, 10, 15, 20, 30                          |
| `ELO_PEAK`          | Sommet d'ELO           | plus haut ELO global, à partir du 10e match | 1550, 1600, puis de 100 en 100 jusqu'à 2500   |
| `SEASON_CHAMPION`   | Champion de saison     | saisons terminées à la 1re place            | 1, 2, 3, 5, 8                                 |
| `SEASON_TOP_TWO`    | Top 2 de saison        | saisons terminées à la 2e place ou mieux    | 1, 3, 5, 8, 12                                |
| `SEASON_TOP_THREE`  | Top 3 de saison        | saisons terminées à la 3e place ou mieux    | 1, 3, 5, 10, 15                               |

Révision du 2026-12-11 : `SEASON_TOP_TWO` et `SEASON_TOP_THREE` remplacent `SEASON_RUNNER_UP` (vice-champion) et
`SEASON_THIRD` (troisième de saison). **Implémentée et vérifiée** : l'API ne renvoie plus les anciens codes, et le
rattrapage au démarrage a retiré leurs lignes de la base locale. Le front ne doit pas les utiliser.

- **Attribution automatique**, jamais manuelle (aucun endpoint d'écriture) :
    - après chaque match enregistré (connecté ou par code d'accès) : les joueurs du match ;
    - après une suppression de match ou un recalcul de l'ELO (admin) : tous les joueurs ;
    - toutes les heures : le podium de la dernière saison terminée ;
    - à chaque démarrage de l'API : rattrapage de tout l'historique (les anciens joueurs ont leurs succès datés du
      moment où ils les ont obtenus).
- **Contrats existants inchangés** : création, suppression, recalcul gardent corps et statuts. Seul changement
  visible : un paramètre mal typé (UUID mal formé, sur tout endpoint) renvoie `400` au format commun
  `{ "message": "Invalid value for parameter '<nom>'", "errors": {} }`.

## Ce que le front peut appeler

Un seul endpoint, **public** (aucun jeton requis), sans pagination :

```http
GET /api/v1/kicker/players/{playerId}/achievements
```

Avec le client existant (`src/utils/api.ts`, base `VITE_API_URL` = `.../api/v1`) :

```ts
api.get(`/kicker/players/${playerId}/achievements`);
```

**Réponse `200`** : tableau de **tout le catalogue** (les 7 succès aujourd'hui), dans l'ordre d'affichage voulu, même
pour un joueur sans match.

```json
[
    {
        "code": "WINS",
        "level": 2,
        "currentValue": 37,
        "levels": [
            { "level": 1, "threshold": 10, "unlockedAt": "2025-03-04T12:31:00Z", "unlockedRatio": 0.6071428571428571 },
            {
                "level": 2,
                "threshold": 25,
                "unlockedAt": "2025-06-18T17:02:00.495Z",
                "unlockedRatio": 0.42857142857142855
            },
            { "level": 3, "threshold": 50, "unlockedAt": null, "unlockedRatio": 0.35714285714285715 }
        ]
    }
]
```

| Champ                    | Type             | Sens                                                                                                                                                         |
| ------------------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `code`                   | `string`         | constante stable ; **d'autres codes arriveront** : un code inconnu est ignoré par le front                                                                   |
| `level`                  | `number`         | plus haut niveau de succès obtenu, `0` si aucun                                                                                                              |
| `currentValue`           | `number \| null` | valeur actuelle (37 victoires, 4 titres…) ; `null` seulement pour `ELO_PEAK` avant le 10e match                                                              |
| `levels`                 | tableau          | tous les niveaux du succès, dans l'ordre (`level` de 1 à n)                                                                                                  |
| `levels[].threshold`     | `number`         | seuil du niveau ; valeur ≥ seuil = niveau obtenu                                                                                                             |
| `levels[].unlockedAt`    | `string \| null` | instant ISO 8601 en UTC (avec ou sans millisecondes), `null` si non obtenu                                                                                   |
| `levels[].unlockedRatio` | `number`         | part des joueurs ayant au moins un match qui ont obtenu ce niveau, de 0 à 1, non arrondie, jamais `null` ; tout l'historique, toutes teams ; `0` si personne |

Types proposés (conventions kicker-app : `type`, pas d'`enum`) :

```ts
export type AchievementLevel = { level: number; threshold: number; unlockedAt: string | null; unlockedRatio: number };

export type PlayerAchievement = {
    code: string;
    level: number;
    currentValue: number | null;
    levels: AchievementLevel[];
};
```

**Erreurs** (format `ApiErrorResponseDTO`) :

- joueur inconnu → `404` `{ "message": "Player not found", "errors": {} }` ;
- identifiant mal formé → `400` `{ "message": "Invalid value for parameter 'playerId'", "errors": {} }` ;
- aucun `401` / `403` possible sur cette lecture.

## Règles utiles à l'affichage

- **Prochain seuil** : le premier niveau dont `unlockedAt` est `null`. S'il n'y en a pas, le niveau maximal est
  atteint : tous les niveaux sont datés et `currentValue` continue de croître.
- **Ne pas coder les seuils en dur** : ils viennent de la réponse et peuvent changer à un déploiement.
- **Dates** : chaque niveau a sa propre date ; plusieurs niveaux peuvent partager la même (rattrapage, gros gain
  d'ELO). Afficher dans le fuseau `Europe/Paris`.
- **Podium de saison** : daté de la frontière de saison, aujourd'hui 0 h UTC le 1er jour du trimestre suivant (1 h ou
  2 h à Paris, dette de fuseau connue du backend). Il apparaît au plus une heure après cette frontière, même si
  personne n'a joué. Des ex æquo partagent la place (deux champions possibles, pas de vice-champion alors).
- **Top 2 et top 3 de saison** : une même saison fait avancer plusieurs succès. Un champion avance le champion, le
  top 2 et le top 3 ; un vice-champion le top 2 et le top 3 ; un troisième le top 3 seul. « Vice-champion » et
  « troisième de saison » restent des places du classement, plus des noms de succès (glossaire hubscore).
- **Sommet d'ELO** : ELO global seulement, compté à partir du 10e match. Un ELO atteint avant le 10e match ne compte
  pas, **même si la courbe d'ELO de la fiche le montre** : le brief backend demande de l'expliquer côté front.
  La valeur est le sommet, pas l'ELO actuel ; elle ne baisse jamais.
- **Partenaires différents** : même définition que la liste des partenaires de la fiche joueur (un 1 contre 1 n'en
  ajoute aucun).
- **Un succès ne se perd pas en jouant.** Il ne peut disparaître qu'après une correction par un admin (suppression de
  match, recalcul) ou un changement du catalogue.
- **Vocabulaire** (glossaire hubscore) : « succès » et « niveau de succès » ; « niveau » seul est réservé à un futur
  niveau de compte. Libellés et icônes sont à la charge du front.

## Quand rafraîchir

- Après un `201` de `POST /kicker/matches` ou `POST /kicker/matches/public`, les succès des joueurs du match sont
  **déjà à jour** quand la réponse arrive : invalider la requête des succès de ces joueurs suffit. Si l'évaluation a
  échoué côté serveur, la réponse reste `201` et l'écart se répare au prochain déclencheur (rien à gérer côté front).
- Après `DELETE /kicker/matches/{id}` ou `POST /kicker/matches/recalculate-elo` (admin) : **tous** les joueurs
  peuvent changer, invalider toutes les requêtes de succès.
- Aujourd'hui ces mutations n'invalident que `['matches']` ou `['global-stats']` (`src/hooks/useApiEndPoint/`) :
  à compléter avec la clé des succès (par exemple `['player-achievements', playerId]`).

## Ce que le backend ne fournit pas

- Pas de notification « succès obtenu » dans la réponse de création d'un match : le contrat `POST` est inchangé. Un
  toast éventuel devrait comparer avant / après côté front (à trancher au cadrage).
- Pas de lecture transverse : qui a obtenu un succès, rareté, total ou classement des succès.
- Pas de libellés, d'icônes ni de description : uniquement des codes.
- Pas d'attribution ni de retrait manuel, pas de masquage de ses succès.

## Tester en local

1. Backend : dans `C:/Users/leogo/orca/workspaces/hubscore/feat-achievement`, `make dev` (API sur
   `http://localhost:8080`, déjà la valeur de `VITE_API_URL` dans `.env`). `make dev` ne reconstruit pas l'image :
   après une mise à jour de la branche, `make rebuild` (base neuve) ou `make build` puis `make dev` (base gardée).
   L'API qui tourne depuis le 2026-12-11 est déjà sur le code de la révision.
2. Front : `make dev` ici (Vite sur 5173). L'identity server local (`http://localhost:8081`) n'est utile que pour les
   écrans connectés : la lecture des succès est publique.
3. Joueurs du seed utiles :
    - **Colin Dalaska** : aucun match → tout le catalogue au niveau 0, sans date, `ELO_PEAK` à `null` (état vide) ;
    - **Niki Lauda** : 9 matchs dans le seed → `ELO_PEAK` à `null` ; un 10e match par code d'accès
      (`POST /kicker/matches/public`, code `PUBLIC` du seed) fait passer `MATCHES_PLAYED` au niveau 1, daté du match,
      et donne une valeur à `ELO_PEAK`. **Dans la base locale actuelle, il a déjà 10 matchs** : la vérification a
      gardé son match contre Colin Dalaska (10 – 5). `make rebuild` le ramène à 9 ;
    - **Podiums** : le seed date ses matchs par rapport au jour de `make rebuild` (`CURRENT_DATE`). Les podiums
      changent donc selon le jour où la base a été construite : compare-les au classement affiché
      (`GET /kicker/stats/season/{year}/{quarter}`) plutôt qu'à des noms fixes. Base actuelle (construite le
      2026-12-11) : T2 2026 Hamilton / Zidane / Rabiot (`2026-07-01T00:00:00Z`) ; T3 2026 Zidane / Hamilton /
      Sarkozy (`2026-10-01T00:00:00Z`) ; rien pour le T1 2026 (aucun classé) ni pour le T4 en cours. Valeurs :
      champion → Hamilton 1, Zidane 1 ; top 2 → Hamilton 2, Zidane 2 ; top 3 → Hamilton 2, Zidane 2, Rabiot 1,
      Sarkozy 1. Tous au niveau 1 (seuils relevés : il faut 3 saisons pour le niveau 2 du top 2 et du top 3).
