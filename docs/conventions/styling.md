# Style

Règles pour écrire du style. Le fonctionnement du thème est décrit dans
[../architecture/styling.md](../architecture/styling.md).

## Fichiers clés

- `src/utils/theme.ts` : **seul fichier qui contient la palette** (couleurs claires et sombres), tokens antd, styles
  sémantiques du `ConfigProvider` et variables `--kicker-*` (`getKickerCssVariables`).
- `src/context/ThemeProvider.tsx` : applique le thème (`ConfigProvider`) et pose les variables `--kicker-*` sur `:root`.
- `src/components/panel/Panel.tsx` : `Panel`, `ConfigProvider` imbriqué qui recolore une zone (tons `forest` et
  `ink`, définis par `getPanelThemeConfig` dans `src/utils/theme.ts`).
- `src/App.style.tsx` : `FlexFullWidth`, primitive de mise en page partagée.
- `src/components/typography/Typography.style.tsx` : `TitleWithoutMargin`.
- `src/components/rarity-badge/` : rareté des succès, partagée par la carte et la fenêtre de détail.
  `RarityBadge.utils.tsx` : `getRarityTint(couleur, pourcentage)`, **seul** mélange d'une couleur de rareté, toujours
  avec `--ant-color-bg-container` (jamais avec le fond de la page), et `getTopSurfaceGradient`, dégradé or du sommet
  qui s'appuie dessus. Dans un succès, le jaune et le framboise ne sont jamais un aplat ni un texte : c'est ce qui les
  distingue d'une action. `RarityBadge.style.tsx` : `RarityBadge`, carré
  teinté (chaque usage fixe sa taille) ; `RarityBadgeLevel` et `RarityBadgeGlyph`, symbole teinté suivi du texte du
  niveau ; `RarityBadgeGauge`, jauge à crans étirée sur la largeur.

## Où écrire le style

- **Tout le style d'un composant `Xxx` est dans `Xxx.style.tsx`**, à côté de lui.
- **Pas de `style={{ … }}` inline**, même pour une seule propriété : on crée un composant stylé. ⚠️ Environ 70
  occurrences existent.
- **Pas de CSS global** hors `src/index.css` (reset du `body` et `@font-face` de la police de symboles). Pas de
  nouveau fichier `.css`. Seule exception : le `<Global>` emotion de `ThemeProvider`, qui pose sur `:root` les
  variables `--kicker-*` et rien d'autre (il doit atteindre les portails : modales, tiroirs, popovers).
- **Sous-composant** : il a son propre `.style.tsx`. Il n'importe pas le `.style.tsx` de son parent, sauf pour une
  primitive vraiment commune, qui doit alors aller dans `src/components/`.

## Nommage : `<Composant><Rôle>`

Le préfixe est le nom du composant qui possède le fichier `.style.tsx` (page ou sous-composant). Le suffixe décrit
le rôle de l'élément.

```tsx
// MatchCard.style.tsx
export const MatchCardWrapper = styled(Card)`…`; // élément racine : <Composant>Wrapper
export const MatchCardHeader = styled(Flex)`…`; // rôle dans le composant
export const MatchCardScoreTag = styled(Tag)`…`; // habille un composant antd : son nom en suffixe
```

- **Racine** : `<Composant>Wrapper`.
- **Habillage d'un composant antd** : son nom en suffixe (`…Tag`, `…Card`, `…Title`).
- **Interdits** :
    - noms génériques sans préfixe (`GlobalWrapper`, `CardContent`) ;
    - préfixe `Styled` ;
    - suffixe `Styled` ;
    - ordre inversé (`WrapperTeamSelection`).

    ⚠️ Le code existant mélange toutes ces formes.

- **Primitive partagée** (dans `src/components/`) : nommée d'après son comportement, comme `FlexFullWidth` ou
  `TitleWithoutMargin`.

## Couleurs, espacements et tokens

- **Palette** : les valeurs de couleur n'existent que dans `src/utils/theme.ts`. Un composant ne connaît que des noms
  de variables.
- **Couleurs et rayons** : uniquement via les tokens antd en variables CSS, comme `var(--ant-color-text-secondary)`,
  `var(--ant-color-bg-container)` ou `var(--ant-border-radius-lg)`. Ces variables suivent le thème clair/sombre
  automatiquement.
- **Couleur métier** (positif, négatif, rareté, polices d'affichage) : lire une variable `--kicker-*`. Pour en
  ajouter une, la déclarer dans `getKickerCssVariables` (`src/utils/theme.ts`) avec ses valeurs claire et sombre, et
  vérifier son contraste dans `theme.test.ts`.
- **Pas de couleur en dur** (`'green'`, `#444444`, `rgba(...)` dans un composant). ⚠️ Plusieurs fichiers en
  contiennent, dont `SeasonStats` et `StatHelper.style.tsx`.
- **En JavaScript** (options chart.js…) : `const { token } = theme.useToken();`.
- **Espacements** : préférer les props antd (`gap="small" | "middle" | "large"`, `Flex vertical`) ou les tokens
  (`var(--ant-margin-sm)`) aux valeurs en pixels.
- **Proximité** : ce qui va ensemble est plus proche que ce qui est séparé. Un titre et son sous-titre sont serrés
  (interligne réduit, pas d'écart) ; un écart plus grand les sépare du groupe suivant. En pratique : un `Flex vertical`
  par groupe, et le `gap` du parent entre les groupes. Exemple : `AchievementCard.tsx`.

## Largeur des formulaires

- **640 px au plus** pour une colonne de champs, alignée à gauche avec le titre de la page. Un champ étiré sur tout
  l'écran se lit mal et ne dit rien de la longueur attendue. ⚠️ `CreatePlayer` prend encore toute la largeur.
- **Sur mobile**, les champs prennent toute la largeur disponible : écrire `max-width`, pas `width`.
- **Écran large** : deux groupes de champs peuvent passer côte à côte, chacun limité à 640 px. Le seuil dépend de la place
  du contenu, pas de la fenêtre, car le `Sider` s'ouvre et se replie : utiliser `@container`. Exemple : `NewMatchTeams`
  dans `NewMatch.style.tsx`.
- Les alertes, tableaux et listes ne sont pas concernés.

## Surcharger antd

Par ordre de préférence ([ADR 0009](../decisions/0009-identite-visuelle-par-configuration-antd.md)) :

1. une prop du composant (`size`, `type`, `variant`…) ;
2. un token global (`token` de `getThemeConfig`, dans `src/utils/theme.ts`) ;
3. un token de composant (`components` de `getThemeConfig`, voir
   [Customize Theme](https://ant.design/docs/react/customize-theme)) ;
4. les styles et classes sémantiques du `ConfigProvider` (`SEMANTIC_COMPONENT_CONFIG`), forme fonction comprise ;
5. un `ConfigProvider` imbriqué, via `Panel` (voir ci-dessous), pour recolorer une zone ;
6. un composant stylé avec le sélecteur doublé `&& { … }` pour gagner en spécificité ;
7. en dernier recours, un sélecteur `.ant-*` imbriqué, commenté.

### Recolorer une zone : `Panel`

`Panel` enveloppe une zone dans un `ConfigProvider` imbriqué dont les tokens (fond, texte, bordure) viennent de
`getPanelThemeConfig(tone, mode)`. Il ne rend aucun élément DOM et suit le mode clair/sombre.

```tsx
<Panel tone="forest">
    <Layout.Sider>…</Layout.Sider>
</Panel>
```

- **Tons** : `PANEL_TONES` (`forest`, `ink`). Un nouveau ton se déclare dans `getPanelThemeConfig`, jamais dans le
  composant.
- ⚠️ **Seuls les composants antd sont recolorés** : ils portent la classe de variables du `ConfigProvider`
  imbriqué. Un `div` stylé qui lit `var(--ant-*)` directement sous un `Panel` garde les couleurs du parent. La
  racine de la zone recolorée est donc un composant antd (`Card`, `Layout.Sider`, `Drawer`…), et les composants
  stylés de la zone sont placés **à l'intérieur** de cette racine.

**Pas de `!important`.** Il n'en reste plus dans `src/`. Quand une règle d'antd l'emporte sur `&&`, monter à
`&&&` avec un commentaire qui cite la règle visée (exemple : `TeamScore` dans `MatchCard.style.tsx`).

## Props des composants stylés

Une prop qui ne sert qu'au style ne doit pas arriver dans le DOM. On la filtre avec `shouldForwardProp` :

```tsx
export const MatchCardScore = styled(Typography.Text, {
    shouldForwardProp: (prop) => prop !== 'isWinner',
})<{ isWinner: boolean }>`
    color: ${({ isWinner }) => (isWinner ? 'var(--ant-color-success)' : 'var(--ant-color-text)')};
`;
```

⚠️ Aujourd'hui, `ismobile` est transmis au DOM sans filtrage.

## Responsive

- Le breakpoint vient d'antd : `const { useBreakpoint } = Grid;` puis `const isMobile = !useBreakpoint().md;`.
- Pour adapter le style, passer `isMobile` en prop filtrée (voir ci-dessus).
- Pas de media query codée en dur avec des pixels. Seule exception : `@media (max-width: 359px)`, pour les plus petits
  téléphones, car antd n'a pas de seuil sous `sm`. Exemple : `TeamCard.style.tsx`.
- Vérifier chaque écran sous `md` (mobile) et au-dessus.

## Animations

- **CSS, sans librairie** : `keyframes` de `@emotion/react`, dans le `.style.tsx` du composant.
- **Seulement `opacity` et `transform`** : elles ne recalculent pas la mise en page.
- **Toujours sous `@media (prefers-reduced-motion: no-preference)`** : sans animation, le contenu apparaît d'un coup.
- **Ne retarde jamais l'accès à la donnée** : l'animation est courte et démarre dès que la donnée est là.

Exemple : `SeasonStatsCascade` (`SeasonStats.style.tsx`), l'entrée en cascade des lignes du classement.

## Références

- antd, thème et tokens : <https://ant.design/docs/react/customize-theme>
- Emotion, `styled` : <https://emotion.sh/docs/styled>
