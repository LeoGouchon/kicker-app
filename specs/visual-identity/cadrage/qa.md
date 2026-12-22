# Persona QA : nouvelle identité visuelle

## Ce que je retiens

### Périmètre à prouver (Q1, Q18)

- **Retouchés** : habillage (menu latéral, en-tête), accueil, classement (podium, rang), fiche joueur
  (bloc ELO, succès en jauges segmentées), nouveau match (score), plus les trois pages plein écran (connexion,
  déconnexion, invitation), dont le fond devient local (Q17).
- **Qui héritent seulement du thème** : historique, duo, mathématiques, nouveau match public, codes matchs, créer
  joueur, 404. Ils sont vérifiés quand même (Q13).
- Style seul : aucune information n'est ajoutée, retirée ou déplacée (Q5).
- **Direction (Q26, Q41)** : néobrutalisme modernisé. Rayons faibles. Unbounded reste la police display (Q33). Pas de
  grille, et les espacements actuels sont conservés (Q30).
- **Tailles fixes** (Q39) : rayon, trait, ombre et texte en px fixes. Le texte est à 13 px partout (Q23). Q34 à Q36, Q38
  et Q39 sont caduques.
- **Palette « forêt et lime »** (Q41) : des neutres teintés de vert forêt remplacent le noir et le blanc (fond
  sombre forêt et texte vert très pâle en sombre ; fond vert très pâle et encre forêt en clair). L'action est en
  aplat d'encre plein. Le lime ne marque que le positif : victoire ▲, gain d'ELO, saison en cours des courbes. En
  clair, il n'apparaît qu'en fond avec un texte d'encre, et un vert foncé dédié sert pour le texte positif.
- **Sens des couleurs** (Q29 révisée, Q42, Q43) : plus d'or, d'argent, de bronze ni de couleurs de rareté.
  - Podium tout en encre, place toujours écrite : 1re en aplat inversé, 2e en contour plein, 3e en contour pointillé,
    ex æquo au même rendu.
  - Défaite et perte en terracotta ▼, jamais pour l'action. Bas de classement en contour terracotta, haut en contour
    lime, toujours avec l'étiquette écrite.
  - **Rareté des succès** (Q44 à Q54) : le rendu est relatif au succès (Q48 b, Q52 a). C'est une règle métier
    nouvelle, acceptée en écart à Q5. Le glossaire reformule la rareté en « rendu de rareté » (Q46).
    - **Sommet** : le dernier niveau de chaque succès, en ambre (`#f2a93b` en sombre, `#8f5400` en clair), symbole `✦`.
    - **Avant-dernier niveau** : ambre atténué (`#99742e`, `#aa7e3d`), symbole `❖`. La défaite reste terracotta (Q54).
    - **Niveaux du dessous** : rampe d'encre calculée selon le total. Les niveaux 1 à N − 2 se répartissent
      régulièrement entre le gris-vert et l'encre pleine, chacun avec sa propre teinte. Les N − 2 premiers niveaux
      sont répartis en deux groupes de symboles, dans un rapport 2:1 : groupe bas `◈` et groupe haut `◆`. Par exemple,
      pour 5 niveaux : 1-2, 3, 4, 5 ; pour 7 niveaux : 1-3, 4-5, 6, 7 ; pour 9 niveaux : 1-5, 6-7, 8, 9 ; pour
      11 niveaux : 1-6, 7-9, 10, 11 (Q53 a).
    - **Niveau 0** : éteint, symbole `◇`, « Non obtenu ».
    - **Crans** : leur nombre est égal au rang du niveau (11 crans d'environ 9 px dans une jauge de 120 px à 375 px).
    - **Unicité** : le rendu complet est unique par niveau (Q51 a), et chaque niveau a sa propre teinte, quel que soit
      le total. Pour un succès long, les teintes voisines se distinguent à peine à l'œil (rapport de luminance de 1,15
      à 1,24 pour 11 niveaux) : ce sont les crans qui rendent la progression visible.
    - Le texte « Niveau n / total » reste écrit et lu. Les symboles sont décoratifs.
    - Symboles et ▲ ▼ servis par un seul sous-ensemble de police auto-hébergé, tiré de Noto Sans Symbols 2 (Q50 a,
      Q55 a), avec le sélecteur texte U+FE0E. Ils sont affichés dans un composant « symbole » à largeur fixe, pour
      que les colonnes en chasse fixe restent alignées.
  - Gain et perte d'ELO : ▲ et ▼ pleins (Q47).
- Chiffres-clés des écrans visés sur `Statistic` d'antd (Q27).

### États de l'interface (angle preuve)

- Aucun nouvel état fonctionnel. Les états chargement (Skeleton), vide (Empty) et erreur (notifications, `Result`)
  doivent rester lisibles avec la nouvelle palette, dans les deux thèmes.
- Polices auto-hébergées (Q10) : la police de repli peut apparaître brièvement au premier chargement, c'est toléré.
- **Thème au premier chargement** (Q2) : un nouveau visiteur arrive en sombre, et un choix déjà mémorisé est respecté.
  Une valeur mémorisée inconnue ou corrompue retombe sur le sombre.

### Cas limites à couvrir

- Mobile (< 768 px, vérifié à 360 et 375 px) avec la police mono à 13 px (Q23) et la police display sur les chiffres-clés
  (Q20) : ELO à 4 chiffres, scores, rang, noms longs. Les largeurs des colonnes sont adaptées au téléphone ; un
  défilement horizontal reste permis quand le tableau est encore trop large (Q16). Aucun contenu n'est coupé.
- Chiffres tabulaires : colonnes de classement et statistiques alignées.
- Graphiques ELO : courbes, axes, légendes et infobulles sur les couleurs du thème, dans les deux thèmes (Q15).
- Tags victoire/défaite : lime ▲ et terracotta ▼ (Q9, Q15, Q43). Le sens se lit aussi sans la couleur (flèche,
  texte), et ni le lime ni le terracotta ne servent à une action.
- Podium : 1re, 2e et 3e se distinguent sans la couleur (aplat, contour plein, contour pointillé, place écrite),
  ex æquo compris.
- **Rareté relative** : succès à 5, 6, 7, 9 et 11 niveaux (catalogue actuel), plus les bords : succès à 1 niveau (le
  sommet est aussi le premier, il n'y a pas d'avant-dernier), à 2 niveaux (l'avant-dernier est le niveau 1), liste de
  niveaux vide, niveau reçu supérieur au total (donnée incohérente : rendu du sommet, sans planter), niveau 0. Un
  nouveau succès ajouté par le backend avec un autre total doit marcher sans changement du front.
- **Glyphes Unicode** (`◇ ◈ ◆ ❖ ✦ ▲ ▼`) : servis par le sous-ensemble Noto Sans Symbols 2, ils doivent avoir le
  même rendu sur Windows, Android et iOS. Pas de carré vide ni d'emoji. Le composant « symbole » a la même largeur
  pour chaque glyphe. Dans une colonne de chiffres (delta d'ELO avec ▲ ▼, historique, classement), les chiffres qui
  suivent le symbole restent alignés d'une ligne à l'autre, que la ligne ait un ▲, un ▼ ou aucun symbole (« = 0 »,
  « – »). La ligne de base du symbole reste alignée sur celle du texte en JetBrains Mono. `◆` et `✦` restent
  distinguables à 13 px sans la couleur. Le glyphe est décoratif pour un lecteur d'écran.
- Le menu latéral et le tiroir mobile restent sombres dans les deux thèmes (Q24).
- Clavier (Q25) : chaque carte de l'accueil est atteignable avec Tab, s'active avec Entrée ou Espace, et a un focus
  visible sur tous les fonds.
- Bascule clair/sombre sans rechargement, puis rechargement de la page.
- Modales et tiroirs : les variables du thème y sont bien définies (Q7).

### Tests

- **Unitaires (logique pure, obligatoires)** :
  - configuration du thème : mêmes clés dans les deux modes, algorithme, polices ;
  - **contraste WCAG** (Q14, Q22), via une fonction pure de ratio, testée elle aussi. Couples de « forêt et lime »,
    dans les deux thèmes :
    - ≥ 4,5:1 (texte) : texte principal et secondaire sur la page et sur le conteneur ; texte sur l'aplat d'action ;
      texte d'encre sur le lime (en clair) ; texte positif (lime en sombre, vert foncé en clair) et terracotta sur le
      conteneur ; texte de l'aplat inversé de la 1re place ; item actif et texte du menu latéral ; « Non obtenu » ;
    - ≥ 3:1 (non textuel) : contours des 2e et 3e places, contours haut (lime) et bas (terracotta) de classement,
      contour de focus, bordure des champs et des boutons, courbes des graphiques, chaque niveau 1 à 6 de la rampe de
      rareté sur le conteneur ;
    - rareté : chaque teinte calculée de la rampe d'encre (pour chaque total de la table de cas), l'ambre atténué de
      l'avant-dernier niveau et l'ambre du sommet, ≥ 3:1 sur le conteneur dans les deux thèmes. Le niveau 0 est exclu du seuil, car il est volontairement
      éteint, mais le test vérifie qu'il est le moins contrasté. Aucune de ces teintes ne sert de couleur de texte
      sous 4,5:1 ;
  - **rendu de rareté relatif** (Q44, Q45, Q48, Q51 à Q54), sur la fonction pure qui donne le rendu d'un niveau
    (niveau, total). C'est une table de cas pour un total de 1, 2, 3, 5, 6, 7, 9 et 11 niveaux, qui vérifie pour chaque
    total :
    - le dernier niveau, et lui seul, a le rendu du sommet : ambre, `✦`, tous les crans ;
    - l'avant-dernier niveau, et lui seul, a l'ambre atténué et `❖` (il n'existe pas pour un total de 1) ;
    - les N − 2 premiers niveaux : `◈` pour le groupe bas, `◆` pour le groupe haut, dans un rapport 2:1. Les
      découpages de Q53 sont pris tels quels pour 5, 7, 9 et 11 niveaux ;
    - les découpages pour 1, 2, 3 et 6 niveaux suivent la règle « 2:1, arrondi au plus proche », qui redonne les quatre
      découpages de Q53. Elle donne : pour 6 niveaux, 1-3, 4, 5, 6 ; pour 3 niveaux, 1, 2, 3 sans groupe haut ; pour
      2 niveaux, l'avant-dernier puis le sommet ; pour 1 niveau, le sommet seul. Ces découpages sont à valider par UX
      dans le brief ;
    - les groupes sont contigus, sans trou ni chevauchement ;
    - le nombre de crans est égal au niveau ;
    - **teinte unique** : dans un même succès, les niveaux 1 à N ont chacun une teinte différente. Les niveaux 1 à
      N − 2 sont pris sur la rampe d'encre ; l'avant-dernier et le sommet sont en ambre, et aucun n'est en terracotta ;
    - **rampe monotone** : de 1 à N − 2, le contraste sur le conteneur augmente strictement d'un niveau au suivant,
      dans les deux thèmes. Le niveau 1 est au gris-vert (≥ 3:1), et le niveau N − 2 est à l'encre pleine ;
    - chaque teinte de 1 à N est ≥ 3:1 sur le conteneur, dans les deux thèmes ;
    - **unicité du rendu** : elle découle des deux points précédents (teinte et crans uniques). Le test l'affirme quand
      même en une assertion, pour que la règle survive à un changement de la rampe ;
    - le niveau 0 a `◇`, aucun cran, pas de teinte de rampe et le texte « Non obtenu » ;
    - un niveau supérieur au total et une liste vide ne plantent pas.
    Les tests existants de `getRarityColor` (niveau 1 gris, niveaux 7 et 9 or) sont réécrits ;
  - couleurs des graphiques (`chart.ts`, Q15, Q31, Q41) : la saison en cours en lime, la précédente en encre.
    Les suivantes combinent des intensités atténuées du lime et de l'encre et des types de trait (plein, tireté, pointillé). Pour N = 8 saisons, chaque couple
    couleur/intensité/trait est unique, et chaque courbe garde ≥ 3:1 sur le fond, intensités réduites comprises,
    dans les deux thèmes. Au-delà de N, la suite reboucle sans planter ;
- **Composant (règle du brief)** :
  - cartes de l'accueil activables au clavier (Entrée, Espace) et focusables ;
  - composant « symbole » : il rend le glyphe demandé suivi de U+FE0E, il est masqué au lecteur d'écran
    (`aria-hidden`), et sa largeur fixe vient du style. jsdom ne mesure pas les largeurs : l'alignement réel se
    prouve dans le navigateur.
- **Visuel** (vérification en conditions réelles) : tout le reste. Il n'y a aucun snapshot dans la suite.

### Critères d'acceptation et preuves

| Critère                                                                                  | Preuve                                                         |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `npm run lint`, `npm run build`, `npm test` passent                                       | Commandes du profil                                            |
| Contrastes AA (≥ 4,5:1) sur toutes les paires listées, dans les deux thèmes              | Test unitaire de contraste                                     |
| Thème sombre par défaut pour un nouveau visiteur, choix mémorisé respecté                | Test unitaire + vérification en navigation privée              |
| Graphiques et tags sur les couleurs du thème                                             | Test unitaire `chart.ts` + revue (plus de `'green'`/`'red'` ni `hsla` en dur) |
| Plus de couleur de médaille ni de rareté propre (`--kicker-tag-gold/silver/bronze-*`, `--ant-green/blue/purple/magenta/red/gold` dans les succès) | Revue du diff + recherche dans `src/` |
| Podium : 1re, 2e et 3e distinguables sans la couleur, ex æquo au même rendu              | Vérification en conditions réelles sur le classement (clair, sombre, 375 px), et capture en niveaux de gris |
| Rareté relative : sommet au dernier niveau de chaque succès, avant-dernier marqué, rampe et crans qui ne baissent jamais, paliers de symboles, niveau 0 éteint | Table de cas unitaire (totaux 1, 2, 5, 6, 7, 9, 11) + test de composant (crans et symbole rendus, symbole masqué au lecteur d'écran, « Niveau n / total » lu) + vérification sur une fiche joueur avec un succès au dernier niveau, un à l'avant-dernier et un à 0, capture en niveaux de gris |
| Glyphes Unicode (`◇ ◈ ◆ ❖ ✦ ▲ ▼`) servis par le sous-ensemble Noto Sans Symbols 2, rendus sur Windows, Android et iOS, jamais en emoji ; chiffres alignés dans les colonnes avec ou sans symbole | Revue (fichier de sous-ensemble versionné avec sa licence, déclaré dans le thème) + Windows : vérification en conditions réelles dans Chrome, police réellement utilisée relevée dans les outils de développement, et alignement mesuré (`getBoundingClientRect` du premier chiffre identique sur des lignes ▲, ▼ et « = 0 » d'une même colonne, à ± 0,5 px). Android et iOS : checklist de l'utilisateur sur ses appareils |
| Victoire, défaite, gain et perte lisibles sans la couleur (▲ / ▼, texte)                 | Vérification en conditions réelles + capture en niveaux de gris |
| Cartes de l'accueil utilisables au clavier, focus visible                                | Test de composant + vérification au clavier dans le navigateur |
| Checklist « plus d'antd par défaut » vide sur chaque écran : pas de bleu `#1677ff`, pas de police système, pas d'ombres floues antd, pas de rayons antd d'origine, titres et chiffres-clés (`Statistic`) en Unbounded, surfaces en neutres teintés, lime et terracotta seulement sur les petits éléments de sens | Vérification en conditions réelles, écran par écran |
| Graphique par saison lisible avec 1, 2, 3 et 8 saisons sélectionnées | Test unitaire `chart.ts` + vérification sur une fiche joueur qui a assez de saisons |
| Les 14 routes lisibles en clair, en sombre et à 375 px, sans contenu coupé               | Vérification en conditions réelles (admin : checklist utilisateur si la session n'est pas admin) |
| États chargement, vide et erreur cohérents                                               | Vérification en conditions réelles, quand on peut les provoquer |
| Rendu validé par l'utilisateur                                                           | Captures PC et mobile au minimum, plus une session locale ouverte pour sa vérification manuelle (Q6, Q12) |

**Moyens** : il faut pouvoir fixer la largeur de la fenêtre (375 px pour le mobile, 1440 px pour le PC). Si le
navigateur pilotable ne le permet pas, la vérification mobile passe dans la checklist de l'utilisateur (mode
responsive des outils de développement). Il faut aussi un joueur dont les succès couvrent le niveau 0, un niveau intermédiaire, l'avant-dernier et le dernier (sinon le test unitaire seul le prouve). Android et iOS demandent les appareils de l'utilisateur. Il faut enfin un joueur avec au moins 3 saisons éligibles, idéalement 8 ; sinon, le cas à
8 saisons n'est prouvé que par le test unitaire. Lancer `make dev` en arrière-plan sur le port 5173. Si ce port est pris, l'utilisateur arrête l'autre serveur.
Il faut un navigateur pilotable pour les captures, sinon c'est l'utilisateur qui fait le parcours. Les pages
connectées passent par la session de l'utilisateur ; les pages admin demandent un compte admin.

## Faits trouvés

- 14 routes (`src/routes/index.tsx`, `src/routes/constant.ts`).
- La suite passe avec la maquette : 18 fichiers, 235 tests réussis, 2 ignorés (dette connue) (`npx vitest run`).
- Aucun `toMatchSnapshot`. Le seul sélecteur de classe antd est `.ant-typography` avec une classe de couleur
  (`src/components/delta-indicator/DeltaIndicator.test.tsx:29`).
- `src/utils/theme.test.ts` ne couvre pas les contrastes ; ses tests ne figent aucune valeur de couleur, donc ils
  survivront au changement de palette.
- Graphique par saison : une courbe (avec ses bandes et repères) par saison éligible sélectionnée, sans limite de
  nombre ; la couleur est indexée par saison (`src/modules/player/components/Elo/SeasonedElo.tsx:226-318`).
- Thème initial lu sans validation (`localStorage.theme ?? THEME_MODES.LIGHT`), d'où le défaut clair
  (`src/context/ThemeProvider.tsx:31`, diff de la maquette).
- Courbes ELO calculées par teinte `hsla` (`src/utils/chart.ts:3-21`,
  `src/modules/player/components/Elo/SeasonedElo.tsx:265`) ; `chart.ts` n'a pas de test.
- Tags `'green'`/`'red'` : `src/components/HistoryColumns.tsx:131,134`,
  `src/modules/mainStats/components/seasonStats/SeasonStats.tsx:149,252`,
  `src/modules/kickerMatchCodes/KickerMatchCodes.tsx:110`, `src/modules/statHelper/StatHelper.tsx:167,228`.
- Couleurs en dur : `src/modules/statHelper/StatHelper.style.tsx:42,44` (`docs/tech-debt.md:50`).
- Tableau de saison sans `scroll`, colonnes fixes de 30 à 60 px
  (`src/modules/mainStats/components/seasonStats/SeasonStats.tsx:63,68,98,175`).
- Les cartes de l'accueil n'ont qu'un `onClick` (pas de `tabIndex` ni de gestion du clavier)
  (`src/modules/dashboard/Dashboard.tsx:34,51`).
- Pages au fond Unsplash, via `FullscreenPage` : `AuthCallbackPage`, `LogoutCallbackPage`, `Invite`
  (`src/components/fullscreenPage/FullscreenPage.style.tsx`).
- Rareté actuelle : 7 couleurs pour les niveaux 1 à 7 (tertiaire, vert, bleu, violet, magenta, rouge, or), et la
  dernière est gardée au-delà (`src/modules/player/components/achievement-section/AchievementSection.utils.tsx:109-121`).
  Elle colore la bordure, le fond mélangé à 8 %, l'icône de fond et le badge, mais jamais du texte
  (`.../achievement-card/AchievementCard.style.tsx:21-25,68`, `.../achievement-detail/AchievementDetail.style.tsx:31-35`).
- Le texte du niveau est « Niveau n / total » ou « Non obtenu »
  (`src/modules/player/components/achievement-section/AchievementSection.utils.tsx:208`).
- Nombre de niveaux par succès côté backend : `ELO_PEAK` 11, `MATCHES_PLAYED` 9, `WINS` 7, `DISTINCT_PARTNERS` 6,
  `SEASON_CHAMPION`, `SEASON_TOP_TWO` et `SEASON_TOP_THREE` 5 (dépôt voisin `hubscore`,
  `service/achievement/*AchievementRule.java`). Le nombre n'est pas borné par le contrat
  (`src/types/PlayerAchievement.type.ts`).
- Le glossaire définit la rareté comme la couleur des cartes, qui dépend du numéro du niveau (`docs/glossary.md:155`) ; il est reformulé selon Q46.
- Les fichiers Fontsource installés ne contiennent ni ▲ ▼ ni les formes géométriques (relevé de Tech et d'UX, Q47, Q49), d'où le sous-ensemble de police (Q50).
- Hypothèse de Q51 (« la couleur change déjà à chaque niveau ») : elle est devenue vraie, puisque la rampe d'UX est
  calculée selon le total. Pour 11 niveaux, deux teintes voisines n'ont qu'un rapport de luminance de 1,15 à 1,24 :
  elles sont techniquement uniques, mais se distinguent à peine à l'œil. Les crans (égaux au rang) restent l'indice
  visible.
- Contrastes de l'ambre (calcul WCAG, sur le conteneur `#13251a` en sombre et `#f9fbf5` en clair) : `#f2a93b` ≈ 8,1:1,
  `#99742e` ≈ 3,8:1, `#8f5400` ≈ 5,8:1 et `#aa7e3d` ≈ 3,5:1. Tous passent les 3:1 non textuels. L'ambre atténué est
  sous 4,5:1 : il ne doit pas servir de couleur de texte.
- Le backend valide des seuils strictement croissants et non vides par succès (`hubscore`, `service/achievement/AchievementCatalog.java:41-46`) : un total de 0 ne devrait pas arriver, mais le contrat front ne l'interdit pas.
- Variables de médailles `--kicker-tag-gold/silver/bronze-*` et haut/bas `--kicker-tag-top/bottom-*`
  (`src/utils/theme.ts`, maquette), utilisées par le tableau des duos
  (`src/modules/duo/components/enhancedTable/EnhancedTable.style.tsx`, `EnhancedTable.utils.tsx`).
- `renderWithProviders` passe par le `ThemeProvider` de l'app (`docs/conventions/testing.md`).

## Questions ouvertes

- aucune
