import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import type { TableData } from '../../types/TableData.type.ts';
import type { MetricConfig, MetricKey, TopBottomBoundary } from './EnhancedTable.types.ts';
import {
    getStoredFilters,
    getTopBottomByMetric,
    metrics,
    renderMetricValue,
    renderRank,
    storeFilters,
} from './EnhancedTable.utils.tsx';

const STORAGE_KEY = 'kicker.duo.enhancedTable.filters';

const buildRow = (value: number): TableData => ({
    key: `row-${value}`,
    player1: { id: `p1-${value}`, firstname: 'Ada', lastname: 'Lovelace' },
    player2: { id: `p2-${value}`, firstname: 'Alan', lastname: 'Turing' },
    matches: { rank: 1, value },
    winRate: { rank: 1, value },
    eloGainAvg: { rank: 1, value },
    eloGainTotal: { rank: 1, value },
    biggestAdvantage: { rank: 1, value },
    biggestWin: { rank: 1, value },
    performanceVsExpected: { rank: 1, value },
});

// Each metric gets its own range, so reading the wrong metric gives the wrong boundaries
const buildRowWithMetricOffsets = (value: number): TableData =>
    metrics.reduce<TableData>(
        (row, metric, index) => ({ ...row, [metric.key]: { rank: 1, value: value + index * 100 } }),
        buildRow(value)
    );

const getMetric = (key: MetricConfig['key']): MetricConfig => {
    const metric = metrics.find((candidate) => candidate.key === key);
    if (!metric) throw new Error(`Unknown metric ${key}`);
    return metric;
};

describe('storeFilters and getStoredFilters', () => {
    it('stores the filters as JSON and reads them back', () => {
        const filters = { playerIdFilter: 'p2', visibleMetricKeys: ['matches' as const] };

        storeFilters(filters);

        expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(filters));
        expect(getStoredFilters()).toStrictEqual(filters);
    });

    // Runs after a test that writes, to prove storage is cleared between tests
    it('returns no filter when nothing is stored', () => {
        expect(getStoredFilters()).toStrictEqual({});
    });

    it.each(['{oops', '42', 'null'])('returns no filter when the stored value is %s', (storedValue) => {
        localStorage.setItem(STORAGE_KEY, storedValue);

        expect(getStoredFilters()).toStrictEqual({});
    });

    it('ignores unknown metric keys', () => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ playerIdFilter: 'p1', visibleMetricKeys: ['winRate', 'unknown'] })
        );

        expect(getStoredFilters()).toStrictEqual({ playerIdFilter: 'p1', visibleMetricKeys: ['winRate'] });
    });

    it('drops fields that have an invalid value', () => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ visibleMetricKeys: ['unknown'], playerIdFilter: 3 }));

        expect(getStoredFilters()).toStrictEqual({ playerIdFilter: undefined, visibleMetricKeys: undefined });
    });
});

describe('getTopBottomByMetric', () => {
    it('returns no boundary when there are fewer than 5 rows', () => {
        const boundaries = getTopBottomByMetric([10, 20, 30, 40].map(buildRow));

        metrics.forEach((metric) => {
            expect(boundaries[metric.key]).toStrictEqual({ top: undefined, bottom: undefined });
        });
    });

    it('returns the 5th best and 5th worst values for each metric', () => {
        const boundaries = getTopBottomByMetric([40, 10, 60, 30, 50, 20].map(buildRowWithMetricOffsets));

        metrics.forEach((metric, index) => {
            expect(boundaries[metric.key]).toStrictEqual({ top: 20 + index * 100, bottom: 50 + index * 100 });
        });
    });
});

describe('renderMetricValue', () => {
    it('adds a percent sign to a percentage metric', () => {
        expect(renderMetricValue(buildRow(55), getMetric('winRate'))).toBe('55%');
    });

    it('returns the raw value of another metric', () => {
        expect(renderMetricValue(buildRow(12), getMetric('matches'))).toBe(12);
    });
});

describe('renderRank', () => {
    const winRate = getMetric('winRate');

    const buildRankedRow = (rank: number, value: number): TableData => ({
        ...buildRow(value),
        key: `row-${rank}-${value}`,
        winRate: { rank, value },
    });

    const buildBoundaries = (boundary: TopBottomBoundary): Record<MetricKey, TopBottomBoundary> =>
        metrics.reduce(
            (boundaries, metric) => ({ ...boundaries, [metric.key]: boundary }),
            {} as Record<MetricKey, TopBottomBoundary>
        );

    const renderRankOf = (row: TableData, boundary: TopBottomBoundary) =>
        renderWithProviders(<>{renderRank(row, winRate, buildBoundaries(boundary))}</>);

    it('renders tied rows with the same tone and label', () => {
        const boundary = { top: 80, bottom: 20 };
        renderRankOf(buildRankedRow(2, 70), boundary);
        renderRankOf(buildRankedRow(2, 70), boundary);

        const [first, second] = screen.getAllByText('2e');
        expect(first).toHaveAttribute('data-tone', 'second');
        expect(second).toHaveAttribute('data-tone', 'second');
    });

    it('outlines a value at or above the top boundary outside the podium as top', () => {
        renderRankOf(buildRankedRow(4, 80), { top: 80, bottom: 20 });

        const rank = screen.getByText('4e');
        expect(rank).toHaveAttribute('data-tone', 'none');
        expect(rank).toHaveAttribute('data-boundary', 'top');
        expect(screen.getByText('Haut')).toBeInTheDocument();
    });

    it('outlines a value at or below the bottom boundary as bottom', () => {
        renderRankOf(buildRankedRow(12, 20), { top: 80, bottom: 20 });

        expect(screen.getByText('12e')).toHaveAttribute('data-boundary', 'bottom');
        expect(screen.getByText('Bas')).toBeInTheDocument();
    });

    it('leaves a value between the boundaries without outline', () => {
        renderRankOf(buildRankedRow(7, 50), { top: 80, bottom: 20 });

        expect(screen.getByText('7e')).not.toHaveAttribute('data-boundary');
        expect(screen.queryByText(/^(Haut|Bas)$/)).not.toBeInTheDocument();
    });

    it('gives the podium priority over the top outline', () => {
        renderRankOf(buildRankedRow(1, 90), { top: 80, bottom: 20 });

        const rank = screen.getByText('1er');
        expect(rank).toHaveAttribute('data-tone', 'first');
        expect(rank).not.toHaveAttribute('data-boundary');
        expect(screen.queryByText('Haut')).not.toBeInTheDocument();
    });
});
