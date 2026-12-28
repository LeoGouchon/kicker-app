import { describe, expect, it } from 'vitest';

import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import type { LiveMatchEvent } from '../../types/Match.type.ts';
import {
    canFinishWithScoreOnly,
    canRecord,
    canUndo,
    describeLastAction,
    getActionsLimit,
    getElapsedMs,
    getLiveScore,
    getMatchMinute,
    getMatchSummary,
    getPositions,
    getTimeLimit,
    getWinner,
    isMaybeSaved,
    nameLastAction,
    recordAction,
    toLiveMatchPayload,
    undoLastAction,
} from './liveMatch.ts';
import type { KeptLiveMatch, LimitLevel, LiveMatchAction, LiveMatchDelivery } from './liveMatch.type.ts';

const GOAL_A1: LiveMatchAction = { type: 'goal', team: 'A', playerId: 'a1' };
const GOAL_A2: LiveMatchAction = { type: 'goal', team: 'A', playerId: 'a2' };
const GOAL_B1: LiveMatchAction = { type: 'goal', team: 'B', playerId: 'b1' };
const SWAP_A: LiveMatchAction = { type: 'swap', team: 'A' };

const CONTRACT_ACTIONS: [LiveMatchAction, number][] = [
    [GOAL_A1, 1000],
    [SWAP_A, 2000],
    [GOAL_A1, 3000],
    [GOAL_A2, 4000],
    [{ type: 'own-goal', culpritTeam: 'A', playerId: 'a1' }, 5000],
    [{ type: 'goal', team: 'B', playerId: null }, 6000],
    [{ type: 'swap', team: 'B' }, 7000],
    [GOAL_B1, 8000],
    [{ type: 'goal', team: 'B', playerId: 'b2' }, 9000],
    [GOAL_A2, 10000],
    [GOAL_A2, 10001],
    [GOAL_A2, 10002],
    [GOAL_A2, 10003],
    [GOAL_A2, 10004],
    [GOAL_A2, 10005],
    [GOAL_A2, 10006],
];

const playAt = (match: KeptLiveMatch, actions: [LiveMatchAction, number][]): KeptLiveMatch =>
    actions.reduce((kept, [action, elapsedMs]) => recordAction(kept, action, kept.startedAt + elapsedMs), match);

const play = (match: KeptLiveMatch, ...actions: LiveMatchAction[]): KeptLiveMatch =>
    playAt(
        match,
        actions.map((action) => [action, 1000])
    );

const repeat = (action: LiveMatchAction, count: number): LiveMatchAction[] =>
    Array.from({ length: count }, () => action);

const buildSwaps = (count: number): LiveMatchEvent[] =>
    Array.from({ length: count }, () => ({ type: 'POSITION_SWAP', team: 'A', playerId: null, elapsedMs: 0 }));

describe('a live match', () => {
    it('replays the example of the contract', () => {
        const match = playAt(buildLiveMatch(), CONTRACT_ACTIONS);

        expect(getLiveScore(match.events)).toEqual({ A: 10, B: 4 });
        expect(getWinner(match.events)).toBe('A');
        expect(toLiveMatchPayload(match)).toStrictEqual({
            player1AId: 'a1',
            player2AId: 'a2',
            player1BId: 'b1',
            player2BId: 'b2',
            scoreA: 10,
            scoreB: 4,
            live: {
                id: match.id,
                startingAttackerAId: 'a1',
                startingAttackerBId: 'b1',
                events: [
                    { type: 'GOAL', team: 'A', playerId: 'a1', elapsedMs: 1000 },
                    { type: 'POSITION_SWAP', team: 'A', playerId: null, elapsedMs: 2000 },
                    { type: 'GOAL', team: 'A', playerId: 'a1', elapsedMs: 3000 },
                    { type: 'GOAL', team: 'A', playerId: 'a2', elapsedMs: 4000 },
                    { type: 'OWN_GOAL', team: 'B', playerId: 'a1', elapsedMs: 5000 },
                    { type: 'GOAL', team: 'B', playerId: null, elapsedMs: 6000 },
                    { type: 'POSITION_SWAP', team: 'B', playerId: null, elapsedMs: 7000 },
                    { type: 'GOAL', team: 'B', playerId: 'b1', elapsedMs: 8000 },
                    { type: 'GOAL', team: 'B', playerId: 'b2', elapsedMs: 9000 },
                    { type: 'GOAL', team: 'A', playerId: 'a2', elapsedMs: 10000 },
                    { type: 'GOAL', team: 'A', playerId: 'a2', elapsedMs: 10001 },
                    { type: 'GOAL', team: 'A', playerId: 'a2', elapsedMs: 10002 },
                    { type: 'GOAL', team: 'A', playerId: 'a2', elapsedMs: 10003 },
                    { type: 'GOAL', team: 'A', playerId: 'a2', elapsedMs: 10004 },
                    { type: 'GOAL', team: 'A', playerId: 'a2', elapsedMs: 10005 },
                    { type: 'GOAL', team: 'A', playerId: 'a2', elapsedMs: 10006 },
                ],
            },
        });
    });

    it('plays 1 vs 1 without positions', () => {
        const start = buildLiveMatch({ teamSize: 1 });

        expect(recordAction(start, SWAP_A, start.startedAt)).toBe(start);
        expect(getPositions(start)).toStrictEqual({ A: { attacker: 'playerA1' }, B: { attacker: 'playerB1' } });

        const match = play(start, ...repeat(GOAL_B1, 10));

        expect(toLiveMatchPayload(match)).toStrictEqual({
            player1AId: 'a1',
            player1BId: 'b1',
            scoreA: 0,
            scoreB: 10,
            live: { id: match.id, startingAttackerAId: null, startingAttackerBId: null, events: match.events },
        });
    });

    it('credits an own goal to the other team, in the name of the culprit', () => {
        const match = play(buildLiveMatch(), { type: 'own-goal', culpritTeam: 'B', playerId: 'b2' });

        expect(match.events).toEqual([{ type: 'OWN_GOAL', team: 'A', playerId: 'b2', elapsedMs: 1000 }]);
        expect(getLiveScore(match.events)).toEqual({ A: 1, B: 0 });
    });

    it('undoes several actions', () => {
        const before = play(buildLiveMatch(), GOAL_A1, SWAP_A);
        const after = play(before, GOAL_B1, SWAP_A, GOAL_A2);

        expect(getPositions(after).A).toEqual({ attacker: 'playerA1', defender: 'playerA2' });

        const undone = undoLastAction(undoLastAction(undoLastAction(after)));

        expect(undone).toEqual(before);
        expect(getLiveScore(undone.events)).toEqual({ A: 1, B: 0 });
        expect(getPositions(undone)).toEqual({
            A: { attacker: 'playerA2', defender: 'playerA1' },
            B: { attacker: 'playerB1', defender: 'playerB2' },
        });
    });

    it('reopens the match when the tenth goal is undone', () => {
        const won = play(buildLiveMatch(), ...repeat(GOAL_A1, 10));
        const reopened = undoLastAction(won);

        expect(getWinner(reopened.events)).toBeUndefined();
        expect(toLiveMatchPayload(reopened)).toBeUndefined();
        expect(getLiveScore(play(reopened, GOAL_B1).events)).toEqual({ A: 9, B: 1 });
    });

    it('refuses any action after the tenth goal', () => {
        const won = play(buildLiveMatch(), ...repeat(GOAL_A1, 10));

        expect(play(won, GOAL_A1)).toBe(won);
        expect(play(won, GOAL_B1)).toBe(won);
        expect(play(won, SWAP_A)).toBe(won);
        expect(play(won, { type: 'own-goal', culpritTeam: 'A', playerId: 'a1' })).toBe(won);
    });

    it('keeps whole and never decreasing times', () => {
        const match = playAt(buildLiveMatch(), [
            [GOAL_A1, -5000],
            [GOAL_A1, 1500.7],
            [GOAL_A1, 900],
            [GOAL_A1, 2000],
        ]);

        expect(match.events.map(({ elapsedMs }) => elapsedMs)).toEqual([0, 1500, 1500, 2000]);
        expect(getElapsedMs(match, match.startedAt)).toBe(2000);
    });

    it('accepts a tenth goal as the 50th action', () => {
        const match = play(buildLiveMatch({ events: buildSwaps(40) }), ...repeat(GOAL_A1, 10));

        expect(match.events).toHaveLength(50);
        expect(toLiveMatchPayload(match)).toMatchObject({ scoreA: 10, scoreB: 0 });
    });

    it('refuses to record after two hours, even once an action is undone', () => {
        const match = play(buildLiveMatch(), GOAL_A1, GOAL_A1);
        const undone = undoLastAction(match);
        const now = match.startedAt + 7_200_001;

        expect(recordAction(match, GOAL_A1, now)).toBe(match);
        expect(undone.events).toHaveLength(1);
        expect(recordAction(undone, GOAL_A1, now)).toBe(undone);
        expect(recordAction(undone, GOAL_A1, match.startedAt + 7_200_000).events).toHaveLength(2);
    });

    it('sums up goals, own goals and goals without a scorer', () => {
        expect(getMatchSummary(playAt(buildLiveMatch(), CONTRACT_ACTIONS))).toEqual({
            A: [
                { label: 'A1', isOwnGoal: false, count: 2 },
                { label: 'A2', isOwnGoal: false, count: 8 },
            ],
            B: [
                { label: 'A1', isOwnGoal: true, count: 1 },
                { label: 'B1', isOwnGoal: false, count: 1 },
                { label: 'B2', isOwnGoal: false, count: 1 },
                { label: null, isOwnGoal: false, count: 1 },
            ],
        });
    });
});

describe('recordAction', () => {
    it.each<[string, LiveMatchAction]>([
        ['a scorer of the other team', { type: 'goal', team: 'A', playerId: 'b1' }],
        ['an unknown scorer', { type: 'goal', team: 'A', playerId: 'someone' }],
        ['a culprit of the other team', { type: 'own-goal', culpritTeam: 'A', playerId: 'b1' }],
    ])('refuses %s', (_, action) => {
        const match = buildLiveMatch();

        expect(play(match, action)).toBe(match);
    });

    it('goes back to the live match when only the score was to be saved', () => {
        expect(play(buildLiveMatch({ isScoreOnly: true }), GOAL_A1).isScoreOnly).toBe(false);
    });

    it('refuses a 51st action', () => {
        const match = buildLiveMatch({ events: buildSwaps(50) });

        expect(play(match, GOAL_A1)).toBe(match);
    });
});

describe('undoLastAction', () => {
    it('makes a refused match recordable again', () => {
        const refused = buildLiveMatch({ events: buildSwaps(1), delivery: 'live-refused', isScoreOnly: true });

        expect(undoLastAction(refused)).toEqual({ ...refused, events: [], delivery: 'none', isScoreOnly: false });
    });

    it('changes nothing when there is nothing to undo or the match may be saved', () => {
        const empty = buildLiveMatch();
        const locked = buildLiveMatch({ events: buildSwaps(1), delivery: 'live-unknown' });

        expect(undoLastAction(empty)).toBe(empty);
        expect(undoLastAction(locked)).toBe(locked);
    });
});

describe('what each delivery allows', () => {
    it.each<[LiveMatchDelivery, { record: boolean; undo: boolean; scoreOnly: boolean; maybeSaved: boolean }]>([
        ['none', { record: true, undo: true, scoreOnly: true, maybeSaved: false }],
        ['live-unknown', { record: false, undo: false, scoreOnly: false, maybeSaved: true }],
        ['live-refused', { record: false, undo: true, scoreOnly: true, maybeSaved: false }],
        ['live-refused-after-unknown', { record: false, undo: false, scoreOnly: false, maybeSaved: true }],
        ['score-unknown', { record: false, undo: false, scoreOnly: false, maybeSaved: true }],
    ])('returns the expected values for %s', (delivery, expected) => {
        const match = buildLiveMatch({ events: buildSwaps(1), delivery });

        expect({
            record: canRecord(match, match.startedAt),
            undo: canUndo(match),
            scoreOnly: canFinishWithScoreOnly(match),
            maybeSaved: isMaybeSaved(delivery),
        }).toEqual(expected);
    });
});

describe('limits', () => {
    it.each<[number, LimitLevel]>([
        [39, 'none'],
        [40, 'near'],
        [49, 'near'],
        [50, 'reached'],
    ])('returns the level for %i actions', (count, expected) => {
        expect(getActionsLimit(count)).toBe(expected);
    });

    it.each<[number, LimitLevel]>([
        [6_599_999, 'none'],
        [6_600_000, 'near'],
        [7_200_000, 'near'],
        [7_200_001, 'reached'],
    ])('returns the level for %i ms', (elapsedMs, expected) => {
        expect(getTimeLimit(elapsedMs)).toBe(expected);
    });
});

describe('nameLastAction', () => {
    it('returns the action without its minute', () => {
        expect(nameLastAction(playAt(buildLiveMatch(), [[GOAL_A1, 673_000]]))).toBe('But de A1');
    });

    it('returns undefined before the first action', () => {
        expect(nameLastAction(buildLiveMatch())).toBeUndefined();
    });
});

describe('describeLastAction', () => {
    const match = buildLiveMatch({
        players: {
            playerA1: { id: 'a1', label: 'Léa M' },
            playerA2: { id: 'a2', label: 'Max D' },
            playerB1: { id: 'b1', label: 'Tom B' },
            playerB2: { id: 'b2', label: 'Ana R' },
        },
    });

    it.each<[string, LiveMatchAction]>([
        ['But de Léa M (12’)', GOAL_A1],
        ['But sans buteur, équipe A (12’)', { type: 'goal', team: 'A', playerId: null }],
        ['But contre son camp de Tom B (12’)', { type: 'own-goal', culpritTeam: 'B', playerId: 'b1' }],
        ['Échange de postes, équipe A (12’)', SWAP_A],
    ])('returns « %s »', (expected, action) => {
        expect(describeLastAction(playAt(match, [[action, 673_000]]))).toBe(expected);
    });

    it('returns undefined before the first action', () => {
        expect(describeLastAction(match)).toBeUndefined();
    });
});

describe('getMatchMinute', () => {
    it.each([
        [0, 1],
        [7_999, 1],
        [60_000, 1],
        [60_001, 2],
        [673_000, 12],
        [7_200_000, 120],
    ])('returns the minute under way at %i ms', (elapsedMs, expected) => {
        expect(getMatchMinute(elapsedMs)).toBe(expected);
    });
});
