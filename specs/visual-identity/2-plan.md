# Plan : nouvelle identité visuelle

- **Statut** : validé (cycle des statuts : `specs/README.md`)
- **Brief** : [1-brief.md](1-brief.md)
- **Exécution** : un sous-agent par tâche (18 tâches)

**Objectif** : remplacer l'apparence par défaut d'antd par l'identité « forêt et lime » (palette, polices, formes,
couleurs de sens, rareté relative, signature des écrans phares), sans toucher aux données, aux droits ni aux parcours.

**Approche** : on part de la maquette non commitée (`src/utils/theme.ts`, `ThemeProvider.tsx`, `main.tsx`,
Fontsource), dont on garde les mécanismes et remplace la palette et les `!important`. La palette n'existe que dans
`src/utils/theme.ts`. Les composants lisent des tokens `var(--ant-*)` ou des variables `--kicker-*` posées sur `:root`.
Les zones recolorées passent par un composant `Panel` (`ConfigProvider` imbriqué). Trois lots, relus séparément dans
une seule PR : **A. socle du thème** (tâches 1 à 6), **B. couleurs de sens** (7 à 13), **C. signature des écrans**
(14 à 18).

## Contraintes globales

- Ordre des leviers (ADR 0009) : prop, token global, token de composant, styles sémantiques du `ConfigProvider`,
  `Panel`, emotion `&&`, sélecteur `.ant-*` commenté. **Aucun `!important`.**
- Aucune couleur hexadécimale hors de `src/utils/theme.ts` (sauf le SVG du fond local, qui n'utilise que
  `currentColor`). Les composants lisent `var(--ant-*)` ou `var(--kicker-*)`. En JavaScript (chart.js) :
  `theme.useToken()`.
- Valeurs du brief, à reprendre telles quelles (sombre / clair) : page `#0c1a12` / `#eef3e8`, conteneur `#13251a` /
  `#f9fbf5`, encre `#e6f2e4` / `#10291b`, texte secondaire `#9fb8a6` / `#4a6352`, positif `#b6f36a` / texte `#2f6b12`
  et fond `#b6f36a`, terracotta `#e2725b` / `#a8482a`, ambre `#f2a93b` / `#8f5400`, ambre atténué `#99742e` /
  `#aa7e3d`, éteint `#3a5243` / `#c2cec5`, début de rampe de rareté `#5f7a67` / `#7d9284` (fin de rampe = encre).
- Formes : trait 1 px, rayon 7 px, aucune ombre (ni floue ni dure). Texte JetBrains Mono 13 px ; titres Unbounded
  500-600 ; chiffres-clés Unbounded 700, `tabular-nums`.
- Contrastes : ≥ 4,5:1 pour le texte, ≥ 3:1 pour les éléments graphiques (liste exacte en tâche 2).
- Textes imposés : « Niveau n / total », « Non obtenu », « = 0 », « – ». Les places restent écrites (`1er`, `2e`…).
- Le sens ne repose jamais sur la couleur seule. Lime = positif seul, terracotta = négatif seul, ambre = sommet de
  succès seul, action = aplat d'encre.
- Règle de test du profil : chaque tâche qui crée ou modifie une logique pure ajoute son test colocalisé, avec les
  valeurs du brief, imports explicites depuis `vitest`, composants via `renderWithProviders`.
- Fichiers touchés : leurs `style={{}}`, `React.*`, `interface` et `!important` sont retirés (Q9). Les autres restent
  en dette.
- Chaque tâche se termine par `npm run lint` (0 erreur), `npm run build` (exit 0) et `npm test` (0 échec), puis un
  commit Conventional Commits.

## Décisions du plan

- **Une PR, trois lots** (écart accepté à `pull-request.md`, ~400 lignes) : la feature dépasse le seuil. L'utilisateur
  a choisi un seul brief et une seule branche, avec une PR relue lot par lot et commit par commit.
- **Jauge** : crans de rareté (`Progress steps`) et barre fine de progression vers le prochain niveau, l'une sous
  l'autre (décision ajoutée au brief).
- **Tokens non fixés par le brief** : action `colorPrimary` = encre, texte sur l'action = conteneur ; bordure de champ
  et de bouton `colorBorder` = début de rampe (`#5f7a67` 3,4:1 / `#7d9284` 3,2:1 sur le conteneur) ; bordure
  décorative `colorBorderSecondary` `#24392b` / `#d3ddd0` ; `colorInfo` et `colorWarning` = encre, car l'ambre est
  réservé au sommet ; liens en encre, soulignés au survol ; focus en encre.
- **Menu latéral et tiroir** : fond `#0c1a12` dans les deux thèmes (la teinte la plus sombre), texte `#e6f2e4`, texte
  secondaire `#9fb8a6`. En sombre, le menu a une bordure `colorBorderSecondary` pour se détacher de la page.
- **`Panel`** : deux tons, `forest` (menu, tiroir, fond plein écran, carte « Comprendre les points ») et `ink` (aplat
  d'encre de la carte « Enregistrer un nouveau match »). Il pose un `ConfigProvider` imbriqué, sans élément DOM.
- **Rampe de rareté** : interpolation sRGB entre le début de rampe et l'encre, en CSS par
  `color-mix(in srgb, …)` sur des variables `--kicker-rarity-*`. La même fonction pure (`mixHex`) sert au test de
  contraste. Pour m = N − 2 niveaux, le niveau i a la part d'encre `(i − 1) / (m − 1)`, et 1 si m = 1.
- **Courbes ELO** : rang de récence parmi les saisons éligibles, de la plus récente à la plus ancienne. Le rang 0 (lime)
  est réservé à la saison en cours ; si elle n'est pas éligible, la plus récente prend le rang 1 (encre). La courbe
  « Général » est en encre.
- **Police de symboles** : `@font-face` « Kicker Symbols » dans `src/index.css`, seul CSS global autorisé. Les
  variables `--kicker-*` restent dans le `<Global>` emotion (ADR 0009).
- **Composant symbole** : `Glyph` (pas `Symbol`, qui masquerait le global JavaScript), dans `src/components/glyph/`,
  boîte de 1,2 em. « = » passe par la même boîte, pour aligner les chiffres des lignes ▲, ▼ et « = 0 ».
- **Fond local** : un SVG inline d'un terrain de baby-foot (traits `currentColor`) sur un `Panel forest`, à la place
  de la photo. Aucun fichier image.
- **Tags sans sens de résultat** (code de match actif, saison, « Nouveau », « Dev mode ») : couleur par défaut, le texte
  porte l'information. `HistoryColumns.tsx`, jamais importé (`tech-debt.md`), est supprimé plutôt que recoloré.
- **Thème mémorisé** : clé `localStorage.theme` inchangée (le préfixe `kicker.` reste en dette) ; une valeur autre que
  `light` ou `dark` donne `dark`.

## Points de vigilance

1. Le `Panel` ne recolore que les composants antd (qui portent la classe de variables du `ConfigProvider`
   imbriqué) : un `div` stylé lisant `var(--ant-*)` dans un `Panel` garde les couleurs du parent. Les zones
   recolorées s'appuient donc sur un composant antd racine (`Card`, `Layout.Sider`, `Drawer`) (vérifié en tâches 4, 5
   et 14).
2. Les portails (tiroir, modale de détail des succès, popover de l'avatar) doivent recevoir les `--kicker-*` : posées
   sur `:root`, pas sur `.ant-app` (vérifié en tâche 3 et en conditions réelles en tâche 12).
3. Le début de rampe clair `#7d9284` ne fait que 2,95:1 sur la **page** claire : les teintes de rareté ne s'affichent
   que sur le conteneur (cartes, modale). Le test de contraste les mesure sur le conteneur (tâche 2), et la tâche 12
   ne pose aucune teinte de rareté directement sur la page.
4. Une valeur corrompue dans `localStorage.theme` (`"blue"`, `""`) ne doit pas casser l'app : elle donne le sombre
   (tâches 2 et 3).
5. Un succès avec une liste de niveaux vide ou un niveau supérieur au total ne doit pas faire planter `Progress steps`
   (`steps` ≥ 1, `percent` borné à 100) (tâches 11 et 12).

## Carte des fichiers

| Fichier                                                                                  | Action    | Responsabilité                                                              |
| ---------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------- |
| `src/utils/contrast.ts` (+ test)                                                         | créer     | ratio de contraste WCAG et mélange sRGB, purs                               |
| `src/utils/theme.ts` (+ test)                                                            | modifier  | palette, tokens, styles sémantiques, variables `--kicker-*`, tons du panneau |
| `src/context/ThemeProvider.tsx`                                                          | modifier  | thème par défaut sombre, `<Global>` `:root`, plus de thème emotion          |
| `src/emotion.d.ts`, `src/antd.css`, `src/App.css`                                        | supprimer | thème emotion non lu, CSS mort                                              |
| `src/App.tsx`, `src/main.tsx`, `src/index.css`                                           | modifier  | imports CSS, polices, `@font-face` des symboles                             |
| `src/components/panel/Panel.tsx`                                                         | créer     | `ConfigProvider` imbriqué, tons `forest` et `ink`                           |
| `src/components/sider/*`, `src/components/header/*`, `src/App.style.tsx`                 | modifier  | habillage : menu, tiroir, en-tête, fond                                     |
| `src/components/fullscreenPage/*`                                                        | modifier  | fond local à la place d'Unsplash                                            |
| `src/assets/fonts/kicker-symbols/` (`.woff2`, `OFL.txt`, `README.md`)                    | créer     | sous-ensemble de symboles, licence, source, commande                        |
| `scripts/subset-symbols.mjs`                                                             | créer     | régénération manuelle du sous-ensemble                                      |
| `src/components/glyph/Glyph.tsx`, `.style.tsx` (+ test)                                  | créer     | symbole de largeur fixe, masqué aux lecteurs d'écran                        |
| `src/constants.tsx`                                                                      | modifier  | `GLYPHS`                                                                    |
| `src/components/delta-indicator/*`                                                       | modifier  | aplats ▲ / ▼, « = 0 » aligné                                                |
| `src/components/podium-rank/PodiumRank.tsx`, `.style.tsx`, `.utils.tsx` (+ test)         | créer     | place du podium (1re, 2e, 3e, ordinaire), contours haut / bas               |
| `src/modules/mainStats/components/seasonStats/*`                                         | modifier  | colonne de rang, derniers matchs, tags, largeurs mobiles                    |
| `src/modules/duo/components/enhancedTable/EnhancedTable.utils.tsx`, `.style.tsx` (+ test) | modifier  | rang via `PodiumRank`, plus de `RankTag`                                    |
| `src/components/HistoryColumns.tsx`                                                      | supprimer | code mort aux couleurs en dur                                               |
| `src/components/seasonTag/SeasonTag.tsx`, `KickerMatchCodes.tsx`, `StatHelper*`          | modifier  | tags et cellules sur les couleurs du thème                                  |
| `src/modules/player/components/achievement-section/**`                                   | modifier  | rareté relative, crans, symboles                                            |
| `src/components/rarity-badge/RarityBadge.style.tsx`                                      | modifier  | badge teinté, helper de teinte partagé                                      |
| `src/utils/chart.ts` (+ test), `Elo/SeasonedElo.tsx`, `Elo/GlobalElo.tsx`                | modifier  | couleurs et traits des courbes par récence                                  |
| `src/modules/dashboard/components/dashboard-card/*` (+ test), `Dashboard*`               | créer / modifier | carte d'accueil au clavier, tons, sans `!important`                  |
| `src/modules/player/Player.tsx`, `Player.style.tsx`                                      | modifier  | chiffres-clés sur `Statistic`                                               |
| `src/modules/newMatch/NewMatch.style.tsx`                                                | modifier  | score en chiffres display                                                   |
| `src/modules/history/components/MatchCard.style.tsx`                                     | modifier  | `!important` retirés                                                        |
| `docs/conventions/styling.md`, `docs/architecture/styling.md`, ADR 0009, `docs/tech-debt.md` | modifier | convention, fonctionnement, statut de l'ADR, dettes résolues                |

---

## Lot A : socle du thème

### Tâche 1 : contraste et mélange de couleurs

**Fichiers** : créer `src/utils/contrast.ts`, tester `src/utils/contrast.test.ts`.

**Interfaces** :

- Fournit : `getContrastRatio(foreground: string, background: string): number` (hex `#rrggbb`, formule WCAG 2.x de
  luminance relative) ; `mixHex(from: string, to: string, ratio: number): string` (interpolation linéaire par canal
  sRGB, `ratio` borné à [0, 1], arrondi à l'entier, renvoie `#rrggbb` en minuscules, comme
  `color-mix(in srgb, to ratio, from)`).

- [ ] **Étape 1** : écrire les deux fonctions.
- [ ] **Étape 2** : tests `getContrastRatio` : `#000000`/`#ffffff` → 21 ; même couleur → 1 ; symétrique ;
  `#e6f2e4` sur `#13251a` ≈ 13,9 (à 0,1 près). Tests `mixHex` : ratio 0 → `from`, 1 → `to`, 0,5 entre
  `#000000` et `#ffffff` → `#808080` ; ratio −1 et 2 bornés.
- [ ] **Étape 3** : preuves du profil.
- [ ] **Étape 4** : commit `feat(theme): add WCAG contrast and sRGB mix helpers`.

### Tâche 2 : palette « forêt et lime » et configuration du thème

**Fichiers** : modifier `src/utils/theme.ts`, `src/utils/theme.test.ts`.

**Interfaces** :

- Utilise : `getContrastRatio`, `mixHex` (tâche 1).
- Fournit :
    - `THEME_MODES`, `ThemeMode`, `FONT_BODY`, `FONT_DISPLAY` (gardés) ; `FONT_SYMBOLS = "'Kicker Symbols'"` ;
    - `PALETTES: Record<ThemeMode, Palette>` exporté pour les tests, avec les clés : `page`, `container`, `ink`,
      `inkSecondary`, `border`, `borderSecondary`, `positive`, `positiveBg`, `positiveOn`, `negative`, `negativeOn`,
      `rarityTop`, `rarityPenultimate`, `rarityOff`, `rarityRampStart` ;
    - `SIDER_PALETTE` (`bg #0c1a12`, `ink #e6f2e4`, `inkSecondary #9fb8a6`, `border #24392b`) ;
    - `parseThemeMode(value: unknown): ThemeMode` (`'light'` → clair, tout le reste → sombre) ;
    - `getThemeConfig(mode: ThemeMode): ThemeConfig` ;
    - `PANEL_TONES = { FOREST: 'forest', INK: 'ink' } as const`, `PanelTone` ;
      `getPanelThemeConfig(tone: PanelTone, mode: ThemeMode): ThemeConfig` (tokens de fond, de texte et de bordure
      du sous-arbre ; `forest` = `SIDER_PALETTE`, `ink` = fond encre et texte conteneur du mode) ;
    - `SEMANTIC_COMPONENT_CONFIG` (gardé, styles réaccordés) ;
    - `getKickerCssVariables(mode: ThemeMode): Record<string, string>` (clés `--kicker-*`).

- [ ] **Étape 1** : palette. Valeurs du brief (contraintes globales) et décisions du plan. `positiveOn` = `#0c1a12` /
  `#10291b` ; `negativeOn` = `#0c1a12` / `#f9fbf5`.
- [ ] **Étape 2** : `getThemeConfig`. Tokens : `colorPrimary` = encre, `colorSuccess` = `positive`, `colorError` =
  `negative`, `colorInfo` et `colorWarning` = encre, `colorLink` = encre, `colorTextBase` = encre, `colorText` =
  encre, `colorTextSecondary` = `inkSecondary`, `colorBgLayout` = page, `colorBgContainer` et `colorBgElevated` =
  conteneur, `colorBorder`, `colorBorderSecondary`, `fontFamily` / `fontFamilyCode` = `FONT_BODY`, `fontSize: 13`,
  `borderRadius`, `borderRadiusSM`, `borderRadiusLG` = 7, `borderRadiusXS: 4`, `lineWidth: 1`, `lineWidthFocus: 2`,
  `boxShadow`, `boxShadowSecondary`, `boxShadowTertiary` = `'none'`, `fontWeightStrong: 600`. Composants : `Layout`
  (`siderBg` = `SIDER_PALETTE.bg`, `headerBg` = conteneur, `bodyBg` = page), `Menu` (`itemBorderRadius: 7`), `Button`
  (`primaryColor` = conteneur, ombres `'none'`, `fontWeight: 600`), `Card` (`headerFontSize: 13`), `Table`
  (`headerBg: 'transparent'`), `Segmented` (sélection en encre), `Statistic` (`contentFontSize: 28`), `Progress`
  (`remainingColor` = `borderSecondary`). Plus de `darkItem*` : le menu passe par `Panel`.
- [ ] **Étape 3** : `SEMANTIC_COMPONENT_CONFIG` : titres `h1`-`h5` en `FONT_DISPLAY` graisse 600 ; titre de modale et
  de tiroir en `FONT_DISPLAY` 600 ; étiquette (11 px, 600, `letter-spacing: 0.12em`, `text-transform: uppercase`,
  couleur `var(--ant-color-text-secondary)`) sur les titres de carte, de `Statistic` et les cellules d'en-tête de
  tableau ; contenu de `Statistic` en `FONT_DISPLAY` 700 `tabular-nums`.
- [ ] **Étape 4** : `getKickerCssVariables` renvoie `--kicker-positive`, `--kicker-positive-bg`,
  `--kicker-positive-on`, `--kicker-negative`, `--kicker-negative-on`, `--kicker-rarity-top`,
  `--kicker-rarity-penultimate`, `--kicker-rarity-off`, `--kicker-rarity-ramp-start`, `--kicker-rarity-ramp-end`
  (= encre), `--kicker-font-display`, `--kicker-font-symbols`. Plus aucune variable `--kicker-tag-*` ni
  `--kicker-panel-*`.
- [ ] **Étape 5** : tests (remplacent ceux de la maquette) :
    - `getThemeConfig` : algorithme sombre / par défaut ; `cssVar` défini ; `fontFamily` = `FONT_BODY` ;
      `fontSize` 13 ; rayons 7 ; ombres `'none'` ; mêmes clés de `token` dans les deux modes ;
    - `getKickerCssVariables` : mêmes clés dans les deux modes, aucune clé `--kicker-tag-` ;
    - `parseThemeMode` : `'light'` → `light` ; `'dark'`, `undefined`, `null`, `''`, `'blue'` → `dark` ;
    - `contrast (text, ≥ 4.5)` en `it.each` sur les deux modes : encre et texte secondaire sur page et conteneur ;
      conteneur sur encre (action et 1re place) ; `positiveOn` sur `positiveBg` ; `positive` sur conteneur ;
      `negative` sur conteneur ; `negativeOn` sur `negative` ; encre et texte secondaire du menu sur
      `SIDER_PALETTE.bg` ; « Non obtenu » = `inkSecondary` sur conteneur ;
    - `contrast (graphics, ≥ 3)` : encre sur conteneur (contours du podium, focus, courbe précédente) ;
      `positive` et `negative` sur conteneur (contours haut et bas, courbe en cours) ; `border` sur conteneur ;
      `rarityTop`, `rarityPenultimate`, `rarityRampStart` sur conteneur ; pour N = 11, chaque teinte
      `mixHex(rarityRampStart, ink, (i − 1) / 8)` (i = 1 à 9) sur conteneur, à contraste strictement croissant ;
    - `getPanelThemeConfig` : pour chaque ton et chaque mode, texte sur fond ≥ 4,5.
- [ ] **Étape 6** : preuves du profil.
- [ ] **Étape 7** : commit `feat(theme): define the forest and lime palette`.

### Tâche 3 : fournisseur de thème, polices et nettoyage

**Fichiers** : modifier `src/context/ThemeProvider.tsx`, `src/main.tsx`, `src/App.tsx`, `docs/conventions/styling.md`,
`docs/architecture/styling.md`, `docs/decisions/0009-identite-visuelle-par-configuration-antd.md`,
`docs/tech-debt.md` ; supprimer `src/emotion.d.ts`, `src/antd.css`, `src/App.css`.

**Interfaces** :

- Utilise : `parseThemeMode`, `getThemeConfig`, `getKickerCssVariables`, `SEMANTIC_COMPONENT_CONFIG` (tâche 2).
- Fournit : `useAntdTheme(): { isDarkTheme: boolean; mode: ThemeMode; toggleTheme: (mode: ThemeMode) => void }`.

- [ ] **Étape 1** : `ThemeProvider` : état initial `parseThemeMode(localStorage.theme)` ; `<Global styles={{ ':root':
  getKickerCssVariables(mode) }} />` d'`@emotion/react` ; `ConfigProvider theme={getThemeConfig(mode)}
  {...SEMANTIC_COMPONENT_CONFIG}` ; plus de prop `app`/`tag` ni d'`EmotionThemeProvider`.
- [ ] **Étape 2** : `main.tsx` garde les imports Fontsource (`jetbrains-mono`, `unbounded`) et
  `ChartJS.defaults.font.family = FONT_BODY`. Retirer `import './App.css'` d'`App.tsx`. Supprimer les trois fichiers.
- [ ] **Étape 3** : doc. `conventions/styling.md` : ordre des sept leviers, palette réservée à `src/utils/theme.ts`,
  exception `<Global>` `:root` limitée aux variables, `@font-face` des symboles dans `index.css`, ligne « Couleur
  métier » réécrite (`getKickerCssVariables`). `architecture/styling.md` : section Thème réécrite (sombre par défaut,
  `:root`, styles sémantiques, plus de thème emotion). ADR 0009 : statut `Accepté`. `tech-debt.md` : retirer les
  lignes « fichiers inutiles » (`antd.css`, `App.css`) et « thème emotion fourni mais jamais lu », et
  `ThemeProvider` des lignes `React.*` et `interface`.
- [ ] **Étape 4** : vérifier qu'aucun fichier ne lit `--kicker-tag-` ni `--kicker-panel-` hors de ceux que les tâches
  10 et 14 réécrivent (`EnhancedTable.style.tsx`, `Dashboard.style.tsx`) ; preuves du profil.
- [ ] **Étape 5** : commit `feat(theme): apply the theme from :root with dark as default`.

### Tâche 4 : composant `Panel`

**Fichiers** : créer `src/components/panel/Panel.tsx` ; modifier `docs/conventions/styling.md`.

**Interfaces** :

- Utilise : `getPanelThemeConfig`, `PanelTone` (tâche 2), `useAntdTheme` (tâche 3).
- Fournit : `Panel` : `type PanelProps = { tone: PanelTone; children: ReactNode }`. Rend
  `<ConfigProvider theme={getPanelThemeConfig(tone, mode)}>` seul, sans élément DOM.

- [ ] **Étape 1** : écrire `Panel`.
- [ ] **Étape 2** : convention : levier 5, avec l'avertissement du point de vigilance 1 (la racine recolorée est un
  composant antd).
- [ ] **Étape 3** : preuves du profil ; commit `feat(theme): add a Panel to recolour a zone`.

### Tâche 5 : habillage (menu, tiroir, en-tête, fond)

**Fichiers** : modifier `src/components/sider/Sider.tsx`, `Sider.style.tsx`, `src/components/header/Header.tsx`,
`Header.style.tsx`, `src/App.style.tsx`, `docs/tech-debt.md`.

**Interfaces** : utilise `Panel`, `PANEL_TONES.FOREST` (tâches 2 et 4).

- [ ] **Étape 1** : `Sider` enveloppé dans `<Panel tone="forest">`, `Menu` en thème clair (les tokens du panneau
  donnent le fond forêt). Item actif : tokens `Menu` `itemSelectedBg: 'transparent'`, `itemSelectedColor` = encre du
  panneau, `activeBarBorderWidth: 3` (barre pâle) ; graisse 600 de l'item actif par emotion `&&` commentée. Les trois
  `style={{}}` de `Sider.tsx` passent dans `Sider.style.tsx` (`SiderContent`, `SiderMenuArea`, `SiderToggleButton`).
  En sombre, bordure 1 px `var(--ant-color-border-secondary)`.
- [ ] **Étape 2** : tiroir mobile : `<Panel tone="forest"><Drawer …/></Panel>` ; `StyledMenu` sans `!important`
  (fond et bordure par tokens `Menu` du panneau). Le `style={{ width: '100%' }}` du `Flex` d'en-tête devient
  `FlexFullWidth`. Les tags « Dev mode » et « Current live! » passent en couleur par défaut (libellés inchangés).
- [ ] **Étape 3** : `App.style.tsx` : retirer la trame de points ajoutée par la maquette ; garder la bordure 1 px
  `var(--ant-color-border-secondary)` du contenu.
- [ ] **Étape 4** : `tech-debt.md` : ôter `Header.style` du décompte des `!important`.
- [ ] **Étape 5** : preuves du profil ; commit `style(shell): dress the sider, drawer and header`.

### Tâche 6 : fond local des pages plein écran

**Fichiers** : modifier `src/components/fullscreenPage/FullscreenPage.tsx`, `FullscreenPage.style.tsx`,
`docs/tech-debt.md`.

**Interfaces** : utilise `Panel` (tâche 4).

- [ ] **Étape 1** : `ImageWrapper` (Unsplash) remplacé par `FullscreenPageBackdrop`, un `Card` antd
  (`variant="borderless"`, rayon 0) dans un `<Panel tone="forest">` : la racine recolorée est un composant antd (point
  de vigilance 1). Il contient un SVG inline de terrain de baby-foot (contour, ligne médiane, rond central, deux buts),
  traits `currentColor` à `var(--ant-color-border)`, `aria-hidden`. Même place et même largeur que l'image
  (`flex: 2`).
- [ ] **Étape 2** : `FullscreenPage` : `type FullscreenPageProps = { children: ReactNode }`, imports nommés depuis
  `react`, extensions et Prettier ; `GlobalWrapper` renommé `FullscreenPageWrapper` (et les autres composants stylés
  du fichier au format `FullscreenPage<Rôle>`).
- [ ] **Étape 3** : `tech-debt.md` : retirer `FullscreenPage` des lignes `React.*` et « imports sans extension ».
- [ ] **Étape 4** : `grep -rn "unsplash" src` → aucun résultat ; preuves du profil.
- [ ] **Étape 5** : commit `style(fullscreen): replace the Unsplash photo with a local backdrop`.

## Lot B : couleurs de sens

### Tâche 7 : police de symboles et composant `Glyph`

**Fichiers** : créer `src/assets/fonts/kicker-symbols/kicker-symbols.woff2`, `OFL.txt`, `README.md`,
`scripts/subset-symbols.mjs`, `src/components/glyph/Glyph.tsx`, `Glyph.style.tsx`, tester `Glyph.test.tsx` ;
modifier `src/index.css`, `src/constants.tsx`, `package.json`, `package-lock.json`.

**Interfaces** :

- Fournit : `GLYPHS = { NONE: '◇', LOW: '◈', HIGH: '◆', PENULTIMATE: '❖', TOP: '✦', UP: '▲', DOWN: '▼', EQUAL: '=' }
  as const` et `type GlyphChar = (typeof GLYPHS)[keyof typeof GLYPHS]` dans `src/constants.tsx` ; `Glyph` :
  `type GlyphProps = { glyph: GlyphChar }`, rend `<GlyphWrapper aria-hidden="true">{glyph}</GlyphWrapper>`.

- [ ] **Étape 1** : `npm i -D subset-font` (BSD-3-Clause). `scripts/subset-symbols.mjs <chemin du TTF>` écrit le
  woff2 avec les seuls caractères `◇◈◆❖✦▲▼`. Aucun script `package.json` ne l'appelle.
- [ ] **Étape 2** : générer le woff2 depuis Noto Sans Symbols 2 Regular **2.008** (`notofonts/symbols`). `OFL.txt` =
  licence OFL 1.1 avec « Copyright 2022 The Noto Project Authors (https://github.com/notofonts/symbols) ».
  `README.md` : source et URL, version, caractères, nom de famille CSS, commande de régénération.
- [ ] **Étape 3** : `src/index.css` : `@font-face { font-family: 'Kicker Symbols'; src:
  url('./assets/fonts/kicker-symbols/kicker-symbols.woff2') format('woff2'); font-display: block;
  unicode-range: U+25B2, U+25BC, U+25C6-25C8, U+2756, U+2726; }` (commentaire : seule déclaration de police globale).
- [ ] **Étape 4** : `GlyphWrapper` : `display: inline-block`, `width: 1.2em`, `text-align: center`,
  `font-family: var(--kicker-font-symbols), var(--ant-font-family)`, `line-height: 1`.
- [ ] **Étape 5** : test `Glyph` : `it.each` sur les 8 valeurs de `GLYPHS` → `getByText(glyphe)` existe et a
  `aria-hidden="true"`.
- [ ] **Étape 6** : preuves du profil ; `npm run build` → le woff2 est dans `dist/assets` ;
  commit `feat(glyph): self-host the symbol subset and add a fixed-width Glyph`.

### Tâche 8 : résultats ▲ / ▼ (variations et derniers matchs)

**Fichiers** : modifier `src/components/delta-indicator/DeltaIndicator.tsx`, créer `DeltaIndicator.style.tsx`,
modifier `DeltaIndicator.test.tsx`, `src/modules/mainStats/components/seasonStats/SeasonStats.tsx`,
`SeasonStats.style.tsx`.

**Interfaces** : utilise `Glyph`, `GLYPHS` (tâche 7). Fournit `DeltaIndicatorChip` (prop filtrée
`tone: 'positive' | 'negative' | 'neutral'`).

- [ ] **Étape 1** : `DeltaIndicator` : `null` → « – » secondaire (inchangé) ; `0` → puce neutre `Glyph EQUAL` + `0`
  (texte « = 0 » conservé) ; positif → puce `positive` (fond `--kicker-positive-bg`, texte `--kicker-positive-on`)
  `Glyph UP` + valeur ; négatif → puce `negative` (fond `--kicker-negative`, texte `--kicker-negative-on`)
  `Glyph DOWN` + valeur absolue. Mêmes marges internes pour les trois puces. Plus de FontAwesome.
- [ ] **Étape 2** : `SeasonStats`, colonne « Dernier matches » (les deux tableaux) : chaque `Badge` vert / rouge à
  opacité devient une puce `Glyph UP` sur `--kicker-positive-bg` ou `Glyph DOWN` sur `--kicker-negative`, sans
  opacité, avec `aria-label` « Victoire » / « Défaite » sur la puce. Composant stylé `SeasonStatsResultChip`.
- [ ] **Étape 3** : test `DeltaIndicator` réécrit : `it.each` `[5, '▲', '5'] [-3, '▼', '3'] [0, '=', '0']` → glyphe
  et valeur rendus ; `null` → « – » ; le glyphe a `aria-hidden`.
- [ ] **Étape 4** : preuves du profil ; commit `style(results): show wins and losses as lime and terracotta chips`.

### Tâche 9 : tags et cellules sur les couleurs du thème

**Fichiers** : supprimer `src/components/HistoryColumns.tsx` ; modifier `src/components/seasonTag/SeasonTag.tsx`,
`src/modules/kickerMatchCodes/KickerMatchCodes.tsx`, `SeasonStats.tsx`, `src/modules/statHelper/StatHelper.tsx`,
`StatHelper.style.tsx`, `docs/tech-debt.md`.

- [ ] **Étape 1** : `SeasonTag` : plus de couleur par trimestre (tag contour par défaut) ; `type SeasonTagProps`, le
  `style={{}}` passe dans un `SeasonTag.style.tsx` (`SeasonTagTag`).
- [ ] **Étape 2** : `KickerMatchCodes` : code actif en `Tag` plein par défaut, inactif en `Tag` contour ; libellés
  inchangés. `SeasonStats` : tag « Nouveau » sans `color="processing"`.
- [ ] **Étape 3** : `StatHelper` : tags `green` / `red` → `color="success"` / `color="error"`. `ValueCell` :
  `color-mix(in srgb, var(--kicker-positive|--kicker-negative) <p>%, transparent)` selon `isGain`, avec
  p = `round((value + 0.05) × 80)` (même progression qu'aujourd'hui) ; `#444444` → `var(--ant-color-border)`.
- [ ] **Étape 4** : supprimer `HistoryColumns.tsx`. `tech-debt.md` : retirer `HistoryColumns.tsx` du code mort, et
  `SeasonStats`, `KickerMatchCodes`, `StatHelper.style.tsx`, `ValueCell` de la ligne « couleurs en dur » (supprimer
  la ligne si elle est vide).
- [ ] **Étape 5** : `grep -rnE "'(green|red|blue|geekblue|purple|magenta)'|hsla|rgba\(|#[0-9a-fA-F]{3,6}\b" src
  --include=*.tsx` → aucun résultat hors `src/utils/theme.ts` et des fichiers de test ; preuves du profil.
- [ ] **Étape 6** : commit `style(tags): use theme colours for tags and stat cells`.

### Tâche 10 : podium et haut / bas de classement

**Fichiers** : créer `src/components/podium-rank/PodiumRank.tsx`, `PodiumRank.style.tsx`, `PodiumRank.utils.tsx`,
tester `PodiumRank.utils.test.tsx` ; modifier `SeasonStats.tsx`,
`src/modules/duo/components/enhancedTable/EnhancedTable.utils.tsx`, `EnhancedTable.style.tsx`,
`EnhancedTable.utils.test.tsx`.

**Interfaces** :

- Fournit : `PODIUM_TONES = { FIRST: 'first', SECOND: 'second', THIRD: 'third', NONE: 'none' } as const`,
  `PodiumTone` ; `getPodiumTone(rank: number): PodiumTone` ; `PodiumRank` :
  `type PodiumRankProps = { rank: number; label: string; boundary?: 'top' | 'bottom' }`.

- [ ] **Étape 1** : `getPodiumTone` : 1 → `first`, 2 → `second`, 3 → `third`, tout autre entier (0, 4, négatif) →
  `none`.
- [ ] **Étape 2** : `PodiumRank` affiche toujours `label` en `var(--kicker-font-display)` `tabular-nums`, dans une boîte
  de même largeur pour tous les tons : `first` = fond encre, texte conteneur ; `second` = contour 1 px plein encre ;
  `third` = contour 1 px pointillé encre ; `none` = chiffre seul ; `boundary` (si `none`) = contour 1 px
  `--kicker-positive` (`top`) ou `--kicker-negative` (`bottom`), sans flèche.
- [ ] **Étape 3** : `SeasonStats`, colonne `rank` : `<PodiumRank rank={rank} label={String(rank)} />`. Duo :
  `renderRank` rend `<PodiumRank rank={rank} label={formatFrenchOrdinalRank(rank)} boundary={…} />` ; supprimer
  `podiumTagTones`, `RankTag` et `RankTone`.
- [ ] **Étape 4** : tests : `getPodiumTone` en `it.each` (1, 2, 3, 4, 0, −1) ; `renderRank` (nouveau `describe`) :
  ex æquo (deux lignes de rang 2) → même ton ; valeur ≥ `top` hors podium → `boundary` `top` ; valeur ≤ `bottom` →
  `bottom` ; podium prioritaire sur `top`.
- [ ] **Étape 5** : preuves du profil ; commit `feat(ranking): render podium places in ink and top or bottom outlines`.

### Tâche 11 : rareté relative (logique)

**Fichiers** : modifier `src/modules/player/components/achievement-section/AchievementSection.utils.tsx`,
`AchievementSection.utils.test.tsx`.

**Interfaces** :

- Utilise : `GLYPHS`, `GlyphChar` (tâche 7).
- Fournit :
    - `type RarityTier = 'none' | 'low' | 'high' | 'penultimate' | 'top'` ;
    - `type Rarity = { tier: RarityTier; glyph: GlyphChar; steps: number; total: number; inkRatio: number | null }`
      (`inkRatio` seulement pour `low` et `high`) ;
    - `getRarity(level: number, total: number): Rarity` ;
    - `getRarityColor(rarity: Rarity): string` : `none` → `var(--kicker-rarity-off)`, `top` →
      `var(--kicker-rarity-top)`, `penultimate` → `var(--kicker-rarity-penultimate)`, sinon
      `color-mix(in srgb, var(--kicker-rarity-ramp-end) <inkRatio × 100>%, var(--kicker-rarity-ramp-start))` ;
    - `AchievementView` : `rarityColor` et `barColor` remplacés par `rarity: Rarity` et `rarityColor: string` ; chaque
      `AchievementLevelView` gagne `rarity: Rarity` (rendu du niveau i s'il est atteint, sinon `getRarity(0, total)`).

- [ ] **Étape 1** : règles de `getRarity` (brief) : `level ≤ 0` → `none`, `◇`, 0 cran ; `level ≥ total` (et
  `total ≥ 1`, ou `total = 0` avec `level > 0`) → `top`, `✦`, `steps = max(total, 1)` ; `level = total − 1` (avec
  `total ≥ 2`) → `penultimate`, `❖` ; sinon m = total − 2, groupe bas `◈` = niveaux 1 à `round(2m / 3)`, groupe haut
  `◆` = le reste ; `steps = level` ; `total` renvoyé = `max(total, 1)`.
- [ ] **Étape 2** : tests `getRarity` en table (`it.each`) pour 1, 2, 3, 5, 6, 7, 9 et 11 niveaux, avec les groupes du
  brief (1 → sommet seul ; 2 → avant-dernier, sommet ; 3 → 1, —, 2, 3 ; 5 → 1-2, 3, 4, 5 ; 6 → 1-3, 4, 5, 6 ;
  7 → 1-3, 4-5, 6, 7 ; 9 → 1-5, 6-7, 8, 9 ; 11 → 1-6, 7-9, 10, 11). Pour chaque total : un seul `top` (le dernier), au
  plus un `penultimate`, groupes contigus, `steps === level`, `inkRatio` strictement croissant de 1 à N − 2, couples
  (`getRarityColor`, `steps`) tous distincts ; niveau 0 → `none`, `◇`, 0 cran ; niveau 12 sur 11 → `top` ; total 0 →
  pas d'exception, `steps ≥ 1` quand `level > 0`.
- [ ] **Étape 3** : réécrire les tests de `getRarityColor` et de `toAchievementViews` qui lisaient `var(--ant-green)`.
- [ ] **Étape 4** : preuves du profil ; commit `feat(achievement): compute rarity relative to the level count`.

### Tâche 12 : rareté relative (rendu)

**Fichiers** : modifier `achievement-card/AchievementCard.tsx`, `.style.tsx`, `.skeleton.tsx`, `.test.tsx`,
`achievement-detail/AchievementDetail.tsx`, `.style.tsx`, `src/components/rarity-badge/RarityBadge.style.tsx`,
`docs/conventions/styling.md`, `docs/tech-debt.md`.

**Interfaces** : utilise `Rarity`, `getRarityColor` (tâche 11), `Glyph` (tâche 7). Fournit dans
`RarityBadge.style.tsx` : `getRarityTint(color: string, percent: number): string`
(`color-mix(in srgb, <color> <percent>%, var(--ant-color-bg-container))`).

- [ ] **Étape 1** : carte : le badge affiche `<Glyph glyph={rarity.glyph} />` suivi du texte `levelText` (lu par les
  lecteurs d'écran). Sous le contenu : jauge à crans `<Progress steps={rarity.total} percent={rarity.steps /
  rarity.total × 100} strokeColor={rarityColor} showInfo={false} size="small" />`, toujours rendue ; en dessous, la
  barre fine de progression existante (`percent`), seulement quand `percent !== null`, couleur
  `var(--ant-color-text-secondary)`. Teinte de fond et bordure via `getRarityTint`. Le squelette ajoute une jauge à
  crans vide.
- [ ] **Étape 2** : fenêtre de détail : même jauge et même badge ; chaque marqueur de niveau affiche
  `<Glyph glyph={level.rarity.glyph} />` teinté par `getRarityColor(level.rarity)`.
- [ ] **Étape 3** : aucune teinte de rareté posée sur `--ant-color-bg-layout` (point de vigilance 3) ; aucun lime,
  terracotta ni aplat d'encre dans les succès.
- [ ] **Étape 4** : test `AchievementCard` : un succès au niveau 7 / 7 → glyphe `✦` masqué (`aria-hidden`), texte
  « Niveau 7 / 7 » visible, 7 crans pleins ; niveau 0 → `◇`, « Non obtenu », 0 cran plein (compter les éléments
  `.ant-progress-steps-item-active` est admis ici, aucun rôle ne les expose).
- [ ] **Étape 5** : doc : `styling.md`, « Fichiers clés » de `RarityBadge` (helper de teinte) ; `tech-debt.md` :
  retirer la ligne « teinte de rareté recopiée ».
- [ ] **Étape 6** : `grep -rnE "--ant-(green|blue|purple|magenta|red|gold)|gold|silver|bronze" src` → aucun résultat
  hors tests ; preuves du profil.
- [ ] **Étape 7** : commit `style(achievement): show rarity with ink ramp, steps and diamond glyphs`.

### Tâche 13 : couleurs et traits des courbes ELO

**Fichiers** : modifier `src/utils/chart.ts`, créer `src/utils/chart.test.ts`, modifier
`src/modules/player/components/Elo/SeasonedElo.tsx`, `Elo/GlobalElo.tsx`.

**Interfaces** :

- Fournit :
    - `type ChartSeriesColors = { current: string; ink: string; background: string }` (couleurs résolues, lues par
      `theme.useToken()` : `colorSuccess`, `colorText`, `colorBgContainer`) ;
    - `type SeriesStyle = { borderColor: string; borderDash: number[]; fillColor: string }` ;
    - `getSeasonSeriesStyle(recencyIndex: number, colors: ChartSeriesColors): SeriesStyle` ;
    - `getSeasonRecencyIndexes(seasons: { year: number; quarter: number }[], current: { year: number; quarter: number
      }): number[]` (un index par saison, dans l'ordre reçu ; décision du plan sur le rang 0).
- [ ] **Étape 1** : `getSeasonSeriesStyle` : index 0 → `current`, trait plein ; index ≥ 1 → encre. Pour 1 ≤ i ≤ 7 :
  intensité `mixHex(background, ink, 1 − 0,2 × floor((i − 1) / 3))` et trait `[[], [6, 4], [2, 3]][(i − 1) % 3]`, soit
  7 combinaisons uniques ; au-delà, `i` reboucle sur `((i − 1) % 7) + 1`. `fillColor` = `borderColor` suivi de
  `26` (alpha hexadécimal, 15 %) pour l'index 0, `'transparent'` sinon. Supprimer `getHue`, `getBackgroundColor`, `getBorderColor`.
- [ ] **Étape 2** : `SeasonedElo` : chaque série d'une saison (performance, min, max, quartiles) prend la couleur de
  sa saison ; min et max gardent leur pointillé `[2, 5]` ; l'aire des quartiles prend la couleur de la saison suivie de `1a`
  (10 %). `GlobalElo` : courbe « Général » en encre pleine, remplissage encre suivi de `26`.
- [ ] **Étape 3** : tests `getSeasonSeriesStyle` : index 0 → `current` ; index 1 → encre, trait plein ; index 0 à 7
  → couples (couleur, trait) tous distincts ; index 8 = index 1 ; avec les couleurs de `PALETTES` des deux modes,
  chaque couleur d'index 0 à 7 a un contraste ≥ 3 sur le conteneur. Tests `getSeasonRecencyIndexes` : saison en cours
  présente → 0 ; absente → la plus récente vaut 1 ; ordre reçu conservé.
- [ ] **Étape 4** : `grep -rn "hsla" src` → aucun résultat ; preuves du profil.
- [ ] **Étape 5** : commit `feat(chart): colour ELO curves by season recency`.

## Lot C : signature des écrans

### Tâche 14 : accueil

**Fichiers** : créer `src/modules/dashboard/components/dashboard-card/DashboardCard.tsx`, `DashboardCard.style.tsx`,
tester `DashboardCard.test.tsx` ; modifier `src/modules/dashboard/Dashboard.tsx`, `Dashboard.style.tsx`,
`components/RankingSummaryCard.tsx`, `components/HistorySummaryCard.tsx`, `docs/tech-debt.md`.

**Interfaces** :

- Utilise : `Panel` (tâche 4).
- Fournit : `DashboardCard` : `type DashboardCardProps = { tone?: 'ink' | 'forest'; disabled?: boolean; flex?: number;
  onActivate?: () => void; children: ReactNode }`.

- [ ] **Étape 1** : `DashboardCard` : `Card` dans `<Panel tone>` quand `tone` est donné ; `role="button"`,
  `tabIndex={disabled ? -1 : 0}`, `aria-disabled`, `onClick` et `onKeyDown` (Entrée et Espace, `preventDefault` pour
  Espace) appellent `onActivate` sauf si `disabled`. Focus visible : `&&:focus-visible { outline:
  var(--ant-line-width-focus) solid var(--ant-color-primary); outline-offset: 2px }`. Désactivée : `cursor:
  not-allowed`, bordure pointillée, opacité 0,55. Survol : `border-color: var(--ant-color-text)`.
- [ ] **Étape 2** : `Dashboard` : « Enregistrer un nouveau match » en `tone="ink"`, « Comprendre les points » en
  `tone="forest"`, résumés sans ton. Supprimer `dashboardCardTypeStyles`, `HoverableDashboardCard`, les
  `!important` et les `style={{}}` de `Dashboard.tsx` ; renommer `CardContent` → `DashboardCardContent`,
  `IconWrapper` → `DashboardIconWrapper` (fond `var(--ant-color-bg-container)`, texte `var(--ant-color-text)`).
- [ ] **Étape 3** : tests `DashboardCard` : atteinte par `user.tab()` ; Entrée puis Espace appellent `onActivate`
  deux fois ; clic aussi ; `disabled` → pas d'appel et `aria-disabled="true"`.
- [ ] **Étape 4** : `tech-debt.md` : ôter `Dashboard.style` du décompte des `!important`.
- [ ] **Étape 5** : preuves du profil ; commit `style(dashboard): ink and forest cards reachable by keyboard`.

### Tâche 15 : fiche joueur

**Fichiers** : modifier `src/modules/player/Player.tsx`, `Player.style.tsx`.

- [ ] **Étape 1** : cartes « % Victoire » et « ELO actuel » : titre par la prop `title` de `Card` (étiquette du
  thème) ; chaque valeur en `<Statistic title="Général" value={…} />` et `<Statistic title="Saison" value={…} />`,
  mêmes valeurs qu'aujourd'hui (`allTimeSummary`, `seasonSummary`).
- [ ] **Étape 2** : `SmallCardStatNoBorder` sans `!important` (`variant="borderless"` suffit avec
  `boxShadowTertiary: 'none'`) ; les `style={{}}` de `Player.tsx` passent dans `Player.style.tsx`
  (`PlayerMainColumn`, `PlayerSideColumn`, `PlayerStatColumn`, filtrage `isMobile` par `shouldForwardProp`).
- [ ] **Étape 3** : preuves du profil ; commit `style(player): key figures on Statistic`.

### Tâche 16 : nouveau match

**Fichiers** : modifier `src/modules/newMatch/NewMatch.style.tsx`, `components/matchForm/MatchForm.tsx`.

- [ ] **Étape 1** : boutons de score (`Radio.Button` 0 à 10) en `var(--kicker-font-display)` 700 `tabular-nums` par
  emotion `&&` sur le groupe ; renommer `RadioGroupStyled` → `NewMatchScoreRadioGroup`, `WrapperTeamSelection` →
  `NewMatchTeamPanel`, `FlexScoreWrapper` → `NewMatchScoreRow`.
- [ ] **Étape 2** : preuves du profil ; commit `style(new-match): show scores in display digits`.

### Tâche 17 : classement et tableaux sur mobile

**Fichiers** : modifier `SeasonStats.tsx`, `SeasonStats.style.tsx`, `src/modules/duo/DuoStatTables.tsx` si
besoin, `src/modules/history/components/MatchCard.style.tsx`, `docs/tech-debt.md`.

- [ ] **Étape 1** : `SeasonStats` : `style={{ width: '100%' }}` remplacé par un composant stylé ; colonnes masquées
  ou resserrées sous `md` (`responsive: ['md']` sur « Nb. match », « Victoire », « Défaite ») et `scroll={{ x:
  'max-content' }}` en dernier recours ; colonne ELO en `var(--kicker-font-display)` `tabular-nums`.
- [ ] **Étape 2** : `MatchCard.style.tsx` : `!important` remplacés par `&&` ; rayon en dur → `var(--ant-border-radius)`.
- [ ] **Étape 3** : `tech-debt.md` : ôter `MatchCard.style` et `Player.style` du décompte des `!important` (la ligne
  disparaît si elle est vide).
- [ ] **Étape 4** : `grep -rn "!important" src` → aucun résultat ; preuves du profil.
- [ ] **Étape 5** : commit `style(ranking): fit ranking tables on mobile`.

### Tâche 18 : revue des autres écrans et des états

**Fichiers** : selon les défauts trouvés (au plus un correctif de style par écran) ; `docs/tech-debt.md`.

- [ ] **Étape 1** : `make dev`, parcourir les 14 routes en sombre, en clair et à 375 px : historique, duo,
  mathématiques, saisie publique, admin, 404, connexion, déconnexion, invitation. Corriger seulement les défauts
  flagrants (texte illisible, bleu antd, débordement), par tokens.
- [ ] **Étape 2** : provoquer chargement, vide et erreur là où c'est possible (fiche joueur avec un id inconnu,
  saison sans statistiques) : `Skeleton`, `Empty` et `Result` lisibles.
- [ ] **Étape 3** : noter dans `tech-debt.md` tout défaut vu mais hors périmètre.
- [ ] **Étape 4** : preuves du profil ; commit `style(app): fix flagrant defects on inherited screens`.
