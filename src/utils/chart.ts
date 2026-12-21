import { mixHex } from './contrast.ts';
import { PALETTES, type ThemeMode } from './theme.ts';

/** Resolved `#rrggbb` colours of the season curves. */
export type ChartSeriesColors = { current: string; ink: string; background: string };

export type SeriesStyle = { borderColor: string; borderDash: number[]; fillColor: string };

type SeasonRef = { year: number; quarter: number };

// Hex alpha suffixes: 15 % for the filled area under a curve, 10 % for the quartile area.
export const CURVE_FILL_ALPHA = '26';
export const QUARTILE_FILL_ALPHA = '1a';

const INK_DASHES = [[], [6, 4], [2, 3]];
const INK_COMBINATION_COUNT = 7;

/**
 * Curve colours of a theme, read from the palette: antd's dark algorithm alters `colorSuccess`
 * (`#b6f36a` becomes `#9ed25d`), so `theme.useToken()` would not give the brief's lime.
 */
export const getChartSeriesColors = (mode: ThemeMode): ChartSeriesColors => {
    const palette = PALETTES[mode];
    return { current: palette.positive, ink: palette.ink, background: palette.container };
};

/**
 * Style of a season curve from its recency rank: 0 is the current season (positive colour, solid),
 * 1 to 7 are ink with three dashes per intensity step, beyond 7 the sequence loops back to 1.
 */
export const getSeasonSeriesStyle = (recencyIndex: number, colors: ChartSeriesColors): SeriesStyle => {
    if (recencyIndex <= 0) {
        return { borderColor: colors.current, borderDash: [], fillColor: `${colors.current}${CURVE_FILL_ALPHA}` };
    }
    const i = ((recencyIndex - 1) % INK_COMBINATION_COUNT) + 1;
    const intensity = 1 - 0.2 * Math.floor((i - 1) / 3);

    return {
        borderColor: mixHex(colors.background, colors.ink, intensity),
        borderDash: [...INK_DASHES[(i - 1) % 3]],
        fillColor: 'transparent',
    };
};

/**
 * Recency rank of each season, in the received order: 0 for the current season, then 1, 2… from the most
 * recent to the oldest. Without the current season, the most recent one gets 1.
 */
export const getSeasonRecencyIndexes = (seasons: SeasonRef[], current: SeasonRef): number[] => {
    const isCurrent = (season: SeasonRef) => season.year === current.year && season.quarter === current.quarter;
    const pastSeasons = seasons
        .filter((season) => !isCurrent(season))
        .sort((a, b) => b.year - a.year || b.quarter - a.quarter);

    return seasons.map((season) => (isCurrent(season) ? 0 : pastSeasons.indexOf(season) + 1));
};

export const GLOBAL_CHART_DATASETS_OPTIONS = {
    tension: 0.3,
    fill: true,
    pointRadius: 3,
    pointHoverRadius: 5,
};

export const getEloAxisRange = ({
    values,
    targetRange = 500,
    anchorElo = 1500,
}: {
    values: number[];
    targetRange?: number;
    anchorElo?: number;
}) => {
    if (values.length === 0) return undefined;
    let min = Math.min(...values);
    let max = Math.max(...values);
    const delta = max - min;
    if (delta < targetRange) {
        const center = (min + max) / 2;
        min = Math.floor(center - targetRange / 2);
        max = Math.ceil(center + targetRange / 2);
    }
    if (anchorElo < min) min = anchorElo;
    if (anchorElo > max) max = anchorElo;
    return { min, max };
};

export const roundTickToStep = ({ value, step = 10 }: { value: number | string; step?: number }) => {
    const numeric = typeof value === 'number' ? value : Number(value);
    if (Number.isNaN(numeric)) return value;
    return Math.round(numeric / step) * step;
};
