import type { CreateLiveMatchPayload, LiveMatchEvent } from '../../types/Match.type.ts';
import {
    getOtherTeam,
    getPlayerSlots,
    getSlotTeam,
    type PlayerSlotName,
    type TeamSide,
    WINNING_SCORE,
} from '../matchEntry.ts';
import type { KeptLiveMatch, LimitLevel, LiveMatchAction, LiveMatchDelivery } from './liveMatch.type.ts';

export const MAX_ACTIONS = 50;
export const NEAR_ACTIONS = 40;
export const MAX_ELAPSED_MS = 7_200_000;
export const NEAR_ELAPSED_MS = 6_600_000;

const MINUTE_MS = 60_000;

type TeamPositions = { attacker: PlayerSlotName; defender?: PlayerSlotName };

type SummaryLine = { label: string | null; isOwnGoal: boolean; count: number };

export const getLiveScore = (events: LiveMatchEvent[]): Record<TeamSide, number> => {
    const countGoals = (side: TeamSide) =>
        events.filter(({ type, team }) => type !== 'POSITION_SWAP' && team === side).length;

    return { A: countGoals('A'), B: countGoals('B') };
};

export const getWinner = (events: LiveMatchEvent[]): TeamSide | undefined => {
    const score = getLiveScore(events);

    if (score.A >= WINNING_SCORE) return 'A';
    if (score.B >= WINNING_SCORE) return 'B';

    return undefined;
};

export const getPositions = ({ teamSize, events }: KeptLiveMatch): Record<TeamSide, TeamPositions> => {
    if (teamSize === 1) return { A: { attacker: 'playerA1' }, B: { attacker: 'playerB1' } };

    const isSwapped = (side: TeamSide) =>
        events.filter(({ type, team }) => type === 'POSITION_SWAP' && team === side).length % 2 === 1;

    return {
        A: isSwapped('A')
            ? { attacker: 'playerA2', defender: 'playerA1' }
            : { attacker: 'playerA1', defender: 'playerA2' },
        B: isSwapped('B')
            ? { attacker: 'playerB2', defender: 'playerB1' }
            : { attacker: 'playerB1', defender: 'playerB2' },
    };
};

export const getElapsedMs = ({ startedAt, events }: KeptLiveMatch, now: number): number =>
    // The device clock can go back
    Math.max(0, events.at(-1)?.elapsedMs ?? 0, Math.floor(now - startedAt));

export const getActionsLimit = (count: number): LimitLevel => {
    if (count >= MAX_ACTIONS) return 'reached';

    return count >= NEAR_ACTIONS ? 'near' : 'none';
};

export const getTimeLimit = (elapsedMs: number): LimitLevel => {
    // The server still accepts exactly 2 hours
    if (elapsedMs > MAX_ELAPSED_MS) return 'reached';

    return elapsedMs >= NEAR_ELAPSED_MS ? 'near' : 'none';
};

export const canRecord = (match: KeptLiveMatch, now: number): boolean =>
    match.delivery === 'none' &&
    !getWinner(match.events) &&
    getActionsLimit(match.events.length) !== 'reached' &&
    getTimeLimit(getElapsedMs(match, now)) !== 'reached';

export const isInTeam = ({ teamSize, players }: KeptLiveMatch, team: TeamSide, playerId: string): boolean =>
    getPlayerSlots(teamSize).some((slot) => getSlotTeam(slot) === team && players[slot]?.id === playerId);

const toEvent = (match: KeptLiveMatch, action: LiveMatchAction, elapsedMs: number): LiveMatchEvent | undefined => {
    switch (action.type) {
        case 'goal':
            return action.playerId === null || isInTeam(match, action.team, action.playerId)
                ? { type: 'GOAL', team: action.team, playerId: action.playerId, elapsedMs }
                : undefined;
        case 'own-goal':
            return isInTeam(match, action.culpritTeam, action.playerId)
                ? {
                      type: 'OWN_GOAL',
                      team: getOtherTeam(action.culpritTeam),
                      playerId: action.playerId,
                      elapsedMs,
                  }
                : undefined;
        case 'swap':
            return match.teamSize === 2
                ? { type: 'POSITION_SWAP', team: action.team, playerId: null, elapsedMs }
                : undefined;
    }
};

export const recordAction = (match: KeptLiveMatch, action: LiveMatchAction, now: number): KeptLiveMatch => {
    if (!canRecord(match, now)) return match;

    const event = toEvent(match, action, getElapsedMs(match, now));

    return event ? { ...match, events: [...match.events, event], isScoreOnly: false } : match;
};

export const canFinishWithScoreOnly = ({ delivery }: KeptLiveMatch): boolean =>
    delivery === 'none' || delivery === 'live-refused';

/** Something was sent without a clear answer: the match may be saved without this device knowing it. */
export const isMaybeSaved = (delivery: LiveMatchDelivery): boolean =>
    delivery !== 'none' && delivery !== 'live-refused';

export const canUndo = ({ events, delivery }: KeptLiveMatch): boolean =>
    events.length > 0 && (delivery === 'none' || delivery === 'live-refused');

export const undoLastAction = (match: KeptLiveMatch): KeptLiveMatch =>
    canUndo(match) ? { ...match, events: match.events.slice(0, -1), delivery: 'none', isScoreOnly: false } : match;

const getPlayerLabel = ({ players }: KeptLiveMatch, playerId: string | null): string | null =>
    Object.values(players).find(({ id }) => id === playerId)?.label ?? null;

export const getMatchMinute = (elapsedMs: number): number => Math.max(1, Math.ceil(elapsedMs / MINUTE_MS));

export const nameLastAction = (match: KeptLiveMatch): string | undefined => {
    const event = match.events.at(-1);

    if (!event) return undefined;

    const label = getPlayerLabel(match, event.playerId);

    switch (event.type) {
        case 'GOAL':
            return label ? `But de ${label}` : `But sans buteur, équipe ${event.team}`;
        case 'OWN_GOAL':
            return `But contre son camp de ${label}`;
        case 'POSITION_SWAP':
            return `Échange de postes, équipe ${event.team}`;
    }
};

export const describeLastAction = (match: KeptLiveMatch): string | undefined => {
    const event = match.events.at(-1);

    return event && `${nameLastAction(match)} (${getMatchMinute(event.elapsedMs)}’)`;
};

export const getMatchSummary = (match: KeptLiveMatch): Record<TeamSide, SummaryLine[]> => {
    const getTeamLines = (side: TeamSide): SummaryLine[] => {
        const goals = match.events.filter(({ type, team }) => type !== 'POSITION_SWAP' && team === side);
        // By id, as two players can share a label; a player is never both scorer and culprit for the same team
        const playerIds = [...new Set(goals.map(({ playerId }) => playerId))];

        return [...playerIds.filter((id) => id !== null), ...playerIds.filter((id) => id === null)].map((playerId) => {
            const playerGoals = goals.filter((goal) => goal.playerId === playerId);

            return {
                label: getPlayerLabel(match, playerId),
                isOwnGoal: playerGoals.some(({ type }) => type === 'OWN_GOAL'),
                count: playerGoals.length,
            };
        });
    };

    return { A: getTeamLines('A'), B: getTeamLines('B') };
};

export const toLiveMatchPayload = (match: KeptLiveMatch): CreateLiveMatchPayload | undefined => {
    const { id, teamSize, events } = match;
    const { playerA1, playerA2, playerB1, playerB2 } = match.players;

    if (!getWinner(events) || !playerA1 || !playerB1) return undefined;

    const score = getLiveScore(events);
    const payload = { player1AId: playerA1.id, player1BId: playerB1.id, scoreA: score.A, scoreB: score.B };

    if (teamSize === 1) {
        return { ...payload, live: { id, startingAttackerAId: null, startingAttackerBId: null, events } };
    }

    if (!playerA2 || !playerB2) return undefined;

    return {
        ...payload,
        player2AId: playerA2.id,
        player2BId: playerB2.id,
        live: { id, startingAttackerAId: playerA1.id, startingAttackerBId: playerB1.id, events },
    };
};
