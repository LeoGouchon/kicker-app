import type { PlacedPlayers, TeamSize } from '../../utils/matchEntry.ts';

export type MatchFormValues = PlacedPlayers & {
    teamSize: TeamSize;
    scoreA?: number;
    scoreB?: number;
    code?: string;
};
