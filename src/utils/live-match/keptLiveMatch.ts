import type { LiveMatchEvent } from '../../types/Match.type.ts';
import { getOtherTeam, getPlayerSlots, type TeamSize } from '../matchEntry.ts';
import { canFinishWithScoreOnly, getWinner, isInTeam, MAX_ACTIONS, MAX_ELAPSED_MS } from './liveMatch.ts';
import type { KeptLiveMatch, LiveMatchDelivery } from './liveMatch.type.ts';

const DELIVERIES: LiveMatchDelivery[] = [
    'none',
    'live-unknown',
    'live-refused',
    'live-refused-after-unknown',
    'score-unknown',
];

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const isId = (value: unknown): value is string => typeof value === 'string' && value !== '';

const parseJson = (raw: string): unknown => {
    try {
        return JSON.parse(raw);
    } catch {
        return undefined;
    }
};

const parsePlayers = (value: unknown, teamSize: TeamSize): KeptLiveMatch['players'] | undefined => {
    if (!isRecord(value)) return undefined;

    const slots = getPlayerSlots(teamSize);
    const players: KeptLiveMatch['players'] = {};

    for (const slot of slots) {
        const player = value[slot];

        if (!isRecord(player) || !isId(player.id) || typeof player.label !== 'string') return undefined;

        players[slot] = { id: player.id, label: player.label };
    }

    return new Set(Object.values(players).map(({ id }) => id)).size === slots.length ? players : undefined;
};

const parseEvent = (value: unknown): LiveMatchEvent | undefined => {
    if (!isRecord(value)) return undefined;

    const { type, team, playerId, elapsedMs } = value;

    if (type !== 'GOAL' && type !== 'OWN_GOAL' && type !== 'POSITION_SWAP') return undefined;
    if (team !== 'A' && team !== 'B') return undefined;
    if (playerId !== null && typeof playerId !== 'string') return undefined;
    if (typeof elapsedMs !== 'number' || !Number.isInteger(elapsedMs)) return undefined;

    return { type, team, playerId, elapsedMs };
};

const isEventAllowed = (match: KeptLiveMatch, { type, team, playerId }: LiveMatchEvent): boolean => {
    switch (type) {
        case 'GOAL':
            return playerId === null || isInTeam(match, team, playerId);
        case 'OWN_GOAL':
            return playerId !== null && isInTeam(match, getOtherTeam(team), playerId);
        case 'POSITION_SWAP':
            return playerId === null && match.teamSize === 2;
    }
};

const areEventsAllowed = (match: KeptLiveMatch): boolean => {
    const { events } = match;

    return (
        events.length <= MAX_ACTIONS &&
        !getWinner(events.slice(0, -1)) &&
        events.every(
            (event, index) =>
                event.elapsedMs >= (events[index - 1]?.elapsedMs ?? 0) &&
                event.elapsedMs <= MAX_ELAPSED_MS &&
                isEventAllowed(match, event)
        )
    );
};

export const parseKeptLiveMatch = (raw: string): KeptLiveMatch | undefined => {
    const value = parseJson(raw);

    if (!isRecord(value) || value.version !== 1) return undefined;

    const { id, startedAt, starterId, teamSize, isScoreOnly } = value;
    const delivery = DELIVERIES.find((known) => known === value.delivery);

    if (!isId(id) || !isId(starterId) || !delivery || typeof isScoreOnly !== 'boolean') return undefined;
    if (typeof startedAt !== 'number' || !Number.isFinite(startedAt)) return undefined;
    if ((teamSize !== 1 && teamSize !== 2) || !Array.isArray(value.events)) return undefined;

    const players = parsePlayers(value.players, teamSize);
    const events = value.events.map(parseEvent).filter((event) => event !== undefined);

    if (!players || events.length !== value.events.length) return undefined;

    const match: KeptLiveMatch = {
        version: 1,
        id,
        startedAt,
        starterId,
        teamSize,
        players,
        events,
        delivery,
        isScoreOnly,
    };

    return areEventsAllowed(match) ? match : undefined;
};

export const startLiveSend = (match: KeptLiveMatch): KeptLiveMatch | undefined =>
    (match.delivery === 'none' || match.delivery === 'live-unknown') && getWinner(match.events)
        ? { ...match, delivery: 'live-unknown', isScoreOnly: false }
        : undefined;

export const settleLiveSend = (
    match: KeptLiveMatch,
    previous: LiveMatchDelivery,
    result: 'refused' | 'unauthorized' | 'unknown'
): KeptLiveMatch => {
    // Another tab has sent the score meanwhile: a late response must not unlock the live send
    if (match.delivery === 'score-unknown') return match;

    const settle = (delivery: LiveMatchDelivery): KeptLiveMatch => ({ ...match, delivery, isScoreOnly: false });

    switch (result) {
        case 'unauthorized':
            return settle(previous);
        case 'unknown':
            return settle('live-unknown');
        case 'refused':
            return settle(previous === 'live-unknown' ? 'live-refused-after-unknown' : 'live-refused');
    }
};

export const chooseScoreOnly = (match: KeptLiveMatch): KeptLiveMatch | undefined =>
    canFinishWithScoreOnly(match) ? { ...match, isScoreOnly: true } : undefined;

export const resumeLiveMatch = (match: KeptLiveMatch): KeptLiveMatch | undefined =>
    canFinishWithScoreOnly(match) ? { ...match, isScoreOnly: false } : undefined;

export const startScoreSend = (match: KeptLiveMatch): KeptLiveMatch | undefined =>
    match.isScoreOnly && (canFinishWithScoreOnly(match) || match.delivery === 'score-unknown')
        ? { ...match, delivery: 'score-unknown' }
        : undefined;

export const settleScoreSend = (
    match: KeptLiveMatch,
    previous: LiveMatchDelivery,
    isCertainRefusal: boolean
): KeptLiveMatch => ({ ...match, delivery: isCertainRefusal ? previous : 'score-unknown', isScoreOnly: true });
