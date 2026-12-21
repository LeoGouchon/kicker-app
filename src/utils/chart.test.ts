import { describe, expect, it } from 'vitest';

import { getChartSeriesColors, getSeasonRecencyIndexes, getSeasonSeriesStyle } from './chart.ts';
import { getContrastRatio } from './contrast.ts';
import { PALETTES, THEME_MODES } from './theme.ts';

const MODES = Object.values(THEME_MODES);
const RANKS = [0, 1, 2, 3, 4, 5, 6, 7];

describe('getChartSeriesColors', () => {
    it.each(MODES)('reads the positive, ink and container colours of the %s palette', (mode) => {
        expect(getChartSeriesColors(mode)).toEqual({
            current: PALETTES[mode].positive,
            ink: PALETTES[mode].ink,
            background: PALETTES[mode].container,
        });
    });
});

describe('getSeasonSeriesStyle', () => {
    const colors = getChartSeriesColors(THEME_MODES.DARK);

    it('draws the current season in the positive colour, solid, with a 15 % fill', () => {
        expect(getSeasonSeriesStyle(0, colors)).toEqual({
            borderColor: '#b6f36a',
            borderDash: [],
            fillColor: '#b6f36a26',
        });
    });

    it('draws the previous season in full ink, solid, without fill', () => {
        expect(getSeasonSeriesStyle(1, colors)).toEqual({
            borderColor: '#e6f2e4',
            borderDash: [],
            fillColor: 'transparent',
        });
    });

    it('gives a unique (colour, dash) pair to each of the 8 most recent seasons', () => {
        const pairs = RANKS.map((rank) => {
            const { borderColor, borderDash } = getSeasonSeriesStyle(rank, colors);
            return `${borderColor}|${borderDash.join(',')}`;
        });
        expect(new Set(pairs).size).toBe(8);
    });

    it('loops back to the previous season style beyond 8 seasons', () => {
        expect(getSeasonSeriesStyle(8, colors)).toEqual(getSeasonSeriesStyle(1, colors));
        expect(getSeasonSeriesStyle(15, colors)).toEqual(getSeasonSeriesStyle(1, colors));
        expect(getSeasonSeriesStyle(9, colors)).toEqual(getSeasonSeriesStyle(2, colors));
    });

    it.each(MODES)('keeps a contrast of at least 3:1 on the container in %s mode', (mode) => {
        const modeColors = getChartSeriesColors(mode);
        for (const rank of RANKS) {
            const { borderColor } = getSeasonSeriesStyle(rank, modeColors);
            expect(getContrastRatio(borderColor, PALETTES[mode].container)).toBeGreaterThanOrEqual(3);
        }
    });
});

describe('getSeasonRecencyIndexes', () => {
    const current = { year: 2026, quarter: 4 };

    it('gives 0 to the current season and ranks the others from the most recent', () => {
        const seasons = [
            { year: 2026, quarter: 2 },
            { year: 2026, quarter: 4 },
            { year: 2025, quarter: 4 },
            { year: 2026, quarter: 3 },
        ];
        expect(getSeasonRecencyIndexes(seasons, current)).toEqual([2, 0, 3, 1]);
    });

    it('gives 1 to the most recent season when the current one is absent', () => {
        const seasons = [
            { year: 2025, quarter: 1 },
            { year: 2026, quarter: 1 },
            { year: 2025, quarter: 3 },
        ];
        expect(getSeasonRecencyIndexes(seasons, current)).toEqual([3, 1, 2]);
    });

    it('returns an empty list without seasons', () => {
        expect(getSeasonRecencyIndexes([], current)).toEqual([]);
    });
});
