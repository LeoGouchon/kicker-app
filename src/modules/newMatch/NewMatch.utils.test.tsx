import { describe, expect, it } from 'vitest';

import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import type { CreateMatchPayload, LiveMatchEvent } from '../../types/Match.type.ts';
import type { TeamSide, TeamSize } from '../../utils/matchEntry.ts';
import type { MatchFormValues } from './NewMatch.type.ts';
import { getPrefilledValues, getScoreError, hasSamePlayers, toCreateMatchPayload } from './NewMatch.utils.tsx';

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

describe('getPrefilledValues', () => {
    const buildGoals = (team: TeamSide, count: number): LiveMatchEvent[] =>
        Array.from({ length: count }, () => ({ type: 'GOAL', team, playerId: null, elapsedMs: 1_000 }));
    const PLAYERS = { playerA1: 'a1', playerA2: 'a2', playerB1: 'b1', playerB2: 'b2' };

    it('leaves the scores to choose at 6 - 4', () => {
        const match = buildLiveMatch({ events: [...buildGoals('A', 6), ...buildGoals('B', 4)] });

        expect(getPrefilledValues(match)).toStrictEqual({ teamSize: 2, ...PLAYERS });
    });

    it('fills the scores at 10 - 4', () => {
        const match = buildLiveMatch({ events: [...buildGoals('B', 4), ...buildGoals('A', 10)] });

        expect(getPrefilledValues(match)).toStrictEqual({ teamSize: 2, ...PLAYERS, scoreA: 10, scoreB: 4 });
    });

    it('fills only two players in 1 against 1', () => {
        const match = buildLiveMatch({ teamSize: 1, events: buildGoals('B', 10) });

        expect(getPrefilledValues(match)).toStrictEqual({
            teamSize: 1,
            playerA1: 'a1',
            playerB1: 'b1',
            scoreA: 0,
            scoreB: 10,
        });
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

describe('hasSamePlayers', () => {
    const DUEL: CreateMatchPayload = { scoreA: 10, scoreB: 4, player1AId: 'a1', player1BId: 'b1' };
    const FOUR: CreateMatchPayload = { ...DUEL, player2AId: 'a2', player2BId: 'b2' };

    it.each<[string, TeamSize, CreateMatchPayload, boolean]>([
        ['the same four players', 2, FOUR, true],
        ['positions swapped in a team', 2, { ...FOUR, player1AId: 'a2', player2AId: 'a1' }, true],
        ['another player', 2, { ...FOUR, player2BId: 'c1' }, false],
        ['a player of each team swapped', 2, { ...FOUR, player1AId: 'b1', player1BId: 'a1' }, false],
        ['two of the four players', 2, DUEL, false],
        ['the same two players', 1, DUEL, true],
        ['the same two players on the other sides', 1, { ...DUEL, player1AId: 'b1', player1BId: 'a1' }, false],
        ['two more players', 1, FOUR, false],
    ])('compares the players of each team for %s', (_, teamSize, payload, expected) => {
        expect(hasSamePlayers(buildLiveMatch({ teamSize }), payload)).toBe(expected);
    });
});
