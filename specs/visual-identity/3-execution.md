# Journal d'exécution : nouvelle identité visuelle

- **Statut** : à valider (cycle des statuts : `specs/README.md`)
- **Plan** : [2-plan.md](2-plan.md)

## Tâches

Une ligne par tâche, ajoutée quand la tâche est faite. Une tâche absente n'est pas faite.

- **Tâche 1** : faite. Commit `feat(theme): add WCAG contrast and sRGB mix helpers`. Vérification :
  `npx vitest run src/utils/contrast.test.ts` (9 tests, `#e6f2e4` sur `#13251a` = 13,91), lint (0 erreur, 32
  avertissements existants), build, `npm test` ok (244 tests, 2 ignorés déjà en dette).
- **Tâche 2** : faite. Commit `feat(theme): define the forest and lime palette`. Vérification :
  `theme.test.ts` (56 tests : configuration, variables, `parseThemeMode`, contrastes texte ≥ 4,5 et graphiques ≥ 3
  dans les deux modes, rampe de rareté à 11 niveaux, panneaux), lint (0 erreur), build, `npm test` ok (295 tests).
  Tous les noms de tokens du plan existent dans antd 6.7.2.
- **Tâche 3** : faite. Commit `feat(theme): apply the theme from :root with dark as default`. Vérification : plus
  aucun lecteur du thème emotion (`useTheme`, `props.theme`) ; seul appelant de `useAntdTheme` : `ThemeSwitcher.tsx`,
  inchangé ; `--kicker-(tag|panel)-` lu seulement par `Dashboard.style.tsx` et `EnhancedTable.style.tsx` (tâches 14
  et 10) ; polices Fontsource en OFL-1.1 ; lint (0 erreur), build, `npm test` ok (295 tests).
- **Tâche 4** : faite. Commit `feat(theme): add a Panel to recolour a zone`. Vérification : lint (0 erreur), build,
  `npm test` ok (295 tests) au troisième passage, voir la décision sur le test `SeasonStats`. Le point de vigilance 1
  n'est vérifié ici que par écrit (convention) ; le rendu réel se vérifie en tâche 5.
- **Tâche 5** : faite. Commit `style(shell): dress the sider, drawer and header`. Vérification : rendu de
  `<Panel tone="forest">` autour d'un `Menu` et d'un `Drawer` dans un test jetable (supprimé) : couleur de l'item
  actif `#e6f2e4`, fond transparent, barre de 3 px, fond du tiroir `#0c1a12` malgré le portail ; aucun `style={{}}`,
  `!important`, `React.*`, `interface` ni hex dans les fichiers touchés ; lint (0 erreur), build, `npm test` ok
  (299 tests). Vérification dans le navigateur (barre repliée et dépliée, tiroir, deux thèmes) : à faire en tâche 18.
- **Tâche 6** : faite. Commit `style(fullscreen): replace the Unsplash photo with a local backdrop`. Vérification :
  `grep -rn "unsplash" src` vide ; `/auth/callback` (chargement et erreur), déconnexion et invitation passent par
  `FullscreenPage` ; lint (0 erreur), build, `npm test` ok (299 tests).
- **Tâche 7** : faite. Commit `feat(glyph): self-host the symbol subset and add a fixed-width Glyph`. Vérification :
  source `NotoSansSymbols2-v2.008.zip` (release `NotoSansSymbols2-v2.008` de `notofonts/symbols`), table `name` lue :
  « Version 2.008 », copyright Noto Project Authors, OFL 1.1 sans nom réservé ; woff2 de 2 680 octets, 7 points de
  code exactement (▲ ▼ ◆ ◇ ◈ ✦ ❖) ; `subset-font` 2.10.0 (BSD-3-Clause) en `devDependencies`, appelé par aucun
  script ni aucune installation ; build → `dist/assets/kicker-symbols-*.woff2` ; `Glyph.test.tsx` (8 cas), lint
  (0 erreur), `npm test` ok (307 tests).
- **Tâche 8** : faite. Commit `style(results): show wins and losses as lime and terracotta chips`. Vérification :
  `DeltaIndicator.test.tsx` réécrit selon le plan (4 cas au lieu de 8, d'où 303 tests au total), seul autre appelant
  `RankingSummaryCard.tsx` inchangé (même API), tests `SeasonStats` inchangés et verts ; lint (0 erreur), build,
  `npm test` ok (303 tests).
- **Tâche 9** : faite. Commit `style(tags): use theme colours for tags and stat cells`. Vérification : grep des
  couleurs de l'étape 5 → une seule ligne, `SeasonedElo.tsx:265` (`hsla`, traité en tâche 13) ; `HistoryColumns.tsx`
  importé nulle part ; progression de `ValueCell` identique (`rgba(…, (value + 0.05) × 0,8)` = 4 % à 84 %) ; lint
  (0 erreur), build, `npm test` ok (303 tests).
- **Tâche 10** : faite. Commit `feat(ranking): render podium places in ink and top or bottom outlines`.
  Vérification : `PodiumRank.utils.test.tsx` (`getPodiumTone` : 1, 2, 3, 4, 0, −1, 1,5) et `describe('renderRank')`
  (ex æquo, haut, bas, entre les deux, podium prioritaire, étiquettes « Haut » / « Bas ») ; `grep` de `kicker-tag-`,
  `RankTag`, `podiumTagTones` : seule l'assertion d'absence de `theme.test.ts` ; lint (0 erreur), build, `npm test`
  ok (315 tests) au second passage, le premier ayant eu le dépassement de délai connu de `SeasonStats`.
- **Tâche 11** : faite. Commit `feat(achievement): compute rarity relative to the level count`. Vérification :
  `AchievementSection.utils.test.tsx` (93 tests : groupes du brief pour 1, 2, 3, 5, 6, 7, 9 et 11 niveaux, un seul
  sommet, au plus un avant-dernier, groupes contigus, crans = niveau, rampe strictement croissante, rendus distincts,
  niveau 0, 12 sur 11, total 0) ; `grep` `--ant-(green|blue|purple|magenta|red|gold)` vide ; lint (0 erreur), build,
  `npm test` ok (332 tests).
- **Tâche 12** : faite. Commit `style(achievement): show rarity with ink ramp, steps and diamond glyphs`.
  Vérification : `AchievementCard.test.tsx` (7 / 7 → `✦` masqué, « Niveau 7 / 7 », 7 crans actifs ; 0 → `◇`,
  « Non obtenu », 0 cran actif), `RarityBadge.utils.test.tsx` (2 tests) ; `Progress steps` d'antd 6.7.2 accepte
  `var()` / `color-mix()` en `strokeColor` (couleur posée en ligne par cran) ; `grep` or / argent / bronze /
  `--ant-<couleur>` vide, tests compris ; aucune teinte sur `--ant-color-bg-layout` ; lint (0 erreur), build,
  `npm test` ok (336 tests). Rendu dans le navigateur (crans, contrastes, modale) : tâche 18.
- **Tâche 13** : faite. Commit `feat(chart): colour ELO curves by season recency`. Vérification : `chart.test.ts`
  (11 tests : index 0 = saison en cours, index 1 = encre pleine, couples distincts de 0 à 7, rebouclage, contraste
  ≥ 3 sur le conteneur dans les deux modes, rangs de récence) ; `grep -rn "hsla" src` vide ; lint (0 erreur), build,
  `npm test` ok (347 tests).
- **Correction du thème (après la tâche 13)** : faite. Commit `fix(theme): keep palette colours under the dark
  algorithm`. Vérification : avant, `theme.getDesignToken` donnait en sombre `colorPrimary` `#c7d1c5` (au lieu de
  l'encre `#e6f2e4`), `colorSuccess` `#9ed25d` (au lieu de `#b6f36a`), `colorError` `#c36450` (au lieu de
  `#e2725b`) ; nouveau test `keeps the palette colours after the antd algorithm` dans les deux modes ; lint
  (0 erreur), build, `npm test` ok (349 tests).
- **Tâche 14** : faite. Commit `style(dashboard): ink and forest cards reachable by keyboard`. Vérification :
  `DashboardCard.test.tsx` (atteinte par `user.tab()`, Entrée puis Espace, clic, désactivée sans appel ni arrêt de
  tabulation et `aria-disabled="true"`, clic sur un lien interne, carte sans action) ; navigation inchangée (dont
  `PUBLIC_NEW_MATCH` sans utilisateur) ; `grep "kicker-panel-\|!important" src/modules/dashboard` vide ; lint
  (0 erreur), build, `npm test` ok (354 tests). Maquette de l'accueil reprise et commitée ici.
- **Correction du thème, suite (après la tâche 14)** : faite. Commit `fix(theme): let panels keep their own colours`.
  Vérification : le sous-agent de la tâche 14 a vu `--ant-color-primary` = encre dans le panneau `ink` (encre sur
  encre) : l'algorithme ajouté reposait les couleurs de la palette racine, héritées par le `ConfigProvider` imbriqué.
  Il reprend désormais les couleurs de la graine (`seed`) de chaque fournisseur. Nouveau test `keeps the panel
  colours in a nested provider` (2 modes × 2 tons) ; lint (0 erreur), build, `npm test` ok (358 tests).
- **Tâche 15** : faite. Commit `style(player): key figures on Statistic`. Vérification : texte affiché identique
  (`formatter` qui rend la chaîne déjà formatée, sinon antd écrirait `1,234`) ; états chargement, erreur et
  redirection inchangés ; `grep` `style={{` / `!important` / `React.` / `interface` vide sur `Player.tsx` et
  `Player.style.tsx` ; lint (0 erreur), build, `npm test` ok (358 tests, tâches 15 et 16 ensemble).
- **Tâche 16** : faite. Commit `style(new-match): show scores in display digits`. Vérification : `grep`
  `RadioGroupStyled|WrapperTeamSelection|FlexScoreWrapper` vide ; lint (0 erreur), build, `npm test` ok (358 tests).
- **Tâche 17** : faite. Commit `style(ranking): fit ranking tables on mobile`. Vérification :
  `grep -rn "!important" src` vide ; lint (0 erreur), build, `npm test` ok (358 tests). Rendu à 375 px : tâche 18.

- **Tâche 18** : faite. Commit `style(app): fix flagrant defects on inherited screens`. Vérification : revue dans le
  navigateur intégré d'Orca (session sans connexion) des routes publiques en sombre, en clair et à 375 px : accueil,
  classement, fiche joueur, historique, duos, mathématiques, nouveau match public, 404, retour de connexion ;
  corrigés : pastille « Nouveau » des succès (terracotta → contour d'encre), saison sélectionnée (aplat gris à
  ≈ 2,6:1 → contour), éléments de la carte de saison alignés (centrés au lieu de la ligne de base, faussée par les
  icônes), « Réinitialiser les filtres » des duos en terracotta → bouton texte neutre (et deux `style={{}}` sortis
  dans `Filters.style.tsx`), alerte du retour de connexion empilée sous le résultat au lieu d'une colonne étroite ;
  lint (0 erreur), build, `npm test` ok (376 tests, 2 ignorés).
- **Retours de revue** : faits. Commits `style(theme): add triadic action and accent colours on a near-black dark
  mode` et `style(app): apply the browser review feedback`. Demandés par l'utilisateur pendant la tâche 18 (brief
  amendé, voir décisions). Vérification : `theme.test.ts` (contrastes de l'azur, du magenta, de l'item actif du menu
  et de l'action sur le panneau d'encre), `chart.test.ts`, captures avant/après dans les deux thèmes ; lint
  (0 erreur), build, `npm test` ok (376 tests, 2 ignorés).
- **Retour de revue (taille du texte)** : fait. Commit `style(theme): raise the body text to 14 px`. Texte à 14 px
  (au lieu de 13), titres de carte à 14 px, étiquettes en petites capitales et pastilles à 12 px (au lieu de 11) ;
  brief amendé (21/12/2026). Vérification : `npx vitest run src/utils` (167 tests), lint (0 erreur), build ok.
- **Retour de revue (item actif du menu)** : fait. Commit `style(shell): mark the active menu item with a tinted
  pill`. Vérification : `theme.test.ts` (84 tests, dont le contraste de l'azur sur la pastille ≥ 4,5), lint
  (0 erreur), build ok.
- **Retour de revue (couleurs d'action)** : fait. Commit `style(theme): take the action and accent colours from the
  forest square`. Vérification : `npx vitest run src/utils` (167 tests, contrastes texte et graphiques dans les deux
  modes, dont encre sur aplat jaune), lint (0 erreur), build ok.
- **Retour de revue (colonnes du classement sur mobile)** : fait. Commit `fix(ranking): show every column on
  mobile`. Vérification : plus aucun `responsive` dans `SeasonStats.tsx`, tests de `mainStats` (15), lint
  (0 erreur), build ok.
- **Retours de revue (rareté des succès)** : faits. Commits `style(achievement): raise the card intensity with the
  level rank`, `style(achievement): climb from grey to raspberry and crown the top in gold`, `fix(achievement): keep
  the compact cards within the screen` et `style(achievement): colour levels on a game-like rarity scale`. Détail et
  vérifications dans les décisions ; rendu du sommet et de l'échelle à la checklist de l'utilisateur.
- **Retour de revue (en-tête mobile)** : fait. Commit `style(header): give the mobile header the forest surface`.
  Vérification : contrastes du panneau forêt dans `theme.test.ts`, rendu dans Edge (voir décisions).
- **Retours de revue (lignes de match)** : faits. Commits `style(match-line): align scores on a fixed grid with short
  times` et `style(match-line): centre the score on the line and in its cells`. Vérification : tests de
  `MatchLine.utils` et `MatchLine`, rendu dans Orca pour le premier ; centrage non revu dans le navigateur.
- **Retour de revue (cartes de l'accueil)** : fait. Commit `style(dashboard): lead with a forest card and drop the
  accent panel`. Carte principale en panneau forêt à titre dans la couleur d'action, sans icône ; carte secondaire
  neutre ; ton `accent` et `accentOn` supprimés (code, test, `docs/conventions/styling.md`) ; pied de page en `Flex`
  qui passe à la ligne sur mobile. Vérification : plus aucune référence à `PANEL_TONES.ACCENT`, `accentOn` ni
  `DashboardIconWrapper` ; lint (0 erreur, 35 avertissements), build, `npm test` ok (415 tests, 2 ignorés). Rendu
  non revu dans le navigateur : à la checklist de l'utilisateur.

## Décisions

Chaque écart au plan ou ambiguïté tranchée, au moment où elle est prise :

- **Général** : la maquette non commitée (`theme.ts`, `theme.test.ts`, `ThemeProvider.tsx`, `main.tsx`,
  `package.json`, `package-lock.json`, styles de l'habillage et de l'accueil) est commitée avec la tâche qui la
  reprend : tâche 2 (`theme.ts` et son test), tâche 3 (`ThemeProvider`, `main.tsx`, dépendances Fontsource), tâche 5
  (habillage), tâche 14 (accueil). Les sous-agents ne commitent pas : chaque commit est fait à la main, fichier par
  fichier, pour ne pas embarquer la maquette d'une tâche suivante ; un commit intermédiaire peut donc ne pas compiler
  seul, seul l'état de la branche après chaque tâche est prouvé.
- **Tâche 2** : tokens de la maquette absents de la liste du plan retirés (tailles de titres `fontSizeHeading1-5`,
  `wireframe`, `Layout.footerBg`/`triggerBg`/`headerHeight`, `Table.headerSplitColor`, `letterSpacing` du display) ;
  la liste du plan fait foi ; si un écran en souffre, la tâche 18 le corrige par token.
- **Tâche 2** : `getPanelThemeConfig` pose fond (`colorBgContainer`, `colorBgElevated`, `colorBgLayout`), texte
  (`colorText`, `colorTextSecondary`, `colorTextBase`), bordures et aussi `colorPrimary` = encre du panneau, sinon
  l'encre héritée du thème clair serait illisible sur le fond forêt. Panneau `ink` : texte et texte secondaire =
  conteneur, bordure = encre (aplat sans contour visible).
- **Tâche 2** : `isHeadingComponent` de la maquette gardé et exporté (utilisé par les styles sémantiques des titres).
- **Tâche 3** : la ligne « fichiers inutiles » de `tech-debt.md` est modifiée, pas supprimée : elle cite encore
  trois `.style.tsx` vides (`Footer`, `Invite`, `MainStats`) qui existent toujours.
- **Tâche 3** : `docs/decisions/README.md` aussi mis à jour (0009 `Accepté` dans le sommaire), hors liste du plan.
- **Tâche 3** : état initial paresseux `useState(() => parseThemeMode(localStorage.theme))`, même comportement ; valeur
  par défaut du contexte passée en sombre.
- **Tâche 4** : `SeasonStats.test.tsx > tags the unranked players…` a dépassé 5 s deux fois dans la suite complète.
  Même durée (≈ 3,7 s, premier rendu antd à froid) sur le commit d'avant la feature (`03438f1`) et sur la branche :
  lenteur préexistante sous charge, pas une régression. Ni le test ni son délai ne sont modifiés ; à reporter en dette
  à la vérification.
- **Tâche 5** : barre de l'item actif par `activeBarWidth: 3` (et `activeBarBorderWidth: 0`), pas
  `activeBarBorderWidth: 3` : dans antd 6.7.2, ce dernier est la bordure droite de tout le menu. `itemMarginInline: 0`
  pour éviter le débordement des items avec la barre. Tokens `Menu` posés sur le ton `forest` de
  `getPanelThemeConfig` (seul endroit autorisé pour les hex), avec deux tests.
- **Tâche 5** : `itemColor` = texte secondaire du panneau, pour que l'item actif (encre, gras, barre) se distingue.
- **Tâche 5** : menu replié : antd ne dessine pas la barre ; règle emotion `&&` commentée qui dessine la même barre de
  3 px. Tiroir passé de `mode="vertical"` à `inline` pour avoir la même barre (aucun sous-menu).
- **Tâche 5** : bouton de repli en `type="text"` au lieu de `primary` + fond transparent inline ; quatre `style={{}}`
  dans `Sider.tsx` (pas trois), d'où `SiderToggleArea` en plus. `FlexFullWidth` existant (`App.style.tsx`) réutilisé.
  Bordure 1 px de l'en-tête de la maquette gardée, assortie à celle du contenu. Noms `Styled*` existants non renommés
  (hors tâche, dette).
- **Tâche 6** : terrain sans barres de joueurs (contour, ligne médiane, rond central, deux buts) ; SVG positionné en
  absolu dans le `Card` plutôt qu'un sélecteur `.ant-card-body`. `tech-debt.md` : « `GlobalWrapper` ×3 » passé à ×2
  (un des trois renommé) ; Prettier a réaligné le tableau, seules trois cellules changent.
- **Tâche 7** : `vite.config.ts` modifié (hors liste du plan) : `assetsInlineLimit` ne met jamais un `.woff2` en
  ligne. Sans ça, le sous-ensemble (2,7 Ko < 4 Ko) était embarqué en `data:` dans le CSS : pas de fichier servi, et le
  critère « vu dans l'onglet Réseau » du brief tombait. Les autres polices dépassent déjà 4 Ko.
- **Tâche 7** : pas de `font-variant-emoji: text` : aucun des sept symboles n'est un caractère emoji Unicode et
  l'`unicode-range` les envoie d'abord à « Kicker Symbols » ; à confirmer à la vérification (Windows, puis Android et
  iOS dans la checklist). TTF source : variante `googlefonts/ttf` de l'archive.
- **Tâche 8** : puce neutre (« = 0 ») sur fond transparent en texte secondaire. Texte rendu « =0 » / « ▲5 » sans
  espace : la boîte de 1,2 em du glyphe et un écart de 2 px donnent l'espace visuel sans casser l'alignement.
- **Tâche 8** : `SeasonStats` : les deux colonnes « Dernier matches » identiques passent par une fonction locale
  `renderLastMatches` ; `React.memo` → `memo`, `type SeasonStatsProps`, `style={{ width: '100%' }}` du second tableau
  retiré (prévu en tâche 17 ; le parent flex vertical l'étire déjà, à confirmer à l'œil).
- **Tâche 8** : le signe d'une variation reste porté par le glyphe, masqué aux lecteurs d'écran, comme l'icône
  FontAwesome d'avant (pas de régression). Point à regarder à la vérification : un libellé accessible (« +5 »,
  « −3 ») sur la puce.
- **Tâche 9** : `KickerMatchCodes` : `variant="filled"` / `"outlined"` explicites (API `Tag` d'antd 6.7.2).
  `StatHelper` : 9 `style={{}}` passés en `StatHelperTitle` et `StatHelperTableHeader` ; les `onCell: () => ({ style:
  { padding: 0 } })` des colonnes restent (pas un `style={{}}` JSX, même usage que `RealResults.tsx` ; les retirer
  demanderait un sélecteur `.ant-*`, dernier levier). `tech-debt.md` : `HistoryColumns.tsx` retiré aussi de la ligne
  « fuseau du navigateur », et `StatHelper` retiré des exemples de la ligne `style={{}}`.
- **Tâche 10** : étiquette écrite « Haut » / « Bas » ajoutée à côté de la place (petites capitales, texte
  secondaire), hors de la boîte pour garder l'alignement : le brief demande « l'étiquette écrite » et le cadrage
  (`tours.md`, réponse sur le podium) la nomme « Haut », « Bas ». Le sous-agent ne l'avait pas posée ; ajoutée à la
  main, avec ses assertions.
- **Tâche 10** : 3e place en contour **tireté** (`dashed`) : à 1 px, le pointillé se lit comme un trait plein.
  `PODIUM_TONES` et `PodiumTone` dans `src/constants.tsx` (comme `GLYPHS`) : la règle `react-refresh/only-export-components`
  refuse un objet en majuscules exporté avec une fonction depuis `PodiumRank.utils.tsx`. Colonne de rang de
  `SeasonStats` passée de 30 à 64 px (tableau virtuel : la boîte serait coupée). Attributs `data-tone` /
  `data-boundary` pour les tests.
- **Tâche 11** : pourcentage du `color-mix` arrondi à 2 décimales (`33.33%`, `12.5%`), rendus distincts jusqu'à
  ~10 000 niveaux. `AchievementLevelView.rarity` suit le numéro (`item.level <= view.level`), pas `unlockedAt` ;
  `AchievementDetail` décide encore « atteint » par `unlockedAt` : la tâche 12 aligne les deux. Consommateurs
  (`AchievementCard`, `AchievementDetail`) seulement remis en compilation (`barColor` → `rarityColor`).
- **Tâche 12** : `getRarityTint` dans `RarityBadge.utils.tsx` (testé), pas dans `.style.tsx` : la règle
  `react-refresh/only-export-components` refuse une fonction exportée à côté de composants stylés. Part de teinte des
  surfaces partagée (`SURFACE_TINT_PERCENT = 8`), badges à 15 % comme avant.
- **Tâche 12** : glyphe et « Niveau n / total » dans une nouvelle puce teintée qui remplace la ligne de niveau ; le
  petit badge carré garde son icône FontAwesome (aucune information perdue sur les écrans phares). Jauge à crans
  `aria-hidden` (elle répète le texte du niveau), étirée en largeur par une règle `.ant-progress-steps-item` commentée
  (dernier levier : en `size="small"`, antd fixe chaque cran à 2 px). Barre fine du détail aussi en texte secondaire.
- **Tâche 12** : « atteint » décidé par le numéro de niveau (`rarity.tier !== 'none'`) dans la fenêtre de détail,
  comme en tâche 11 ; les icônes `faCheck` / `faLock` des marqueurs sont remplacées par le glyphe teinté.
- **Tâche 12** : hors périmètre, laissé : bouton « Réessayer » primaire (aplat d'encre) de l'état d'erreur de
  `AchievementSection.tsx` ; c'est une action, l'encre y est voulue.
- **Tâche 13** : couleurs des courbes lues dans `PALETTES[mode]` (via `getChartSeriesColors(mode)`, testée), pas
  dans `theme.useToken()` : l'algorithme sombre d'antd transforme les couleurs de base (voir la correction du thème
  ci-dessous). Dégradé vertical sous la courbe remplacé par `fillColor` uni (15 % au rang 0, transparent sinon).
  Saison en cours lue par `getCurrentSeason()` (UTC, `src/utils/currentSeason.ts`) au lieu d'une fonction locale en
  heure locale. `style={{}}` des deux composants passés dans `SeasonedElo.style.tsx` et `GlobalElo.style.tsx`. Dans
  `GlobalElo`, min / max et quartiles gardent leurs tokens neutres (le plan ne vise que la courbe « Général »).
- **Correction du thème** : écart au plan de la tâche 2 (qui posait les couleurs en tokens de base, régénérés par
  l'algorithme sombre). Plus petit changement fidèle au brief : un second algorithme dans `algorithm`
  (`pinPaletteColors`) qui remet `colorPrimary`, `colorSuccess(Text)`, `colorError(Text)`, `colorInfo`,
  `colorWarning`, `colorLink` aux valeurs de la palette. Les teintes dérivées (survol, actif, fonds de tag) restent
  générées par antd à partir de ces couleurs ; à regarder à l'œil en tâche 18. Les courbes (tâche 13) gardent
  `PALETTES` : même résultat, sans dépendre du calcul d'antd.
- **Tâche 14** : contour de focus en `token.colorPrimary` lu **hors** du `Panel` (encre du thème autour de la
  carte), pas `var(--ant-color-primary)` qui, dans la carte, vaudrait celui du panneau, peu visible sur la page.
  Sans `onActivate`, la carte reste un `Card` simple (pas de `role="button"` ni d'arrêt de tabulation : la carte du
  classement n'a pas d'action). Clic ou touche venant d'un lien ou bouton interne : pas d'activation de la carte
  (généralise le `closest('a')` de `HistorySummaryCard`). `DashboardCardTitle` remplace `style={{ margin: 0 }}`.
  Carré d'icône dans la carte encre : fond = encre du panneau, l'icône claire seule ressort (conforme au plan).
- **Tâche 14** : à reporter en dette à la vérification : carte d'historique en `role="button"` qui contient des liens
  (préexistant) ; `styling.md` parle encore d'« une douzaine » de `!important` (à mettre à jour en tâche 17).
- **Tâche 15** : `SmallCardStatNoBorder` supprimé (sans `!important` il ne portait plus rien) : `SmallCardStat
  variant="borderless"`. `min-width: none` (invalide, ignoré) → `auto`. `useBreakpoint` lu par `Grid` comme le veut la
  convention. `tech-debt.md` : ligne `style={{}}` recomptée (~33 occurrences dans ~15 fichiers) et ses exemples mis à
  jour.
- **Tâches 15 et 16** : menées en parallèle par deux sous-agents (fichiers disjoints), preuves relancées sur l'état
  commun, puis deux commits séparés.
- **Tâche 16** : sélecteur `&& .ant-radio-button-wrapper` (commenté) pour que chaque bouton prenne la police, sans
  compter sur l'héritage. Renommage propagé à `PublicNewMatch.tsx`, qui importe `NewMatchTeamPanel` depuis la page
  `newMatch` (import entre pages ajouté à la ligne de dette existante) ; son `style={{ flex: 1 }}` passe dans un
  nouveau `PublicNewMatch.style.tsx` (`PublicNewMatchCodeFormItem`). `CreatePlayer.tsx` garde un `style={{}}` (non
  touché).
- **Tâche 17** : tableau classé `virtual` : `scroll.x` doit y être un nombre (sinon repli sur 1 et colonnes écrasées),
  donc `scroll={{ x: 640 }}` (constante commentée) ; `'max-content'` seulement sur le tableau non classé. Colonne ELO
  passée de 50 à 80 px (quatre chiffres Unbounded dans le `Tag`, estimé, à mesurer en tâche 18). Tableaux de duo
  inchangés (colonnes mobiles et `scroll.x` déjà en place).
- **Tâche 17** : `TeamScore` de `MatchCard` en `&&&` (commenté) : la marge antd `.ant-typography + h2.ant-typography`
  bat `&&` ; `styling.md` décrit ce cas et ne parle plus d'une douzaine de `!important`. Rayon de `MatchCard` 8 → 7 px
  (token). `tech-debt.md` : ligne `!important` supprimée, `SeasonStats` retiré de la ligne `React.*`.

- **Tâche 18** : `.env` copié depuis le dépôt principal dans le worktree (comme `make install`, ignoré par git, non
  commité) : sans `VITE_IDENTITY_ISSUER`, l'app restait blanche.
- **Tâche 18** : les routes qui demandent une connexion (nouveau match connecté, codes, création de joueur, invitation,
  déconnexion) et les rôles n'ont pas été vus : pas de session dans le navigateur de revue. À la checklist de
  l'utilisateur en vérification.
- **Tâche 18** : dette ajoutée : carte de l'historique en `role="button"` contenant des liens, test `SeasonStats`
  lent ; ligne de nommage des composants stylés mise à jour (`GlobalWrapper` des filtres renommé).
- **Retours de revue (écart au brief accepté par l'utilisateur, brief amendé)** : interface jugée trop monochrome et
  sombre trop vert. Triade chromatique du lime (87°) : azur 207° = action (primaire, liens, info, sélection, item
  actif du menu, `Segmented`), magenta 327° = accent (nouveau ton `Panel` `accent` pour la carte « Enregistrer un
  nouveau match », saison en cours des courbes ELO, à la place du lime qui se lisait comme un gain). Teintes ajustées
  par mode pour les contrastes (clair `#1f6fb2` / `#b3367c`). Fond sombre en quasi-noir neutre ; menu latéral et
  panneau forêt inchangés. Le panneau d'encre prend l'action du mode inverse (fond clair en sombre, et inversement).
- **Retours de revue** : résultats des derniers matchs en « V » / « D » au lieu de ▲ / ▼ (illisibles comme résultat) ;
  l'opacité baisse avec l'ancienneté (plancher 0,4) et le dernier match est cerclé d'encre. Écart accepté : les
  lettres des résultats anciens passent sous 4,5:1 (demande explicite « se fondre avec le fond ») ; une désaturation,
  qui gardait le contraste, a été essayée puis refusée.
- **Retours de revue** : succès à trois par ligne au plus (colonne d'au moins un tiers de la ligne), barres de
  progression à 3 px ; `Tag` à 12 px (token de composant `fontSizeSM`) pour lire les ELO.
- **Retours de revue** : le trait vertical de l'item actif (menu replié surtout) jugé bizarre. Remplacé, dans le
  menu latéral replié et déplié comme dans le tiroir, par une pastille teintée (16 % d'azur sur le fond forêt,
  `SELECTED_ITEM_TINT`) ; texte azur et gras conservés. La règle emotion qui dessinait la barre en mode replié est
  supprimée, et `itemMarginInline` revient à la valeur d'antd pour que la pastille ne touche pas les bords. La
  « barre latérale » du brief (item actif) se lit désormais comme le menu latéral, pas comme un trait.
- **Retours de revue (écart au brief accepté, brief amendé le 22/12/2026)** : triade du lime refusée. Après deux
  comparaisons (harmonies du vert forêt, puis variantes avec un jaune demandé par l'utilisateur), choix « jaune +
  framboise » : action `#ffd83d`, accent `#ec79ba` / `#b82e7c`. Le jaune est illisible en texte sur fond clair
  (1,2:1) : nouveau rôle `actionFill` (aplat des boutons primaires et du segment choisi, via `Button.colorPrimary` et
  `algorithm: true`), et en clair `action` (liens, focus, contrôles cochés) vaut l'encre.
- **Retours de revue** : la tâche 17 masquait trois colonnes par tableau sous `md` (`responsive: ['md']`), ce que le
  brief ne demande pas (largeurs adaptées, défilement horizontal en dernier recours). Les colonnes sont remises ; le
  `scroll.x` déjà en place fait défiler les tableaux sur téléphone.
- **Retours de revue (brief amendé le 22/12/2026)** : cartes d'action de l'accueil jugées trop tranchées. Carte
  principale en panneau forêt à titre jaune, sans icône ; carte secondaire neutre. Le ton `Panel` `accent` et la couleur
  `accentOn`, devenus inutiles, sont supprimés ; le framboise ne reste que sur les courbes ELO.
- **Retours de revue (brief complété le 22/12/2026)** : succès jugés sans contraste, un haut niveau pas assez
  récompensé : toutes les cartes avaient la même teinte de fond (8 %), le même liseré et la même icône de fond, seule
  la teinte changeait. Nouvelle règle pure `getRarityTintPercent` (0 % non obtenu, 3 à 10 % sur la rampe, 14 %
  avant-dernier, 20 % sommet), testée ; champ `rarityTint` de la vue ; opacité de l'icône de fond proportionnelle.
  Sommet : liseré `lineWidthBold`, pastille d'icône en aplat ambre (carte, détail, liste des niveaux), pastille de
  niveau à 35 %. Aplat ambre et non encre : pas de confusion avec la 1re place. Contrastes ajoutés à `theme.test.ts`
  (texte secondaire sur fond sommet ≥ 4,5 : 4,93 en sombre, 4,73 en clair). `SURFACE_TINT_PERCENT` supprimé.
  Rendu non vu dans le navigateur (pas de navigateur pilotable dans cette session) : à la checklist de l'utilisateur.
- **Retours de revue (brief amendé le 22/12/2026)** : l'utilisateur veut des paliers de couleur, à partir du jaune et
  du framboise, sans qu'on les prenne pour une action. Rampe des niveaux 1 à N − 2 du gris au framboise
  (`--kicker-rarity-ramp-end` = `accent`) ; avant-dernier inchangé (ambre atténué) ; sommet en dégradé or
  `RARITY_GOLD` (jaune `#ffd83d` → ambre `#f2a93b`, icône `#0d0e0e`, identique dans les deux modes) sur la pastille
  d'icône, la pastille de niveau, le marqueur de la liste des niveaux et le fond de la carte et du panneau
  (`getTopSurfaceGradient`, testé). Règle : dans un succès, jaune et framboise ne sont jamais un aplat ni un texte.
  **Décision** : sommet ramené de 20 à 18 % : le bout or du dégradé à 20 % donnait 4,42:1 au texte secondaire en
  sombre ; à 18 %, les deux bouts passent 4,5 (test). Rampe gris → framboise : contraste strictement croissant et
  ≥ 3 dans les deux modes (test). Rendu non vu dans le navigateur : à la checklist de l'utilisateur.
- **Retours de revue** : sur mobile, les cartes de succès débordaient de l'écran (378 px de large dans une grille de
  326 px). La colonne compacte en `1fr` prenait la largeur des lignes non coupées ; elle passe en `minmax(0, 1fr)`, et
  le nom ou le libellé trop long est coupé par une ellipse. Mesuré dans Edge sur une vraie page joueur, en sombre :
  cartes à la largeur de la grille à 360 et 320 px. Commit `fix(achievement): keep the compact cards within the screen`.
- **Retours de revue (brief amendé le 22/12/2026)** : l'utilisateur a demandé des échelles de teintes à comparer
  (jusqu'à 12 niveaux, certains succès en ont 6). Page de comparaison de cinq échelles en sombre et en clair
  (artefact « Échelles de teintes des succès ») ; choix : **B, rareté de jeu**. Cinq repères par mode dans
  `PALETTES.rarityScale` (OKLCH, teintes 160/195/255/300/345°, clarté qui s'éloigne du conteneur), posés en
  `--kicker-rarity-scale-0..4`. `getRarityColor` répartit les niveaux 1 à N − 1 sur l'échelle et mélange deux
  repères voisins `in oklch` (la teinte tourne au lieu de griser). L'avant-dernier prend le framboise (fin de
  l'échelle) au lieu de l'ambre atténué : `rarityPenultimate`, `rarityRampStart` et `--kicker-rarity-ramp-*`
  supprimés. `inkRatio` renommé `rampRatio` (il n'y a plus d'encre). Tests : contraste des repères ≥ 3 sur la carte
  la plus teintée (14 %) et strictement croissant, valeurs de `getRarityColor` sur 7, 6, 2 et 11 niveaux.
- **Retours de revue (brief amendé le 22/12/2026)** : sous `md`, la barre d'en-tête prend la surface forêt du menu
  latéral, absent à cette largeur (`Header` enveloppé dans `Panel tone="forest"`, avec le tiroir). **Décisions** :
  piste du sélecteur de thème en `border` du panneau (`Segmented.trackBg`), sinon invisible sur le fond ; `colorError`
  du mode sombre sur les panneaux forêt, pour « Se déconnecter » dans la bulle du compte. Contrastes testés. Vu dans
  Edge, page classement sans compte : clair à 360, 704 et 1000 px, sombre à 704 et 1000 px (desktop inchangé). Bulle du
  compte non vue (session requise). Commit `style(header): give the mobile header the forest surface`.
- **Retours de revue** : liste « Derniers matchs enregistrés aujourd'hui » (`/public-new-match`) jugée bizarre, scores
  non alignés. Causes : bloc de score de largeur variable (« 4 vs 10 » contre « 10 vs 6 », chiffres gras plus larges
  que `2ch`), date en `20ch` qui passait sur deux lignes, bascule compacte sur la largeur de la fenêtre alors que le
  menu latéral réduit la liste. Mini refonte de `MatchLine` (partagée avec la carte d'historique de l'accueil) :
  grille par ligne date | équipe A | score | équipe B à colonnes fixes ; score Unbounded `tabular-nums` dans deux
  cellules de `2ch` autour d'un tiret, perdant en secondaire ; date courte (« À l'instant », « Il y a 3 h ») sortie
  dans `MatchLine.utils.tsx`, testée ; bascule compacte par container query sous 640 px de la ligne elle-même
  (`useBreakpoint` retiré), `isSmall` la force toujours ; filets entre les lignes sur la page publique
  (`PublicNewMatchMatchList`). Vu dans Orca : page publique en compact et en large, carte d'historique.
- **Retours de revue** : scores pas centrés. En large, la colonne de date n'avait pas de pendant à droite : une
  colonne vide de même largeur (`13ch`) la reflète, le score tombe au centre de la ligne. Dans le score, chaque
  chiffre est centré dans sa cellule de `2ch` au lieu d'être collé au tiret (« 10 – 6 » penchait à gauche), et le
  gras est porté par le bloc pour que `2ch` se mesure sur les chiffres gras. Non revu dans le navigateur : le
  serveur de dev a été arrêté faute de mémoire.

- **Rebase sur `origin/dev`** (22/12/2026) : la page de maintenance arrivée avec #50 est du HTML autonome servi par
  `middleware.ts`, avec la palette antd par défaut recopiée en dur (bleu `#1677ff`). Hors du périmètre du brief (elle
  ne passe pas par le thème de l'application) : laissée telle quelle, à signaler en vérification.

## Raccourcis

Chaque commentaire `shortcut:` laissé dans le code :

Aucun.

## Bilan

Thème « forêt et lime » appliqué depuis `:root` (sombre par défaut, contrastes AA testés), `Panel` pour recolorer une
zone, police de symboles auto-hébergée, couleurs de sens (résultats, podium, rareté sur une échelle de jeu, courbes
ELO), signature de l'habillage, de l'accueil, du classement, de la fiche joueur et du nouveau match, plus une série de
retours de revue (action jaune et accent framboise, texte à 14 px, pastille du menu, en-tête mobile forêt, lignes de
match sur une grille fixe, cartes de l'accueil). Branche rebasée sur `origin/dev` : lint 0 erreur, build ok, 428
tests (2 ignorés).

À regarder en priorité en vérification :

- rendus **jamais vus dans un navigateur** : sommet doré et échelle des succès, centrage des scores des lignes de
  match, cartes de l'accueil (titre jaune sur forêt), bulle du compte sur l'en-tête mobile ;
- les deux thèmes et 375 px sur les écrans à signature, focus clavier des cartes de l'accueil ;
- le brief a été amendé plusieurs fois le 22/12/2026 : contrôler les critères d'acceptation contre sa version finale ;
- la page de maintenance (`middleware.ts`) garde la palette antd par défaut ;
- avertissements de lint passés de 32 à 35 au fil de la branche : vérifier lesquels sont nouveaux.
