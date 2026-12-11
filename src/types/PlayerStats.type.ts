export type EloHistory = {
    date: string;
    elo: number;
    max: number;
    min: number;
    firstQuartile: number;
    thirdQuartile: number;
};

export type PlayerStats = {
    id: string;
    firstname: string;
    lastname: string;
    statsPerPartner: {
        id: string;
        firstname: string;
        lastname: string;
        wins: number;
        loses: number;
    }[];
    statsPerOpponent: {
        id: string;
        firstname: string;
        lastname: string;
        wins: number;
        loses: number;
    }[];
    seasonalStats: {
        year: number;
        quarter: number;
        rank: number;
        wins: number;
        losses: number;
        eloHistory: EloHistory[];
    }[];
    allTimeStats: {
        // null for a player without any match
        wins: number | null;
        losses: number | null;
        rank: number;
        eloHistory: EloHistory[];
    };
};
