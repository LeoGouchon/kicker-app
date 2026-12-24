import { describe, expect, it } from 'vitest';

import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import type { LiveMatchEvent } from '../../types/Match.type.ts';
import {
    chooseScoreOnly,
    parseKeptLiveMatch,
    resumeLiveMatch,
    settleLiveSend,
    settleScoreSend,
    startLiveSend,
    startScoreSend,
} from './keptLiveMatch.ts';
import type { KeptLiveMatch, LiveMatchDelivery } from './liveMatch.type.ts';

const buildEvent = (overrides: Partial<LiveMatchEvent> = {}): LiveMatchEvent => ({
    type: 'GOAL',
    team: 'A',
    playerId: 'a1',
    elapsedMs: 1000,
    ...overrides,
});

const buildGoals = (count: number): LiveMatchEvent[] => Array.from({ length: count }, () => buildEvent());

const buildSwaps = (count: number): LiveMatchEvent[] =>
    Array.from({ length: count }, () => buildEvent({ type: 'POSITION_SWAP', playerId: null }));

const DELIVERIES: LiveMatchDelivery[] = [
    'none',
    'live-unknown',
    'live-refused',
    'live-refused-after-unknown',
    'score-unknown',
];

const buildFinished = (delivery: LiveMatchDelivery, isScoreOnly = false): KeptLiveMatch =>
    buildLiveMatch({ events: buildGoals(10), delivery, isScoreOnly });

describe('parseKeptLiveMatch', () => {
    it.each<[string, KeptLiveMatch]>([
        ['a match without any action', buildLiveMatch()],
        ['a one against one', buildLiveMatch({ teamSize: 1, events: buildGoals(3) })],
        [
            'every kind of action',
            buildLiveMatch({
                events: [
                    buildEvent({ elapsedMs: 0 }),
                    buildEvent({ playerId: null }),
                    buildEvent({ type: 'OWN_GOAL', team: 'B', playerId: 'a2' }),
                    buildEvent({ type: 'POSITION_SWAP', team: 'B', playerId: null, elapsedMs: 7_200_000 }),
                ],
            }),
        ],
        ['a tenth goal as the 50th action', buildLiveMatch({ events: [...buildSwaps(40), ...buildGoals(10)] })],
        ...DELIVERIES.map((delivery): [string, KeptLiveMatch] => [`the ${delivery} delivery`, buildFinished(delivery)]),
        ['a match to finish with its score only', buildLiveMatch({ isScoreOnly: true })],
    ])('reads back %s', (_, match) => {
        expect(parseKeptLiveMatch(JSON.stringify(match))).toEqual(match);
    });

    it('drops the unknown fields at every level', () => {
        const match = buildLiveMatch({ teamSize: 1, events: buildGoals(1) });
        const raw = JSON.stringify({
            ...match,
            token: 'secret',
            players: {
                playerA1: { ...match.players.playerA1, email: 'a1@test.fr' },
                playerB1: { ...match.players.playerB1, role: 'ADMIN' },
                playerA2: { id: 'a2', label: 'A2' },
            },
            events: [{ ...buildEvent(), accessCode: '1234' }],
        });

        expect(parseKeptLiveMatch(raw)).toStrictEqual(match);
    });

    it.each(['', '{', 'null', '12', '"text"', '[]', '{}'])('refuses the text %j', (raw) => {
        expect(parseKeptLiveMatch(raw)).toBeUndefined();
    });

    it.each(Object.keys(buildLiveMatch()))('refuses a match without %s', (field) => {
        expect(parseKeptLiveMatch(JSON.stringify({ ...buildLiveMatch(), [field]: undefined }))).toBeUndefined();
    });

    it.each<[string, Record<string, unknown>]>([
        ['another version', { version: 2 }],
        ['an id that is not a text', { id: 1 }],
        ['an empty id', { id: '' }],
        ['a start time that is not a number', { startedAt: '2026-12-23' }],
        ['a starter that is not a text', { starterId: 1 }],
        ['an unknown team size', { teamSize: 3 }],
        ['an unknown delivery', { delivery: 'sent' }],
        ['a score only flag that is not a boolean', { isScoreOnly: 'false' }],
        ['players that are not an object', { players: 'a1' }],
        ['a missing player', { players: { ...buildLiveMatch().players, playerB2: undefined } }],
        ['a player without id', { players: { ...buildLiveMatch().players, playerB2: { label: 'B2' } } }],
        ['a player without label', { players: { ...buildLiveMatch().players, playerB2: { id: 'b2' } } }],
        ['the same player twice', { players: { ...buildLiveMatch().players, playerB2: { id: 'a1', label: 'A1' } } }],
        ['actions that are not a list', { events: {} }],
        ['an action that is not an object', { events: [null] }],
    ])('refuses %s', (_, overrides) => {
        expect(parseKeptLiveMatch(JSON.stringify({ ...buildLiveMatch(), ...overrides }))).toBeUndefined();
    });

    it.each<[string, Record<string, unknown>]>([
        ['an unknown type', { type: 'FOUL' }],
        ['an unknown team', { team: 'C' }],
        ['a missing player field', { playerId: undefined }],
        ['a player id that is not a text', { playerId: 1 }],
        ['a time that is not a number', { elapsedMs: '1000' }],
        ['a time that is not an integer', { elapsedMs: 1.5 }],
        ['a negative time', { elapsedMs: -1 }],
        ['a time over 2 hours', { elapsedMs: 7_200_001 }],
        ['a scorer from the other team', { playerId: 'b1' }],
        ['a scorer who does not play', { playerId: 'c1' }],
        ['a culprit from the team that gets the goal', { type: 'OWN_GOAL' }],
        ['an own goal without culprit', { type: 'OWN_GOAL', playerId: null }],
        ['a swap with a player', { type: 'POSITION_SWAP' }],
    ])('refuses an action with %s', (_, overrides) => {
        const raw = JSON.stringify({ ...buildLiveMatch(), events: [{ ...buildEvent(), ...overrides }] });

        expect(parseKeptLiveMatch(raw)).toBeUndefined();
    });

    it.each<[string, KeptLiveMatch]>([
        ['a time that goes back', buildLiveMatch({ events: [buildEvent(), buildEvent({ elapsedMs: 999 })] })],
        ['more than 50 actions', buildLiveMatch({ events: buildSwaps(51) })],
        ['a goal after the tenth one', buildLiveMatch({ events: buildGoals(11) })],
        ['a swap after the tenth goal', buildLiveMatch({ events: [...buildGoals(10), ...buildSwaps(1)] })],
        ['a swap in a one against one', buildLiveMatch({ teamSize: 1, events: buildSwaps(1) })],
    ])('refuses %s', (_, match) => {
        expect(parseKeptLiveMatch(JSON.stringify(match))).toBeUndefined();
    });
});

describe('startLiveSend', () => {
    it.each<[LiveMatchDelivery, LiveMatchDelivery | undefined]>([
        ['none', 'live-unknown'],
        ['live-unknown', 'live-unknown'],
        ['live-refused', undefined],
        ['live-refused-after-unknown', undefined],
        ['score-unknown', undefined],
    ])('from %s gives %s', (delivery, expected) => {
        expect(startLiveSend(buildFinished(delivery))?.delivery).toBe(expected);
    });

    it('gives up the score only', () => {
        expect(startLiveSend(buildFinished('none', true))).toEqual(buildFinished('live-unknown'));
    });

    it('refuses a match without winner', () => {
        expect(startLiveSend(buildLiveMatch({ events: buildGoals(9) }))).toBeUndefined();
    });
});

describe('settleLiveSend', () => {
    it.each<[LiveMatchDelivery, 'refused' | 'unauthorized' | 'unknown', LiveMatchDelivery]>([
        ['none', 'unauthorized', 'none'],
        ['live-unknown', 'unauthorized', 'live-unknown'],
        ['none', 'unknown', 'live-unknown'],
        ['live-unknown', 'unknown', 'live-unknown'],
        ['none', 'refused', 'live-refused'],
        ['live-unknown', 'refused', 'live-refused-after-unknown'],
    ])('after a send from %s, %s gives %s', (previous, result, expected) => {
        expect(settleLiveSend(buildFinished('live-unknown'), previous, result)).toEqual(buildFinished(expected));
    });

    it.each(['refused', 'unauthorized', 'unknown'] as const)(
        'keeps the live send locked when %s comes after the score was sent',
        (result) => {
            const match = buildFinished('score-unknown', true);

            expect(settleLiveSend(match, 'live-unknown', result)).toEqual(match);
        }
    );
});

describe.each([
    { name: 'chooseScoreOnly', change: chooseScoreOnly, isScoreOnly: true },
    { name: 'resumeLiveMatch', change: resumeLiveMatch, isScoreOnly: false },
])('$name', ({ change, isScoreOnly }) => {
    it.each<LiveMatchDelivery>(['none', 'live-refused'])('is allowed from %s', (delivery) => {
        expect(change(buildFinished(delivery, !isScoreOnly))).toEqual(buildFinished(delivery, isScoreOnly));
    });

    it.each<LiveMatchDelivery>(['live-unknown', 'live-refused-after-unknown', 'score-unknown'])(
        'is refused from %s',
        (delivery) => {
            expect(change(buildFinished(delivery, !isScoreOnly))).toBeUndefined();
        }
    );
});

describe('startScoreSend', () => {
    it.each<[LiveMatchDelivery, LiveMatchDelivery | undefined]>([
        ['none', 'score-unknown'],
        ['live-refused', 'score-unknown'],
        ['score-unknown', 'score-unknown'],
        ['live-unknown', undefined],
        ['live-refused-after-unknown', undefined],
    ])('from %s gives %s', (delivery, expected) => {
        expect(startScoreSend(buildFinished(delivery, true))?.delivery).toBe(expected);
    });

    it.each(DELIVERIES)('is refused from %s when the score only is not chosen', (delivery) => {
        expect(startScoreSend(buildFinished(delivery))).toBeUndefined();
    });
});

describe('settleScoreSend', () => {
    it.each<[LiveMatchDelivery, boolean, LiveMatchDelivery]>([
        ['none', true, 'none'],
        ['live-refused', true, 'live-refused'],
        ['score-unknown', true, 'score-unknown'],
        ['none', false, 'score-unknown'],
        ['live-refused', false, 'score-unknown'],
        ['score-unknown', false, 'score-unknown'],
    ])('after a send from %s, a certain refusal (%s) gives %s', (previous, isCertainRefusal, expected) => {
        expect(settleScoreSend(buildFinished('score-unknown', true), previous, isCertainRefusal)).toEqual(
            buildFinished(expected, true)
        );
    });
});
