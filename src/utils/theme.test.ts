import { theme as antdTheme } from 'antd';
import { describe, expect, it } from 'vitest';

import { getContrastRatio, mixHex } from './contrast.ts';
import {
    FONT_BODY,
    getKickerCssVariables,
    getPanelThemeConfig,
    getThemeConfig,
    isHeadingComponent,
    PALETTES,
    PANEL_TONES,
    parseThemeMode,
    PLAYER_ZONE_PALETTES,
    RARITY_GOLD,
    SELECTED_ITEM_TINT,
    SIDER_PALETTES,
    THEME_MODES,
    type ThemeMode,
} from './theme.ts';

const MODES = Object.values(THEME_MODES);
const PANEL_TONE_VALUES = Object.values(PANEL_TONES);

describe('getThemeConfig', () => {
    it('uses the dark algorithm in dark mode and the default one in light mode', () => {
        expect((getThemeConfig(THEME_MODES.DARK).algorithm as unknown[])[0]).toBe(antdTheme.darkAlgorithm);
        expect((getThemeConfig(THEME_MODES.LIGHT).algorithm as unknown[])[0]).toBe(antdTheme.defaultAlgorithm);
    });

    it.each(MODES)('keeps the palette colours after the antd algorithm in %s mode', (mode) => {
        const palette = PALETTES[mode];
        const token = antdTheme.getDesignToken(getThemeConfig(mode));

        expect(token).toMatchObject({
            colorPrimary: palette.action,
            colorSuccess: palette.positive,
            colorSuccessText: palette.positive,
            colorError: palette.negative,
            colorErrorText: palette.negative,
            colorLink: palette.action,
            colorText: palette.ink,
            colorTextSecondary: palette.inkSecondary,
            colorBgLayout: palette.page,
            colorBgContainer: palette.container,
            colorBorder: palette.border,
        });
    });

    it.each(MODES)('defines CSS variables, fonts, radii and no shadow in %s mode', (mode) => {
        const config = getThemeConfig(mode);

        expect(config.cssVar).toBeDefined();
        expect(config.token).toMatchObject({
            fontFamily: FONT_BODY,
            fontSize: 14,
            borderRadius: 7,
            borderRadiusSM: 7,
            borderRadiusLG: 7,
            boxShadow: 'none',
            boxShadowSecondary: 'none',
            boxShadowTertiary: 'none',
        });
    });

    // Alerts and results write the theme text on these backgrounds, which antd derives from the status colours
    it.each(
        MODES.flatMap((mode) =>
            (['Info', 'Warning', 'Success', 'Error'] as const).map((status) => [status, mode] as const)
        )
    )('keeps the text readable on the %s background in %s mode', (status, mode) => {
        const token = antdTheme.getDesignToken(getThemeConfig(mode));

        expect(getContrastRatio(token.colorText, token[`color${status}Bg`])).toBeGreaterThanOrEqual(4.5);
    });

    it.each(MODES)('fills the checked radio button with the action colour in %s mode', (mode) => {
        const { actionFill, actionOn } = PALETTES[mode];

        expect(getThemeConfig(mode).components?.Radio).toEqual({
            buttonSolidCheckedBg: actionFill,
            buttonSolidCheckedHoverBg: actionFill,
            buttonSolidCheckedActiveBg: actionFill,
            buttonSolidCheckedColor: actionOn,
        });
    });

    it('defines the same token keys in both modes', () => {
        const darkKeys = Object.keys(getThemeConfig(THEME_MODES.DARK).token ?? {}).sort();
        const lightKeys = Object.keys(getThemeConfig(THEME_MODES.LIGHT).token ?? {}).sort();

        expect(darkKeys).toEqual(lightKeys);
    });
});

describe('forest surface', () => {
    it.each([
        [THEME_MODES.DARK, '#0c1a12', '#24392b', '#333819'],
        [THEME_MODES.LIGHT, '#13261c', '#274231', '#394221'],
    ])('uses the expected forest colours in %s mode', (mode, bg, border, selectedBg) => {
        const { components, token } = getPanelThemeConfig(PANEL_TONES.FOREST, mode);

        expect(SIDER_PALETTES[mode]).toMatchObject({ bg, border });
        expect(getThemeConfig(mode).components?.Layout?.siderBg).toBe(bg);
        expect(token?.colorBgContainer).toBe(bg);
        expect(token?.colorBorder).toBe(border);
        expect(components?.Menu?.itemSelectedBg).toBe(selectedBg);
    });
});

describe('getKickerCssVariables', () => {
    it('defines the same variables in both modes, without any tag variable', () => {
        const darkKeys = Object.keys(getKickerCssVariables(THEME_MODES.DARK)).sort();
        const lightKeys = Object.keys(getKickerCssVariables(THEME_MODES.LIGHT)).sort();

        expect(darkKeys).toEqual(lightKeys);
        expect(darkKeys.filter((key) => key.startsWith('--kicker-tag-'))).toEqual([]);
    });
});

describe('parseThemeMode', () => {
    it.each<[unknown, ThemeMode]>([
        ['light', THEME_MODES.LIGHT],
        ['dark', THEME_MODES.DARK],
        [undefined, THEME_MODES.DARK],
        [null, THEME_MODES.DARK],
        ['', THEME_MODES.DARK],
        ['blue', THEME_MODES.DARK],
    ])('returns the expected mode for %j', (value, expected) => {
        expect(parseThemeMode(value)).toBe(expected);
    });
});

describe('isHeadingComponent', () => {
    it('matches h1 to h5 only', () => {
        expect(['h1', 'h2', 'h3', 'h4', 'h5'].every(isHeadingComponent)).toBe(true);
        expect(isHeadingComponent('span')).toBe(false);
        expect(isHeadingComponent('h6')).toBe(false);
        expect(isHeadingComponent(undefined)).toBe(false);
    });
});

type ContrastCase = [string, ThemeMode, string, string];

type ModePalette = (typeof PALETTES)[ThemeMode];
type ForestPalette = (typeof SIDER_PALETTES)[ThemeMode];

const getTextPairs = (p: ModePalette, sider: ForestPalette): [string, string, string][] => [
    ['ink on page', p.ink, p.page],
    ['ink on container', p.ink, p.container],
    ['secondary text on page', p.inkSecondary, p.page],
    ['secondary text on container', p.inkSecondary, p.container],
    ['container on ink (1st place)', p.container, p.ink],
    ['action on container (link)', p.action, p.container],
    ['action on page (link)', p.action, p.page],
    ['actionOn on actionFill (primary button, selected segment)', p.actionOn, p.actionFill],
    ['positiveOn on positiveBg', p.positiveOn, p.positiveBg],
    ['positive on container', p.positive, p.container],
    ['negative on container', p.negative, p.container],
    ['negativeOn on negative', p.negativeOn, p.negative],
    ['sider ink on sider', sider.ink, sider.bg],
    ['sider secondary text on sider', sider.inkSecondary, sider.bg],
    ['sider ink on sider border (account avatar)', sider.ink, sider.border],
    ['action on forest (active menu item, main dashboard card)', PALETTES.dark.action, sider.bg],
    ['"Non obtenu" on container', p.inkSecondary, p.container],
    // Strongest tints of an achievement: both ends of its top card gradient (18 %) and of its top level badge (35 %)
    ['secondary text on a top achievement card (amber end)', p.inkSecondary, mixHex(p.container, p.rarityTop, 0.18)],
    [
        'secondary text on a top achievement card (gold end)',
        p.inkSecondary,
        mixHex(p.container, RARITY_GOLD.from, 0.18),
    ],
    ['level text on a top level badge (amber end)', p.ink, mixHex(p.container, p.rarityTop, 0.35)],
    ['level text on a top level badge (gold end)', p.ink, mixHex(p.container, RARITY_GOLD.from, 0.35)],
];

const getGraphicPairs = (p: ModePalette): [string, string, string][] => [
    ['ink on container (podium, focus, previous curve)', p.ink, p.container],
    ['positive on container (top outline)', p.positive, p.container],
    ['accent on container (current curve)', p.accent, p.container],
    ['negative on container (bottom outline)', p.negative, p.container],
    ['border on container', p.border, p.container],
    ['rarity top on container', p.rarityTop, p.container],
    // A scale stop on the strongest tint below the top: the penultimate card (14 %)
    ...p.rarityScale.map((colour, index): [string, string, string] => [
        `rarity scale stop ${index} on its tinted card`,
        colour,
        mixHex(p.container, colour, 0.14),
    ]),
    ['icon cut out of a top badge (gold end)', RARITY_GOLD.on, RARITY_GOLD.from],
    ['icon cut out of a top badge (amber end)', RARITY_GOLD.on, RARITY_GOLD.to],
    ['top glyph on a top level badge', p.rarityTop, mixHex(p.container, p.rarityTop, 0.35)],
    ['top glyph on the gold end of a top level badge', p.rarityTop, mixHex(p.container, RARITY_GOLD.from, 0.35)],
];

const buildCases = (getPairs: typeof getTextPairs): ContrastCase[] =>
    MODES.flatMap((mode) =>
        getPairs(PALETTES[mode], SIDER_PALETTES[mode]).map(([name, fg, bg]): ContrastCase => [name, mode, fg, bg])
    );

describe('contrast (text, >= 4.5)', () => {
    const cases = buildCases(getTextPairs);

    it.each(cases)('%s in %s mode', (_, __, foreground, background) => {
        expect(getContrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
    });
});

describe('contrast (graphics, >= 3)', () => {
    const cases = buildCases(getGraphicPairs);

    it.each(cases)('%s in %s mode', (_, __, foreground, background) => {
        expect(getContrastRatio(foreground, background)).toBeGreaterThanOrEqual(3);
    });

    it.each(MODES)('gives the 5 stops of the rarity scale a strictly rising contrast in %s mode', (mode) => {
        const p = PALETTES[mode];
        const ratios = p.rarityScale.map((colour) => getContrastRatio(colour, p.container));

        ratios.forEach((ratio, index) => {
            expect(ratio).toBeGreaterThanOrEqual(3);
            if (index > 0) {
                expect(ratio).toBeGreaterThan(ratios[index - 1]);
            }
        });
    });
});

describe('player zone of a live match', () => {
    it.each(MODES)('keeps its text and its selected border readable in %s mode', (mode) => {
        const { bg, on, onSecondary } = PLAYER_ZONE_PALETTES[mode];

        expect(getContrastRatio(on, bg)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(onSecondary, bg)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(PALETTES[mode].actionFill, bg)).toBeGreaterThanOrEqual(3);
    });
});

describe('hovered default button', () => {
    it.each(MODES)('keeps its text and border readable in %s mode', (mode) => {
        const button = getThemeConfig(mode).components?.Button ?? {};
        const colours = [
            button.defaultHoverColor,
            button.defaultHoverBorderColor,
            button.defaultActiveColor,
            button.defaultActiveBorderColor,
        ];

        colours.forEach((colour) =>
            expect(getContrastRatio(colour ?? '', PALETTES[mode].container)).toBeGreaterThanOrEqual(4.5)
        );
    });
});

describe('getPanelThemeConfig', () => {
    it.each(MODES.flatMap((mode) => PANEL_TONE_VALUES.map((tone) => [mode, tone] as const)))(
        'keeps the panel colours in a nested provider (%s mode, %s tone)',
        (mode, tone) => {
            const root = getThemeConfig(mode);
            const panel = getPanelThemeConfig(tone, mode);
            // A nested ConfigProvider inherits the algorithm and merges its tokens over the parent's
            const token = antdTheme.getDesignToken({ ...root, token: { ...root.token, ...panel.token } });

            expect(token.colorPrimary).toBe(panel.token?.colorPrimary);
            expect(token.colorText).toBe(panel.token?.colorText);
            expect(token.colorBgContainer).toBe(panel.token?.colorBgContainer);
        }
    );

    const cases = PANEL_TONE_VALUES.flatMap((tone) => MODES.map((mode) => [tone, mode] as const));

    it.each(cases)('keeps text readable on the %s panel in %s mode', (tone, mode) => {
        const token = getPanelThemeConfig(tone, mode).token ?? {};
        const background = token.colorBgContainer ?? '';

        expect(getContrastRatio(token.colorText ?? '', background)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(token.colorTextSecondary ?? '', background)).toBeGreaterThanOrEqual(4.5);
    });

    it.each(MODES)(
        'marks the active menu item with a readable action-tinted pill on the forest panel in %s mode',
        (mode) => {
            const menu = getPanelThemeConfig(PANEL_TONES.FOREST, mode).components?.Menu ?? {};

            expect(menu.itemSelectedBg).toBe(mixHex(SIDER_PALETTES[mode].bg, PALETTES.dark.action, SELECTED_ITEM_TINT));
            expect(menu.itemSelectedColor).toBe(PALETTES.dark.action);
            expect(menu.activeBarWidth).toBe(0);
            expect(getContrastRatio(menu.itemSelectedColor ?? '', menu.itemSelectedBg ?? '')).toBeGreaterThanOrEqual(
                4.5
            );
        }
    );

    it.each(MODES)('keeps the header controls visible on the forest panel in %s mode', (mode) => {
        const { components, token } = getPanelThemeConfig(PANEL_TONES.FOREST, mode);
        const trackBg = components?.Segmented?.trackBg ?? '';

        expect(trackBg).not.toBe(SIDER_PALETTES[mode].bg);
        expect(getContrastRatio(token?.colorTextSecondary ?? '', trackBg)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(token?.colorError ?? '', SIDER_PALETTES[mode].bg)).toBeGreaterThanOrEqual(4.5);
    });

    it.each(MODES)('keeps default buttons in the panel colours on the forest panel in %s mode', (mode) => {
        const button = getPanelThemeConfig(PANEL_TONES.FOREST, mode).components?.Button ?? {};

        expect([button.defaultBg, button.defaultHoverBg, button.defaultActiveBg]).toEqual(
            Array(3).fill(SIDER_PALETTES[mode].bg)
        );
        expect(button.defaultBorderColor).toBe(SIDER_PALETTES[mode].border);
        expect(getContrastRatio(button.defaultColor ?? '', button.defaultBg ?? '')).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(button.defaultHoverColor ?? '', SIDER_PALETTES[mode].bg)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(button.defaultActiveColor ?? '', SIDER_PALETTES[mode].bg)).toBeGreaterThanOrEqual(4.5);
    });

    it.each(MODES)('keeps a hovered danger entry readable on the forest panel in %s mode', (mode) => {
        const { components, token } = getPanelThemeConfig(PANEL_TONES.FOREST, mode);

        expect(
            getContrastRatio(components?.Dropdown?.colorTextLightSolid ?? '', token?.colorError ?? '')
        ).toBeGreaterThanOrEqual(4.5);
    });

    it.each(MODES)('leaves the menu tokens untouched on the ink panel in %s mode', (mode) => {
        expect(getPanelThemeConfig(PANEL_TONES.INK, mode).components).toBeUndefined();
    });

    it.each(MODES)('keeps the action colour visible on the ink panel in %s mode', (mode) => {
        const token = getPanelThemeConfig(PANEL_TONES.INK, mode).token ?? {};

        expect(getContrastRatio(token.colorPrimary ?? '', token.colorBgContainer ?? '')).toBeGreaterThanOrEqual(3);
    });
});
