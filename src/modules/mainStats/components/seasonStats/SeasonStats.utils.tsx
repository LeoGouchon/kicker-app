type RankEvolutionInput = {
    rank: number;
    rankLastWeek: number | null;
    eloLastWeek: number | null;
};

// Positive = the player climbed. 'new' = just reached the ranking. null = back from inactivity.
export const getRankEvolution = ({ rank, rankLastWeek, eloLastWeek }: RankEvolutionInput): number | 'new' | null => {
    if (rankLastWeek !== null) return rankLastWeek - rank;

    return eloLastWeek === null ? 'new' : null;
};

export const getUnrankedTag = ({ currentElo }: { currentElo: number | null }): 'new' | 'inactive' =>
    currentElo === null ? 'new' : 'inactive';

// Table sorter: null counts as the smallest value
export const compareNullableNumbers = (a: number | null, b: number | null): number => {
    if (a === null && b === null) return 0;
    if (a === null) return -1;
    if (b === null) return 1;

    return a - b;
};

export type RankingTitles = { season: string; ranked: string };

// Year 0 stands for the all-time ranking
export const getRankingTitles = ({ year, quarter }: { year: number; quarter: number }): RankingTitles =>
    year === 0
        ? {
              season: 'Toutes les saisons cumulées',
              ranked: 'Joueurs classés (min. 10 matchs + 1 match récemment)',
          }
        : { season: `Année ${year} - Trimestre ${quarter}`, ranked: 'Joueurs classés (min. 10 matchs)' };

// Beyond this count the rows enter together: a long ranking is not slower to read
export const ROW_ENTRANCE_COUNT = 10;
export const ROW_ENTRANCE_DURATION_MS = 240;

const FIRST_ROW_GAP_MS = 20;
const ROW_GAP_STEP_MS = 5;
const MAX_ROW_GAP_MS = 60;

const getEntranceRank = (index: number): number => Math.min(index, ROW_ENTRANCE_COUNT - 1);

// The gap between two rows grows, so the succession eases out like each row does
export const getRowEntranceDelay = (index: number): number =>
    Array.from({ length: getEntranceRank(index) }, (_, i) =>
        Math.min(FIRST_ROW_GAP_MS + ROW_GAP_STEP_MS * i, MAX_ROW_GAP_MS)
    ).reduce((total, gap) => total + gap, 0);

export const getRowEntranceClassName = (index: number): string => `season-stats-row-entrance-${getEntranceRank(index)}`;
