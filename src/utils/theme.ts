import { type ConfigProviderProps, theme as antdTheme, type ThemeConfig } from 'antd';
import type { MappingAlgorithm } from 'antd/es/theme/interface';
import type { CSSProperties } from 'react';

import { mixHex } from './contrast.ts';

export const THEME_MODES = { LIGHT: 'light', DARK: 'dark' } as const;
export type ThemeMode = (typeof THEME_MODES)[keyof typeof THEME_MODES];

export const FONT_BODY = "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
export const FONT_DISPLAY = "'Unbounded Variable', 'JetBrains Mono Variable', system-ui, sans-serif";
export const FONT_SYMBOLS = "'Kicker Symbols'";

// "Forest and lime" palette: neutrals (green-tinted in light, near-black in dark), lime for positive, terracotta for
// negative, a game-like rarity scale for achievement levels (grey, teal, blue, violet, raspberry) crowned in gold.
// Action (yellow, 56°) and accent (raspberry, 326°) come from the square of the sider's forest green (146°). Yellow is unreadable as text on a light surface: in light mode it is only a fill
// (`actionFill`, primary buttons, selected segment) and text-like action (links, focus, checked controls) is ink.
type Palette = {
    page: string;
    container: string;
    ink: string;
    inkSecondary: string;
    border: string;
    borderSecondary: string;
    positive: string;
    positiveBg: string;
    positiveOn: string;
    negative: string;
    negativeOn: string;
    rarityTop: string;
    rarityOff: string;
    // Stops of the level scale, from level 1 to the penultimate: grey, teal, blue, violet, raspberry. Taken from
    // OKLCH with a lightness that moves away from the container, so the contrast rises with the level
    rarityScale: readonly [string, string, string, string, string];
    action: string;
    actionFill: string;
    actionOn: string;
    accent: string;
};

export const PALETTES: Record<ThemeMode, Palette> = {
    dark: {
        page: '#0d0e0e',
        container: '#161817',
        ink: '#eceeed',
        inkSecondary: '#a2a8a5',
        border: '#636a66',
        borderSecondary: '#2a2e2c',
        positive: '#b6f36a',
        positiveBg: '#b6f36a',
        positiveOn: '#0d0e0e',
        negative: '#e2725b',
        negativeOn: '#0d0e0e',
        rarityTop: '#f2a93b',
        rarityOff: '#3c423f',
        rarityScale: ['#6f7772', '#239a9a', '#619eea', '#bd9afb', '#faa5d5'],
        action: '#ffd83d',
        actionFill: '#ffd83d',
        actionOn: '#0d0e0e',
        accent: '#ec79ba',
    },
    light: {
        page: '#eef3e8',
        container: '#f9fbf5',
        ink: '#10291b',
        inkSecondary: '#4a6352',
        border: '#7d9284',
        borderSecondary: '#d3ddd0',
        positive: '#2f6b12',
        positiveBg: '#b6f36a',
        positiveOn: '#10291b',
        negative: '#a8482a',
        negativeOn: '#f9fbf5',
        rarityTop: '#8f5400',
        rarityOff: '#c2cec5',
        rarityScale: ['#808884', '#248a8a', '#326eb7', '#6e4aa4', '#8e2269'],
        action: '#10291b',
        actionFill: '#ffd83d',
        actionOn: '#10291b',
        accent: '#b82e7c',
    },
};

// Gold of an achievement top, the same in both modes: always a gradient from yellow to amber, never a flat fill, so
// that it never reads as a yellow action button. Its icon is cut out in near-black
export const RARITY_GOLD = { from: '#ffd83d', to: '#f2a93b', on: '#0d0e0e' } as const;

type SiderPalette = {
    bg: string;
    ink: string;
    inkSecondary: string;
    border: string;
};

// The side menu and the mobile drawer keep the darkest tint of the family in both modes. It is slightly lighter in
// light mode, because the light page around it makes it look darker.
export const SIDER_PALETTES: Record<ThemeMode, SiderPalette> = {
    dark: {
        bg: '#0c1a12',
        ink: '#e6f2e4',
        inkSecondary: '#9fb8a6',
        border: '#24392b',
    },
    light: {
        bg: '#13261c',
        ink: '#e6f2e4',
        inkSecondary: '#9fb8a6',
        border: '#274231',
    },
};

type PlayerZonePalette = {
    bg: string;
    on: string;
    onSecondary: string;
};

// Goal zones of the players in a live match: forest surface in both modes, lighter than the side menu in dark mode so
// that it stands out from the near-black page.
export const PLAYER_ZONE_PALETTES: Record<ThemeMode, PlayerZonePalette> = {
    dark: { bg: '#1b3626', on: '#e6f2e4', onSecondary: '#a9c2b0' },
    light: { bg: '#13261c', on: '#e6f2e4', onSecondary: '#9fb8a6' },
};

/** Reads a stored theme: only `'light'` gives the light mode, anything else falls back to dark. */
export const parseThemeMode = (value: unknown): ThemeMode =>
    value === THEME_MODES.LIGHT ? THEME_MODES.LIGHT : THEME_MODES.DARK;

const getBaseAlgorithm = (mode: ThemeMode): MappingAlgorithm =>
    mode === THEME_MODES.DARK ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm;

// The dark algorithm regenerates the brand colours from a dark palette (ink, lime and terracotta drift): put back the
// seed colours. Read from the seed, so a nested ConfigProvider (Panel) keeps its own colours.
const keepSeedColors: MappingAlgorithm = (seed, mapToken) => ({
    ...(mapToken ?? antdTheme.defaultAlgorithm(seed)),
    colorPrimary: seed.colorPrimary,
    colorSuccess: seed.colorSuccess,
    colorSuccessText: seed.colorSuccess,
    colorError: seed.colorError,
    colorErrorText: seed.colorError,
    colorInfo: seed.colorInfo,
    colorWarning: seed.colorWarning,
    colorLink: seed.colorLink,
});

const getAlgorithm = (mode: ThemeMode): MappingAlgorithm[] => [getBaseAlgorithm(mode), keepSeedColors];

export const getThemeConfig = (mode: ThemeMode): ThemeConfig => {
    const palette = PALETTES[mode];

    return {
        algorithm: getAlgorithm(mode),
        cssVar: {},
        token: {
            colorPrimary: palette.action,
            colorSuccess: palette.positive,
            colorError: palette.negative,
            colorInfo: palette.action,
            colorWarning: palette.ink,
            // antd derives a status background from its colour: from ink (light info, warning) it gives a mid grey
            // that the text fails on. Tint the container instead.
            colorInfoBg: mixHex(palette.container, palette.action, 0.1),
            colorInfoBorder: palette.border,
            colorWarningBg: mixHex(palette.container, palette.ink, 0.1),
            colorWarningBorder: palette.border,
            colorLink: palette.action,
            colorTextBase: palette.ink,
            colorText: palette.ink,
            colorTextSecondary: palette.inkSecondary,
            colorBgLayout: palette.page,
            colorBgContainer: palette.container,
            colorBgElevated: palette.container,
            colorBorder: palette.border,
            colorBorderSecondary: palette.borderSecondary,
            fontFamily: FONT_BODY,
            fontFamilyCode: FONT_BODY,
            fontSize: 14,
            borderRadius: 7,
            borderRadiusSM: 7,
            borderRadiusLG: 7,
            borderRadiusXS: 4,
            lineWidth: 1,
            lineWidthFocus: 2,
            boxShadow: 'none',
            boxShadowSecondary: 'none',
            boxShadowTertiary: 'none',
            fontWeightStrong: 600,
        },
        components: {
            Layout: {
                siderBg: SIDER_PALETTES[mode].bg,
                headerBg: palette.container,
                bodyBg: palette.page,
            },
            Menu: {
                itemBorderRadius: 7,
            },
            // Primary buttons are filled with the action fill, which differs from colorPrimary in light mode; the
            // algorithm derives their hover and active shades from it.
            Button: {
                colorPrimary: palette.actionFill,
                algorithm: true,
                primaryColor: palette.actionOn,
                primaryShadow: 'none',
                // The algorithm would derive them from the fill: yellow text on a light surface
                defaultHoverColor: palette.action,
                defaultHoverBorderColor: palette.action,
                defaultActiveColor: palette.action,
                defaultActiveBorderColor: palette.action,
                defaultShadow: 'none',
                dangerShadow: 'none',
                fontWeight: 600,
            },
            Card: {
                headerFontSize: 14,
            },
            Table: {
                headerBg: 'transparent',
            },
            Segmented: {
                itemSelectedBg: palette.actionFill,
                itemSelectedColor: palette.actionOn,
            },
            Radio: {
                buttonSolidCheckedBg: palette.actionFill,
                buttonSolidCheckedHoverBg: palette.actionFill,
                buttonSolidCheckedActiveBg: palette.actionFill,
                buttonSolidCheckedColor: palette.actionOn,
            },
            Statistic: {
                contentFontSize: 28,
            },
            // Tags carry figures (ELO, codes): antd's small size (fontSizeSM) is too small to read in JetBrains Mono.
            Tag: {
                fontSizeSM: 12,
                lineHeightSM: 1.5,
            },
            Progress: {
                remainingColor: palette.borderSecondary,
            },
        },
    };
};

export const PANEL_TONES = { FOREST: 'forest', INK: 'ink' } as const;
export type PanelTone = (typeof PANEL_TONES)[keyof typeof PANEL_TONES];

const INVERSE_MODE: Record<ThemeMode, ThemeMode> = { dark: THEME_MODES.LIGHT, light: THEME_MODES.DARK };

const getPanelPalette = (tone: PanelTone, mode: ThemeMode) => {
    if (tone === PANEL_TONES.FOREST) {
        // The forest surface is dark in both modes: it takes the dark mode's action colour.
        return { ...SIDER_PALETTES[mode], action: PALETTES.dark.action };
    }
    const palette = PALETTES[mode];
    // Flat ink surface: container-coloured text, border blended into the surface, and the action colour of the
    // opposite mode, made for that surface's lightness.
    return {
        bg: palette.ink,
        ink: palette.container,
        inkSecondary: palette.container,
        border: palette.ink,
        action: PALETTES[INVERSE_MODE[mode]].action,
    };
};

// Share of the action colour in the active menu item's background.
export const SELECTED_ITEM_TINT = 0.16;

/** Theme of a recoloured subtree (nested ConfigProvider): background, text and border tokens. */
export const getPanelThemeConfig = (tone: PanelTone, mode: ThemeMode): ThemeConfig => {
    const panel = getPanelPalette(tone, mode);

    // Forest panels hold the side menu, the mobile header and its drawer: the active item is action-coloured text on
    // an action-tinted pill, with no side bar (it looked detached from the item, mostly in the collapsed sider).
    const components: ThemeConfig['components'] =
        tone === PANEL_TONES.FOREST
            ? {
                  Menu: {
                      itemColor: panel.inkSecondary,
                      itemHoverColor: panel.ink,
                      itemSelectedColor: panel.action,
                      itemSelectedBg: mixHex(panel.bg, panel.action, SELECTED_ITEM_TINT),
                      activeBarWidth: 0,
                      activeBarBorderWidth: 0,
                  },
                  // antd's default track is the layout background, invisible on the panel.
                  Segmented: { trackBg: panel.border },
                  // Text of a hovered danger entry, on the dark mode's error colour: antd's white is too faint.
                  Dropdown: { colorTextLightSolid: PALETTES.dark.negativeOn },
                  // The global Button tokens use `algorithm`, which derives default buttons from antd's own neutrals
                  // instead of the panel's: a white button under light text in light mode.
                  Button: {
                      defaultBg: panel.bg,
                      defaultHoverBg: panel.bg,
                      defaultActiveBg: panel.bg,
                      defaultBorderColor: panel.border,
                      defaultColor: panel.ink,
                      defaultHoverColor: panel.action,
                      defaultHoverBorderColor: panel.action,
                      defaultActiveColor: panel.action,
                      defaultActiveBorderColor: panel.action,
                  },
              }
            : undefined;

    return {
        components,
        token: {
            colorPrimary: panel.action,
            colorLink: panel.action,
            colorTextBase: panel.ink,
            colorText: panel.ink,
            colorTextSecondary: panel.inkSecondary,
            colorBgLayout: panel.bg,
            colorBgContainer: panel.bg,
            colorBgElevated: panel.bg,
            colorBorder: panel.border,
            colorBorderSecondary: panel.border,
            // Dark in both modes: the light mode's terracotta is unreadable on it (logout button of the mobile header).
            ...(tone === PANEL_TONES.FOREST && { colorError: PALETTES.dark.negative }),
        },
    };
};

const HEADING_STYLE: CSSProperties = {
    fontFamily: FONT_DISPLAY,
    fontWeight: 600,
};

const KEY_FIGURE_STYLE: CSSProperties = {
    fontFamily: FONT_DISPLAY,
    fontWeight: 700,
    fontVariantNumeric: 'tabular-nums',
};

// Small spaced uppercase label used for table headers, card and statistic titles.
const LABEL_STYLE: CSSProperties = {
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: 'var(--ant-color-text-secondary)',
};

const HEADING_TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5']);

export const isHeadingComponent = (component: unknown): boolean =>
    typeof component === 'string' && HEADING_TAGS.has(component);

// Component-level semantic styles, spread on the ConfigProvider.
export const SEMANTIC_COMPONENT_CONFIG = {
    typography: {
        styles: ({ props }) => (isHeadingComponent(props.component) ? { root: HEADING_STYLE } : {}),
    },
    statistic: {
        styles: { title: LABEL_STYLE, content: KEY_FIGURE_STYLE },
    },
    card: {
        styles: { title: LABEL_STYLE },
    },
    table: {
        styles: { header: { cell: LABEL_STYLE } },
    },
    modal: {
        styles: { title: HEADING_STYLE },
    },
    drawer: {
        styles: { title: HEADING_STYLE },
    },
    result: {
        styles: { title: HEADING_STYLE },
    },
} satisfies Pick<ConfigProviderProps, 'typography' | 'statistic' | 'card' | 'table' | 'modal' | 'drawer' | 'result'>;

// Project-specific CSS variables, read by styled components as `var(--kicker-*)`.
export const getKickerCssVariables = (mode: ThemeMode): Record<string, string> => {
    const palette = PALETTES[mode];
    const playerZone = PLAYER_ZONE_PALETTES[mode];

    return {
        '--kicker-positive': palette.positive,
        '--kicker-positive-bg': palette.positiveBg,
        '--kicker-positive-on': palette.positiveOn,
        '--kicker-negative': palette.negative,
        '--kicker-negative-on': palette.negativeOn,
        '--kicker-rarity-top': palette.rarityTop,
        '--kicker-rarity-off': palette.rarityOff,
        ...Object.fromEntries(palette.rarityScale.map((colour, index) => [`--kicker-rarity-scale-${index}`, colour])),
        '--kicker-rarity-gold-from': RARITY_GOLD.from,
        '--kicker-rarity-gold-to': RARITY_GOLD.to,
        '--kicker-rarity-gold-on': RARITY_GOLD.on,
        '--kicker-player-zone-bg': playerZone.bg,
        '--kicker-player-zone-on': playerZone.on,
        '--kicker-player-zone-on-secondary': playerZone.onSecondary,
        // Yellow stands out on the zone in both modes, unlike the action colour of the light mode, which is ink
        '--kicker-player-zone-selected': palette.actionFill,
        '--kicker-font-display': FONT_DISPLAY,
        '--kicker-font-symbols': FONT_SYMBOLS,
    };
};
