# Thème, style et rendu

Comment le thème clair/sombre est appliqué, comment le style est écrit, et quelles librairies servent aux icônes,
graphiques et dates.

## Fichiers clés

- `src/utils/theme.ts` : palette des deux thèmes, `getThemeConfig`, `SEMANTIC_COMPONENT_CONFIG`,
  `getKickerCssVariables`, polices (`FONT_BODY`, `FONT_DISPLAY`, `FONT_SYMBOLS`), `parseThemeMode`.
- `src/context/ThemeProvider.tsx` : `ConfigProvider` antd, `<Global>` des variables `--kicker-*`, `AntdApp`, hook
  `useAntdTheme()`.
- `src/App.style.tsx` : layout global et primitive `FlexFullWidth`.
- `src/components/typography/Typography.style.tsx` : `TitleWithoutMargin`, `LinkTypographyStyled`.
- `src/index.css` : reset du `body` (seul fichier CSS du projet).
- `src/utils/chart.ts` : helpers chart.js ; `src/main.tsx` : polices Fontsource, enregistrement des modules chart.js
  et police par défaut des graphiques.

## Thème

- **Mode** : `ThemeProvider` lit `localStorage.theme` avec `parseThemeMode` : `'light'` donne le clair, toute autre
  valeur (absente, vide, corrompue) donne le **sombre, thème par défaut**. `useAntdTheme()` expose
  `{ isDarkTheme, mode, toggleTheme }` ; le sélecteur est `header/components/themeSwitcher`.
- **Tokens antd** : `ConfigProvider theme={getThemeConfig(mode)}` choisit l'algorithme (sombre ou par défaut) et
  surcharge les tokens globaux (couleurs « forêt et lime » avec action jaune (aplat seulement en clair) et accent framboise, police JetBrains Mono 14 px, rayon 7 px, trait 1 px,
  aucune ombre) et des tokens de composant (`Layout`, `Menu`, `Button`…). `cssVar` est actif : les tokens sont lus
  en variables CSS (`--ant-color-bg-container`, `--ant-border-radius-lg`…).
- **Surface forêt** (menu, en-tête mobile, pages plein écran…) : elle a sa propre palette, `SIDER_PALETTES`, sombre dans
  les deux thèmes et un peu plus claire en thème clair, où la page claire autour la fait paraître plus sombre.
- **Styles sémantiques** : `SEMANTIC_COMPONENT_CONFIG` est étalé sur le même `ConfigProvider`. Il met les titres
  (`h1`-`h5`, modale, tiroir, `Result`) en Unbounded, les titres de carte, de `Statistic` et les en-têtes de tableau en
  étiquette (petites capitales espacées), et les valeurs de `Statistic` en chiffres Unbounded `tabular-nums`.
- **Variables du projet** : `getKickerCssVariables(mode)` est posé sur `:root` par un `<Global>` emotion
  (`--kicker-positive`, `--kicker-negative`, `--kicker-rarity-*`, `--kicker-player-zone-*`, `--kicker-font-display`, `--kicker-font-symbols`…).
  Sur `:root`, elles atteignent aussi les portails (modales, tiroirs, popovers), rendus hors de `.ant-app`.
- **Polices** : JetBrains Mono et Unbounded sont auto-hébergées via Fontsource (`@fontsource-variable/*`, licence
  OFL 1.1), importées dans `main.tsx`. chart.js reçoit `FONT_BODY` comme police par défaut.
- `<AntdApp>` fournit le contexte de `App.useApp()` (`message`, `modal`, `notification`).
- **Pas de thème emotion** : aucun `ThemeProvider` emotion. Un composant stylé lit `var(--ant-*)` ou
  `var(--kicker-*)`, jamais `props.theme`.

## Écrire du style

On utilise `styled` de `@emotion/styled`, le plus souvent pour habiller un composant antd. Les couleurs et rayons
viennent des variables CSS antd :

```ts
export const StyledMainContent = styled.div<{ ismobile: boolean }>`
    background-color: var(--ant-color-bg-container);
    border-radius: var(--ant-border-radius-lg);
`;
```

- **Surcharger un style antd** : doubler le sélecteur avec `&& { … }` pour gagner en spécificité, par exemple dans
  `TitleWithoutMargin`.
- **Lire un token en JavaScript** (cas de chart.js) : `const { token } = theme.useToken();`, utilisé par
  `EloEvolution`, `GlobalElo` et `SeasonedElo`.
- **Primitives partagées** :
    - `FlexFullWidth` : `Flex` en `width: 100%`, racine habituelle d'une page ;
    - `TitleWithoutMargin` : titre de page (`Title level={2}` sans marge).

Les règles à suivre (nommage, interdiction du style inline, couleurs) sont dans
[../conventions/styling.md](../conventions/styling.md).

## Responsive

- Les composants lisent le breakpoint antd, sans media query de largeur sauf `@media (max-width: 359px)`, pour les plus
  petits téléphones :
    ```ts
    const screens = useBreakpoint();
    const isMobile = !screens.md;
    ```
- `isMobile` est passé en prop (`ismobile`) aux composants stylés.
- Sous `md`, le `Sider` disparaît et le menu passe dans un Drawer du `Header`. La barre du `Header` prend alors
  la surface forêt du menu (`Panel tone="forest"`), dans les deux thèmes.
- Le compte (`src/components/account-menu/`) est en bas du `Sider`. Sous `md`, il passe dans le `Header`, réduit à son
  avatar.

## Icônes

- FontAwesome partout : `<FontAwesomeIcon icon={faHouse} />`, depuis les paquets `free-solid`, `free-regular` et
  `free-brands`.
- Seule exception : `LoadingOutlined` d'`@ant-design/icons` dans `AppContent.tsx`.

## Graphiques

- **chart.js** via `react-chartjs-2` (`<Line>`), dans `player/components/Elo/` (`GlobalElo`, `SeasonedElo`).
- **Configuration** :
    - les modules (échelles, éléments, tooltip, légende, annotation) sont enregistrés **une fois** dans `main.tsx` ;
    - les options de base sont construites dans `EloEvolution.tsx` à partir des tokens antd.

## Dates

- **Affichage** : surtout l'API native, `toLocaleDateString('fr-FR')` et `Intl.DateTimeFormat('fr-FR')`, au fuseau
  du navigateur. Seules les dates de succès sont en `Europe/Paris`, quel que soit le navigateur
  (`formatAchievementDate`, `AchievementSection.utils.tsx`) ; l'écart est en dette.
- **`dayjs`** : utilisé uniquement là où antd l'impose (`DatePicker` de `KickerMatchCodes`).
- **Saisons** : `getCurrentSeason` (`src/utils/currentSeason.ts`) donne la saison en cours (année, trimestre), en
  UTC comme hubscore. Le calcul est encore réimplémenté à plusieurs endroits (voir [../tech-debt.md](../tech-debt.md)).
