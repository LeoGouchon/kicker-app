# Persona Tech : nouvelle identité visuelle

## Ce que je retiens

### Périmètre (tour 1)

- Habillage global (thème, shell, menu latéral sombre dans les deux thèmes, tiroir mobile aligné), accueil et écrans
  phares : classement, fiche joueur, nouveau match (Q1, Q18, Q24). Les autres pages sont vérifiées et leurs défauts
  flagrants corrigés.
- Style seul, aucun changement de comportement ni de données (Q5).
- Deux thèmes ; le sombre devient le défaut des nouveaux visiteurs, le choix mémorisé est respecté (Q2).
- **Direction (Q26, Q28)** : néobrutalisme en noir et blanc avec des touches de couleur (70 % noir/blanc, 20 %
  couleur secondaire, 10 % couleur d'action, deux couleurs vives qui contrastent), rayon faible, et des lignes
  extérieures des cartes et tableaux qui se prolongent autour, pour un effet « grille ». La direction « hardware rétro »
  et les palettes précédentes sont abandonnées. UX propose palettes et maquettes ; le mécanisme technique (palette
  unique dans le module de thème, tokens, styles sémantiques) ne change pas.
- **Pas d'effet grille** (Q30) : on garde les espacements actuels entre composants ; pas de composant grille ni de CSS
  maison pour prolonger les lignes.
- **Couleurs de sens** (succès, erreur, avertissement) : une couche à part, hors du 70/20/10 (Q29). Révisé au tour 7 :
  médailles et rareté n'en font plus partie.
- Unbounded est conservée pour les titres (Q33).
- **Courbes** (Q31) : séries tirées de l'action et de la secondaire avec des intensités différentes, puis des types de
  trait (pointillé…) au-delà de deux saisons ; calcul pur et testé.
- **Tailles fixes** (Q39) : plus de tailles proportionnelles à l'écran (Q34, Q35, Q36, Q38 caduques). Tailles en px
  via les tokens antd ; 13 px de texte partout (Q23).
- **Direction** (Q37, Q40) : néobrutalisme modernisé, style néobanque (esprit Revolut / Trade Republic), couleur rare.
  Le néon `#24F589` est mis en doute. Piste : neutres teintés (une couleur très foncée au lieu du noir en clair, une
  teinte de cette couleur au lieu du blanc en sombre). Palette et maquettes chez UX ; sans effet sur le mécanisme
  technique : palette unique dans le module de thème, déclinée en tokens.
- **Palette** (Q41) : forêt et lime. Des neutres teintés vert forêt remplacent le noir et le blanc dans les deux
  thèmes. Le lime marque uniquement le positif (victoire ▲, gain d'ELO, saison en cours) ; les actions sont en aplat
  d'encre. Trait 1 px, rayon 7 px, pas d'ombre dure.
- **Médailles et rareté** (révision de Q4/Q29, Q43 a) : plus d'or, d'argent, de bronze ni de couleurs de rareté.
  - Podium tout en encre : 1re place en aplat inversé, 2e en contour plein, 3e en contour pointillé, place toujours
    écrite.
  - Haut et bas de classement : contour seul (lime, terracotta) avec une étiquette écrite.
  - Rareté (Q44, Q45 b, Q48 b) : **relative à chaque succès**, elle dépend du niveau atteint et du nombre total de
    niveaux du succès. C'est une rampe d'encre doublée par les crans de la jauge. Des symboles Unicode marquent des
    paliers de niveaux (par exemple 1-3, 4-5, 6…), et leur nombre varie selon le succès ; les séries sont proposées par
    UX (Q49). Le dernier niveau est en terracotta, l'avant-dernier en terracotta clair. Le niveau 0 est éteint et
    marqué « Non obtenu ».
  - Symboles par groupe de niveaux, relatifs au succès (Q51, Q52, Q53 a) : `◇` non obtenu, `◈` bas, `◆` haut, `❖`
    avant-dernier, `✦` sommet. Le symbole est partagé dans un groupe ; la couleur rend chaque niveau unique.
  - Sommet en ambre, avant-dernier en ambre atténué (Q54 a). Le terracotta reste réservé à la défaite et à la perte
    (▼).
  - ▲ ▼ pleins pour le gain et la perte d'ELO, et pour la victoire et la défaite (Q47).
- **Écart à Q5 (« style seul »), accepté par l'utilisateur** : la rareté relative au nombre de niveaux est une
  nouvelle règle métier d'affichage. Elle se calcule dans une fonction pure, testée avec les valeurs du brief.
- **Chiffres-clés** : composant `Statistic` d'antd sur les écrans visés, habillé une fois par le `ConfigProvider`
  (Q27).
- Contraste AA, vérifié par un test unitaire (≥ 4,5:1) sur les paires texte/fond de la palette (Q14, Q22).
- Taille de texte de base 13 px partout (Q23). Polices : JetBrains Mono pour le texte, Unbounded pour les titres et
  les chiffres-clés (Q19, Q20).

### Existant réutilisable

- Le thème passe par un point unique avec `cssVar` : tout ce qui lit les `--ant-*` suit la palette en clair et en
  sombre.
- Leviers antd, dans l'ordre : prop, token global, token de composant, styles sémantiques du `ConfigProvider` (forme
  fonction comprise), `ConfigProvider` imbriqué, emotion `&&`, sélecteur `.ant-*` commenté.
- Jauges de succès : option native en segments du composant de progression (Q21).
- Tableaux trop larges sur téléphone : on adapte les largeurs, avec défilement horizontal autorisé en dernier recours
  (Q16).

### Décisions techniques (tour 1)

- **Variables `--kicker-*`** : posées sur `:root` par un `<Global>` emotion dans le fournisseur de thème, pour
  qu'elles existent aussi dans les modales, tiroirs et popovers. C'est une exception à la règle « pas de CSS global »,
  limitée aux variables du thème et écrite dans la convention (Q7).
- **Panneaux et accents** : un composant partagé « panneau » encapsule un `ConfigProvider` imbriqué qui redéfinit les
  tokens de texte et de fond de son sous-arbre. Pas de `!important` ni de sélecteur `*` (Q8).
- **Dettes de la zone** (Q9) : dans la PR, on traite les tags en couleurs prédéfinies (surcharge des couleurs
  prédéfinies dans le thème, ou `success`/`error`), les graphiques alignés sur la palette, les `!important` des
  fichiers touchés, la suppression de `antd.css`, de `App.css` et du thème emotion non lu. Les `style={{}}` restent en
  dette, sauf dans les fichiers touchés.
- **Graphiques et tags** : couleurs tirées des tokens, avec un test sur les helpers de graphiques (Q15).
- **Polices** auto-hébergées via Fontsource, sans CDN (Q10).
- **Symboles** (Q47, Q50 a, Q55 a) : les 7 symboles `◇ ◈ ◆ ❖ ✦ ▲ ▼` viennent d'un seul petit fichier de police
  auto-hébergé (quelques Ko), extrait de Noto Sans Symbols 2. Un composant partagé « symbole » les affiche dans une
  boîte de largeur fixe, pour garder l'alignement à côté du texte en chasse fixe. Notes de Sécurité :
  - la licence OFL 1.1 et le copyright sont versionnés à côté du fichier ;
  - on documente la source, la version, l'URL et la commande d'extraction ;
  - l'outil d'extraction est une dépendance de développement, lancé à la main, jamais à l'installation ni au build.
- **Fond de la page de connexion** : une image locale remplace Unsplash (Q17).
- **ADR 0009** « Identité visuelle par la configuration antd », qui complète 0004. Mise à jour dans la même PR de
  `conventions/styling.md` (ordre de surcharge, palette autorisée seulement dans le module de thème, exception
  `:root`) et de `architecture/styling.md` (Q11).

### Leviers antd pour le néobrutalisme

- **Rayon faible** : tokens globaux `borderRadius`, `borderRadiusSM`, `borderRadiusLG`, plus `Menu.itemBorderRadius`.
  Pas d'effet de bord : l'interrupteur reste en pilule (il ne lit pas ce token), Tag et Segmented suivent.
- **Bordures épaisses** : `lineWidth` global ou, plus finement, par composant (`components.Card.lineWidth`…), car un
  composant accepte aussi les tokens globaux. Attention, antd en dérive le focus (`lineWidthFocus = 3 × lineWidth`) et
  le contour des champs (`controlOutlineWidth = 2 × lineWidth`) : à fixer explicitement. En global, les lignes
  internes des tableaux et les séparateurs s'épaississent aussi.
- **Ombres dures** (décalées, sans flou) : boutons par `Button.defaultShadow`/`primaryShadow`/`dangerShadow` ; menus
  déroulants, popovers et modales par `boxShadowSecondary`/`boxShadow` ; cartes par le style sémantique `root` (une
  carte bordée n'a pas de token d'ombre). Les tokens d'ombre sont des chaînes, donc une `var(--ant-color-text)` y
  suit le thème.
- Lignes prolongées hors des cartes : abandonnées (Q30).
- Q7 (`--kicker-*` sur `:root`) et Q8 (panneau par `ConfigProvider` imbriqué) restent valables : les zones en couleur
  secondaire (20 %) sont justement des panneaux recolorés.

### Données et contrats

- Pas d'API ni de backend touché.
- Deux dépendances npm, les polices variables JetBrains Mono et Unbounded (OFL-1.1). Seuls les sous-ensembles utilisés
  sont chargés (latin ≈ 40 + 52 Ko en woff2), hors du bundle JS.

## Faits trouvés

- Maquette : `src/utils/theme.ts` (palettes, `getThemeConfig`, `SEMANTIC_COMPONENT_CONFIG`, `getKickerCssVariables`),
  testée par `src/utils/theme.test.ts`. Elle est branchée dans `src/context/ThemeProvider.tsx` et `src/main.tsx` (polices,
  `ChartJS.defaults.font.family`).
- antd 6.7.2 (`node_modules/antd/package.json:3`). `ConfigProvider` accepte `app`, `typography`, `statistic`, `card`,
  `table`, `modal`, `drawer`, `tag` (`node_modules/antd/es/config-provider/context.d.ts:314-356`).
- `Typography.Title` passe `component: 'h<level>'` (`node_modules/antd/es/typography/Title.js:17-21`).
- `.ant-app` applique la police, la taille et la couleur du token (`node_modules/antd/es/app/style/index.js`).
  `src/index.css` ne fixe aucune police.
- Les styles sémantiques du `ConfigProvider` sont posés en `style` inline et battent les surcharges emotion `&&` : d'où
  les `!important` de la maquette (`src/modules/dashboard/Dashboard.style.tsx:20,48`).
- Les portails (Modal, Drawer, Popover, Select) sont rendus dans `body`, hors de `.ant-app`. Exemples :
  `src/components/header/Header.tsx:49`, `achievement-detail/AchievementDetail.style.tsx:78`, `modal.confirm` ×3.
- Thème par défaut : `localStorage.theme ?? THEME_MODES.LIGHT` dans `ThemeProvider.tsx` (maquette), à passer en
  sombre (Q2).
- **`Statistic` n'est utilisé nulle part dans `src/`** : la config `statistic` de la maquette n'a aucun effet.
- Les couleurs des séries de graphiques sont générées par teinte en dur, sans token : `getHue`, `getBackgroundColor`
  et `getBorderColor` en `hsla(...)` (`src/utils/chart.ts:3-21`, utilisés par `Elo/SeasonedElo.tsx:265,281,300,316`
  et `Elo/GlobalElo.tsx:173-174`). SeasonedElo trace plusieurs saisons : il faut donc une **suite** de couleurs de
  séries, tirée de la palette retenue par UX.
- Progression des succès : `AchievementCard.tsx:46`, `AchievementCard.skeleton.tsx:23`, `AchievementDetail.tsx:66`.
- Fond Unsplash : `src/components/fullscreenPage/FullscreenPage.style.tsx`.
- Tags en couleurs prédéfinies : `HistoryColumns.tsx:131,134`, `KickerMatchCodes.tsx:110`, `SeasonStats.tsx:149,252`,
  `seasonTag/SeasonTag.tsx:18`. Couleurs en dur : `StatHelper.style.tsx:42,44`.
- `!important` : 7 (`Header.style.tsx:35-36`, `Dashboard.style.tsx:20,48`, `MatchCard.style.tsx:40-41`,
  `Player.style.tsx:10`). `style={{}}` : 72 occurrences dans 27 fichiers.
- Dettes de la zone : `docs/tech-debt.md` l. 49-51, 71, 73.
- Tokens dérivés de `lineWidth` : `lineWidthFocus` et `controlOutlineWidth`
  (`node_modules/antd/es/theme/util/alias.js:74,77`).
- Un composant accepte les tokens globaux en surcharge (`OverrideToken`,
  `node_modules/antd/es/theme/interface/cssinjs-utils.d.ts:6`).
- Ombres de carte : `boxShadowTertiary` seulement sur une carte sans bordure, `cardShadow` au survol
  (`node_modules/antd/es/card/style/index.js:211-213,258`). `Card.Grid` trace déjà des lignes partagées en `box-shadow`
  (`card/style/index.js:53-79`), mais seulement à l'intérieur d'une carte.
- Ombres des boutons : `defaultShadow`, `primaryShadow`, `dangerShadow` (`node_modules/antd/es/button/style/token.d.ts:19-29`).
- Table : styles sémantiques `root`, `section`, `header`… (`node_modules/antd/es/table/InternalTable.d.ts:22-38`).
- **Rareté et médailles, à remplacer** :
  - `RARITY_COLORS` tire ses couleurs de la palette prédéfinie d'antd (`var(--ant-green)`, `--ant-blue`,
    `--ant-purple`, `--ant-magenta`, `--ant-red`, `--ant-gold`), et `getRarityColor` est testée
    (`modules/player/components/achievement-section/AchievementSection.utils.tsx:109-121`,
    `AchievementSection.utils.test.tsx`). La valeur sert aussi à la jauge (`barColor`, `:96,210`).
  - `RarityBadge` teinte son fond par `color-mix` (`src/components/rarity-badge/RarityBadge.style.tsx`). La teinte
    est recopiée dans la carte et la fenêtre de détail (`docs/tech-debt.md` l. 82) : la rampe d'encre rend cette dette
    caduque.
  - Médailles : `podiumTagTones` 1/2/3 → `gold`/`silver`/`bronze`
    (`modules/duo/components/enhancedTable/EnhancedTable.utils.tsx:11-14`), rendues par `RankTag` via
    `--kicker-tag-{gold,silver,bronze,top,bottom}-*` (`EnhancedTable.style.tsx:25-26`), dont les valeurs sont dans
    `getKickerCssVariables`. Ces variables deviennent `--kicker-*` de rang (1re, 2e, 3e, haut, bas) dans les teintes
    du thème.
- Jauge : `<Progress percent strokeColor={barColor} size="small" />` (`AchievementCard.tsx:46`, aussi dans
  `AchievementDetail.tsx:66` et le squelette). L'option native `steps` dessine les crans et accepte une couleur par
  cran.
- **Couverture des glyphes** : la police JetBrains Mono contient les formes géométriques, mais les sous-ensembles
  web de Fontsource ne les servent pas. Le sous-ensemble latin couvre U+0000-00FF, U+2000-206F, ↑ U+2191, ↓ U+2193,
  − U+2212 ; aucun sous-ensemble ne couvre les formes géométriques U+25A0-25FF (▲ U+25B2, ▼ U+25BC, ◆ U+25C6) ni les
  blocs et traits U+2500-259F (`node_modules/@fontsource-variable/jetbrains-mono/unicode.json`). Ces caractères
  s'affichent donc dans une police système de repli, qui change selon l'OS (chasse, ligne de base, épaisseur). Même
  chose pour Unbounded.
- Aucune police n'est présente sur tous les appareils : Segoe UI Symbol n'existe que sous Windows, Apple Symbols que
  sous macOS et iOS, Noto Sans Symbols 2 surtout sous Android et Linux. Certains symboles (♦ ★ ✔…) peuvent en plus
  s'afficher en emoji sur mobile sans le sélecteur U+FE0E.
- `@fontsource/noto-sans-symbols-2` 5.3.1 (OFL-1.1) existe. Son sous-ensemble `symbols` couvre U+25A0-27BF et
  U+2B00-2BFF, mais pèse **382 Ko** en un seul fichier, en graisse 400 seulement (vérifié par `npm pack`). La police
  est proportionnelle, pas à chasse fixe.
- **Couverture vérifiée** (`fontTools` sur les TTF officiels, décembre 2026) :
  - JetBrains Mono Regular : `◇ ◈ ◆ ▲ ▼` présents, en chasse fixe (0,6 em comme le texte) ; `❖ ✦` **absents**.
    Parmi les symboles proches, elle a `◉ ◊ ✶ ◎`, mais pas `★ ✧ ⬥ ♦`.
  - Noto Sans Symbols 2 Regular : les **7** présents (`◇ ◈ ◆ ❖` ≈ 1,1 em, `✦` 0,87 em, `▲ ▼` 0,91 em), donc plus
    larges que le texte en JetBrains Mono.
  - U+FE0E n'est dans aucune des deux, ce qui est normal (caractère ignorable). Aucun des 7 symboles n'a de rendu emoji
    par défaut : le sélecteur est inutile.
  - Taille d'un sous-ensemble limité à ces symboles (woff, avant woff2) : ≈ 1,3 Ko pour les 7 de Noto, ≈ 3,2 Ko pour
    les 5 de JetBrains Mono.
- Noto Sans Symbols 2 : version 2.008, « Copyright 2022 The Noto Project Authors
  (https://github.com/notofonts/symbols) », OFL 1.1 (table `name` de la police, `OFL.txt` du dépôt
  `notofonts/symbols`). **Aucun nom de police réservé** (Reserved Font Name) : un sous-ensemble peut garder son nom.
  Un nom de famille CSS propre au projet évite tout de même de se confondre avec une Noto installée sur le poste.
- `subset-font` (npm, BSD-3-Clause) produit un woff2 réduit aux seuls caractères voulus, depuis une police OFL. OFL
  autorise ce sous-ensemble ; la licence doit accompagner le fichier.
- L'info « dernier niveau » existe : `isMaxLevel` et `levels.length` dans la vue de succès
  (`AchievementSection.utils.tsx:208,214`). `getRarityColor(level)` ne reçoit pas encore le nombre total de niveaux
  (`:120-121,202`).
- Rayons en pixels en dur : `MatchCard.style.tsx:20`, `StatHelper.style.tsx:7`, `Sider.style.tsx:15-16`.
- ADR existant : `docs/decisions/0004-antd-emotion-style.md`. Prochain numéro libre : 0009.

## Questions ouvertes

- aucune
