import type { LiveMatchEvent } from '../../types/Match.type.ts';
import type { PlayerSlotName, TeamSide, TeamSize } from '../matchEntry.ts';

export type KeptPlayer = { id: string; label: string };

// 'live-unknown' and 'score-unknown' are written before the request leaves: closing the page counts as no response
export type LiveMatchDelivery =
    'none' | 'live-unknown' | 'live-refused' | 'live-refused-after-unknown' | 'score-unknown';

export type KeptLiveMatch = {
    version: 1;
    id: string;
    startedAt: number;
    starterId: string;
    teamSize: TeamSize;
    players: Partial<Record<PlayerSlotName, KeptPlayer>>;
    events: LiveMatchEvent[];
    delivery: LiveMatchDelivery;
    isScoreOnly: boolean;
};

export type LiveMatchAction =
    | { type: 'goal'; team: TeamSide; playerId: string | null }
    | { type: 'own-goal'; culpritTeam: TeamSide; playerId: string }
    | { type: 'swap'; team: TeamSide };

export type LimitLevel = 'none' | 'near' | 'reached';
