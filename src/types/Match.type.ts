import type { Player, PlayerMatchContext } from './Player.type.ts';

export type Match = {
    id: string;
    scoreA: number;
    scoreB: number;
    createdAt: string;
    player1A: Player & PlayerMatchContext;
    player2A?: Player & PlayerMatchContext;
    player1B: Player & PlayerMatchContext;
    player2B?: Player & PlayerMatchContext;
    deltaElo?: number;
    deltaEloSeasonal?: number;
    winChanceTeamA: number;
    winChanceTeamB: number;
    eloWinTeamA: number;
    eloWinTeamB: number;
};

export type CreateMatchPayload = {
    scoreA: number;
    scoreB: number;
    player1AId: string;
    player2AId?: string;
    player1BId: string;
    player2BId?: string;
};

export type LiveMatchEvent = {
    type: 'GOAL' | 'OWN_GOAL' | 'POSITION_SWAP';
    // For an own goal, the team that gets the goal
    team: 'A' | 'B';
    playerId: string | null;
    elapsedMs: number;
};

export type LiveMatch = {
    id: string;
    startingAttackerAId: string | null;
    startingAttackerBId: string | null;
    events: LiveMatchEvent[];
};

export type CreateLiveMatchPayload = CreateMatchPayload & { live: LiveMatch };
