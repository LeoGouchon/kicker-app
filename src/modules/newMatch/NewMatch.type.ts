export type TeamSide = 'A' | 'B';

export type TeamSize = 1 | 2;

export type PlayerSlotName = 'playerA1' | 'playerA2' | 'playerB1' | 'playerB2';

export type PlacedPlayers = Partial<Record<PlayerSlotName, string>>;

export type MatchFormValues = PlacedPlayers & {
    teamSize: TeamSize;
    scoreA?: number;
    scoreB?: number;
    code?: string;
};
