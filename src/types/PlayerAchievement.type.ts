export type AchievementLevel = {
    level: number;
    threshold: number;
    unlockedAt: string | null;
};

export type PlayerAchievement = {
    // Kept as a string: the backend will add codes the UI does not know yet
    code: string;
    level: number;
    currentValue: number | null;
    levels: AchievementLevel[];
};
