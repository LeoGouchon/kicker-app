import { describe, expect, it } from 'vitest';

import type { EloHistory } from '../../types/PlayerStats.type.ts';
import { findSeasonStats, getStatsSummary, isPlayerId } from './Player.utils.tsx';

const playerId = '3f2b8c1e-9a4d-4e7b-8c2a-1d5e6f7a8b9c';

const buildEloHistory = (elo: number): EloHistory => ({
    date: '2026-11-15T12:00:00Z',
    elo,
    max: elo,
    min: elo,
    firstQuartile: elo,
    thirdQuartile: elo,
});

const buildSeason = (year: number, quarter: number) => ({
    year,
    quarter,
    wins: 4,
    losses: 2,
    eloHistory: [buildEloHistory(1500)],
});

describe('isPlayerId', () => {
    it('accepts a whole lowercase UUID', () => {
        expect(isPlayerId(playerId)).toBe(true);
    });

    it.each<[string, string | undefined]>([
        ['a UUID with a leading character', `x${playerId}`],
        ['a UUID with a trailing character', `${playerId}#`],
        ['a path traversal ending with a UUID', `../../admin/kicker-match-codes#${playerId}`],
        ['an empty string', ''],
        ['undefined', undefined],
        ['an uppercase UUID', playerId.toUpperCase()],
    ])('refuses %s', (_, value) => {
        expect(isPlayerId(value)).toBe(false);
    });
});

describe('getStatsSummary', () => {
    it('returns placeholders for a player without any match', () => {
        const summary = getStatsSummary({ wins: null, losses: null, eloHistory: [] });

        expect(summary).toEqual({ winRate: '—', elo: '???' });
        expect(summary.winRate).not.toContain('NaN');
    });

    it('returns the win rate and the last ELO', () => {
        const summary = getStatsSummary({
            wins: 10,
            losses: 3,
            eloHistory: [buildEloHistory(1480), buildEloHistory(1532)],
        });

        expect(summary).toEqual({ winRate: '77%', elo: '1532' });
    });

    it('returns placeholders when there are no stats', () => {
        expect(getStatsSummary(undefined)).toEqual({ winRate: '—', elo: '???' });
    });
});

describe('findSeasonStats', () => {
    it('returns the season whatever the order of the list', () => {
        const current = buildSeason(2026, 4);

        expect(findSeasonStats([buildSeason(2026, 2), current, buildSeason(2025, 4)], { year: 2026, quarter: 4 })).toBe(
            current
        );
    });

    it.each([
        ['the player did not play this season', [buildSeason(2026, 2)]],
        ['the list is empty', []],
    ])('returns undefined when %s', (_, seasonalStats) => {
        expect(findSeasonStats(seasonalStats, { year: 2026, quarter: 4 })).toBeUndefined();
    });

    it('gives placeholders for a player absent this season', () => {
        const seasonStats = findSeasonStats([buildSeason(2026, 2)], { year: 2026, quarter: 4 });

        expect(getStatsSummary(seasonStats)).toEqual({ winRate: '—', elo: '???' });
    });
});
