// Codes the UI can display, in the order of the current catalogue
export const ACHIEVEMENT_CODES = [
    'MATCHES_PLAYED',
    'WINS',
    'DISTINCT_PARTNERS',
    'ELO_PEAK',
    'SEASON_CHAMPION',
    'SEASON_TOP_TWO',
    'SEASON_TOP_THREE',
] as const;

export type AchievementCode = (typeof ACHIEVEMENT_CODES)[number];

export type AchievementLevel = {
    level: number;
    threshold: number;
    unlockedAt: string | null;
    // Share of the players with at least one match who unlocked this level, from 0 to 1, not rounded
    unlockedRatio: number;
};

export type PlayerAchievement = {
    // Kept as a string: the backend will add codes the UI does not know yet
    code: string;
    level: number;
    currentValue: number | null;
    levels: AchievementLevel[];
};
