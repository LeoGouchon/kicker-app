import { describe, expect, it } from 'vitest';

import {
    compareNullableNumbers,
    getRankEvolution,
    getRankingTitles,
    getRowEntranceClassName,
    getRowEntranceDelay,
    getUnrankedTag,
} from './SeasonStats.utils.tsx';

describe('getRankEvolution', () => {
    it.each<[string, number, number | null, number | null, number | 'new' | null]>([
        ['the player climbed', 3, 5, 1600, 2],
        ['the rank did not change', 3, 3, 1600, 0],
        ['the player dropped', 3, 1, 1600, -2],
        ['the player just reached the ranking', 4, null, null, 'new'],
        ['the player is back from inactivity', 4, null, 1580, null],
    ])('returns the expected value when %s', (_, rank, rankLastWeek, eloLastWeek, expected) => {
        expect(getRankEvolution({ rank, rankLastWeek, eloLastWeek })).toBe(expected);
    });
});

describe('getUnrankedTag', () => {
    it.each<[string, number | null, 'new' | 'inactive']>([
        ['the player has no elo', null, 'new'],
        ['the player has an elo', 1620, 'inactive'],
    ])('returns the expected tag when %s', (_, currentElo, expected) => {
        expect(getUnrankedTag({ currentElo })).toBe(expected);
    });
});

describe('compareNullableNumbers', () => {
    it.each<[string, number | null, number | null, number]>([
        ['a is smaller', 1, 2, -1],
        ['a is greater', 2, 1, 1],
        ['only a is null', null, 5, -1],
        ['only b is null', 5, null, 1],
        ['both are null', null, null, 0],
    ])('returns the expected sign when %s', (_, a, b, expectedSign) => {
        expect(Math.sign(compareNullableNumbers(a, b))).toBe(expectedSign);
    });
});

describe('getRankingTitles', () => {
    it('returns the all-time titles when there is no season', () => {
        expect(getRankingTitles({ year: 0, quarter: 0 })).toEqual({
            season: 'Toutes les saisons cumulées',
            ranked: 'Joueurs classés (min. 10 matchs + 1 match récemment)',
        });
    });

    it('returns the season titles', () => {
        expect(getRankingTitles({ year: 2025, quarter: 1 })).toEqual({
            season: 'Année 2025 - Trimestre 1',
            ranked: 'Joueurs classés (min. 10 matchs)',
        });
    });
});

describe('getRowEntranceDelay', () => {
    it.each<[number, number]>([
        [0, 0],
        [1, 20],
        [2, 45],
        [3, 75],
        [4, 110],
        [5, 150],
        [6, 195],
        [7, 245],
        [8, 300],
        [9, 360],
        [10, 360],
        [50, 360],
    ])('returns the delay of the row at index %i', (index, expected) => {
        expect(getRowEntranceDelay(index)).toBe(expected);
    });
});

describe('getRowEntranceClassName', () => {
    it('returns one class per row, shared from the 10th row on', () => {
        expect(getRowEntranceClassName(0)).toBe('season-stats-row-entrance-0');
        expect(getRowEntranceClassName(9)).toBe('season-stats-row-entrance-9');
        expect(getRowEntranceClassName(50)).toBe('season-stats-row-entrance-9');
    });
});
