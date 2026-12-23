import { describe, expect, it } from 'vitest';

import type { CreateMatchPayload, Match } from '../../types/Match.type.ts';
import type { Player, PlayerMatchContext } from '../../types/Player.type.ts';
import type { MatchFormValues, PlacedPlayers, PlayerSlotName, TeamSide, TeamSize } from './NewMatch.type.ts';
import {
    findSimilarMatch,
    formatMatchSummary,
    getNextEmptySlot,
    getPlayerLabels,
    getPlayerSlots,
    getScoreError,
    getSlotTeam,
    toCreateMatchPayload,
} from './NewMatch.utils.tsx';

const NOW = new Date('2026-12-23T12:00:00Z');

const buildPlayer = (id: string, firstname: string, lastname: string): Player & PlayerMatchContext => ({
    id,
    firstname,
    lastname,
    globalEloBeforeMatch: 1000,
    seasonalEloBeforeMatch: 1000,
});

const LEA = buildPlayer('lea', 'léa', 'martin');
const MAX = buildPlayer('max', 'max', 'dupont');
const TOM = buildPlayer('tom', 'tom', 'bernard');
const ANA = buildPlayer('ana', 'ana', 'robin');
const ZOE = buildPlayer('zoe', 'zoé', 'petit');

const buildMatch = (overrides: Partial<Match> = {}): Match => ({
    id: 'match-1',
    scoreA: 7,
    scoreB: 10,
    createdAt: '2026-12-23T11:30:00Z',
    player1A: ANA,
    player2A: TOM,
    player1B: MAX,
    player2B: LEA,
    winChanceTeamA: 50,
    winChanceTeamB: 50,
    eloWinTeamA: 10,
    eloWinTeamB: 10,
    ...overrides,
});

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

describe('getPlayerSlots', () => {
    it.each<[TeamSize, PlayerSlotName[]]>([
        [1, ['playerA1', 'playerB1']],
        [2, ['playerA1', 'playerA2', 'playerB1', 'playerB2']],
    ])('returns the slots in order for %s player(s) per team', (teamSize, expected) => {
        expect(getPlayerSlots(teamSize)).toEqual(expected);
    });
});

describe('getSlotTeam', () => {
    it.each<[PlayerSlotName, TeamSide]>([
        ['playerA1', 'A'],
        ['playerA2', 'A'],
        ['playerB1', 'B'],
        ['playerB2', 'B'],
    ])('returns the team of %s', (slot, expected) => {
        expect(getSlotTeam(slot)).toBe(expected);
    });
});

describe('getNextEmptySlot', () => {
    it.each<[string, PlacedPlayers, TeamSize, PlayerSlotName, PlayerSlotName | undefined]>([
        ['A2 after A1', { playerA1: 'lea' }, 2, 'playerA1', 'playerA2'],
        ['A2 when B2 is filled last', { playerA1: 'lea', playerB1: 'tom', playerB2: 'ana' }, 2, 'playerB2', 'playerA2'],
        [
            'nothing when every slot is filled',
            { playerA1: 'lea', playerA2: 'max', playerB1: 'tom', playerB2: 'ana' },
            2,
            'playerB2',
            undefined,
        ],
        ['B1 after A1 in 1 against 1', { playerA1: 'lea' }, 1, 'playerA1', 'playerB1'],
    ])('returns %s', (_, players, teamSize, current, expected) => {
        expect(getNextEmptySlot(players, teamSize, current)).toBe(expected);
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

describe('findSimilarMatch', () => {
    const payload: CreateMatchPayload = {
        scoreA: 10,
        scoreB: 7,
        player1AId: 'lea',
        player2AId: 'max',
        player1BId: 'tom',
        player2BId: 'ana',
    };

    it.each<[string, Partial<Match>]>([
        ['the sides and the order of the players differ', {}],
        ['it was created just under an hour ago', { createdAt: '2026-12-23T11:00:01Z' }],
        ['its date is slightly in the future', { createdAt: '2026-12-23T12:00:30Z' }],
    ])('returns the match when %s', (_, overrides) => {
        const match = buildMatch(overrides);

        expect(findSimilarMatch(payload, [match], NOW)).toBe(match);
    });

    it.each<[string, Partial<Match>]>([
        ['the score differs', { scoreA: 6 }],
        ['the other team won', { scoreA: 10, scoreB: 7 }],
        ['a player differs', { player1A: ZOE }],
        ['partners are swapped between teams', { player2A: LEA, player2B: TOM }],
        ['it was created an hour ago', { createdAt: '2026-12-23T11:00:00Z' }],
    ])('returns undefined when %s', (_, overrides) => {
        expect(findSimilarMatch(payload, [buildMatch(overrides)], NOW)).toBeUndefined();
    });

    it('returns a 1 against 1 match whose second players are null', () => {
        // The API sends null where the type says undefined
        const match = { ...buildMatch({ player1A: TOM, player1B: LEA }), player2A: null, player2B: null };
        const matches = [match] as unknown as Match[];

        expect(findSimilarMatch({ scoreA: 10, scoreB: 7, player1AId: 'lea', player1BId: 'tom' }, matches, NOW)).toBe(
            match
        );
    });
});

describe('getPlayerLabels', () => {
    it('returns the full name only for players sharing the same short name', () => {
        const labels = getPlayerLabels([LEA, buildPlayer('lea-2', 'Lea', 'Morel'), TOM]);

        expect([...labels]).toEqual([
            ['lea', 'Léa Martin'],
            ['lea-2', 'Lea Morel'],
            ['tom', 'Tom B'],
        ]);
    });

    it('returns the first name alone without a last name', () => {
        expect(getPlayerLabels([buildPlayer('tom', 'tom', '')]).get('tom')).toBe('Tom');
    });
});

describe('formatMatchSummary', () => {
    const match = buildMatch({ player1A: LEA, player2A: MAX, player1B: TOM, player2B: ANA, scoreA: 10, scoreB: 7 });

    it('returns both teams around the score', () => {
        expect(formatMatchSummary(match, getPlayerLabels([LEA, MAX, TOM, ANA]))).toBe(
            'Léa M / Max D 10-7 Tom B / Ana R'
        );
    });

    it('uses the given labels, and the short name for a player without one', () => {
        expect(formatMatchSummary(match, new Map([['lea', 'Léa Martin']]))).toBe(
            'Léa Martin / Max D 10-7 Tom B / Ana R'
        );
    });

    it('returns one player per team in 1 against 1', () => {
        expect(formatMatchSummary({ ...match, player2A: undefined, player2B: undefined }, new Map())).toBe(
            'Léa M 10-7 Tom B'
        );
    });
});
