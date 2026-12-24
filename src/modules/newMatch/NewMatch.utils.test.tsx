import { describe, expect, it } from 'vitest';

import type { MatchFormValues } from './NewMatch.type.ts';
import { getScoreError, toCreateMatchPayload } from './NewMatch.utils.tsx';

const buildValues = (overrides: Partial<MatchFormValues> = {}): MatchFormValues => ({
    teamSize: 2,
    playerA1: 'lea',
    playerA2: 'max',
    playerB1: 'tom',
    playerB2: 'ana',
    scoreA: 10,
    scoreB: 7,
    ...overrides,
});

describe('getScoreError', () => {
    const MISSING = 'Veuillez choisir un score';
    const BOTH_WIN = 'Une seule équipe peut avoir 10';
    const NO_WINNER = 'Un des deux scores doit être égal à 10';

    it.each<[number | undefined, number | undefined, string | undefined, string | undefined]>([
        [10, 0, undefined, undefined],
        [0, 10, undefined, undefined],
        [10, 9, undefined, undefined],
        [10, 10, BOTH_WIN, BOTH_WIN],
        [0, 0, NO_WINNER, NO_WINNER],
        [7, 0, NO_WINNER, NO_WINNER],
        [0, 7, NO_WINNER, NO_WINNER],
        [7, 3, NO_WINNER, NO_WINNER],
        [10, undefined, undefined, MISSING],
        [0, undefined, undefined, MISSING],
    ])('returns the expected errors for %s - %s', (scoreA, scoreB, expectedA, expectedB) => {
        expect(getScoreError(scoreA, scoreB)).toBe(expectedA);
        expect(getScoreError(scoreB, scoreA)).toBe(expectedB);
    });
});

describe('toCreateMatchPayload', () => {
    it('returns the four players in 2 against 2', () => {
        expect(toCreateMatchPayload(buildValues())).toStrictEqual({
            scoreA: 10,
            scoreB: 7,
            player1AId: 'lea',
            player2AId: 'max',
            player1BId: 'tom',
            player2BId: 'ana',
        });
    });

    it('leaves out the remaining second players in 1 against 1', () => {
        expect(toCreateMatchPayload(buildValues({ teamSize: 1 }))).toStrictEqual({
            scoreA: 10,
            scoreB: 7,
            player1AId: 'lea',
            player1BId: 'tom',
        });
    });

    it('keeps a score of 0', () => {
        expect(toCreateMatchPayload(buildValues({ scoreB: 0 }))).toMatchObject({ scoreA: 10, scoreB: 0 });
    });

    it.each<[string, Partial<MatchFormValues>]>([
        ['a first player is missing', { playerA1: undefined }],
        ['a second player is missing', { playerB2: undefined }],
        ['a player is placed twice', { playerB2: 'lea' }],
        ['a score is missing', { scoreB: undefined }],
        ['the score is invalid', { scoreB: 10 }],
    ])('returns undefined when %s', (_, overrides) => {
        expect(toCreateMatchPayload(buildValues(overrides))).toBeUndefined();
    });
});
