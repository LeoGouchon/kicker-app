export type Season = { year: number; quarter: number };

// Read in UTC to match how hubscore splits its seasons (calendar quarters)
export const getCurrentSeason = (now: Date = new Date()): Season => ({
    year: now.getUTCFullYear(),
    quarter: Math.floor(now.getUTCMonth() / 3) + 1,
});

/** Share of the current season already elapsed, from 0 to 1, in UTC like `getCurrentSeason`. */
export const getSeasonProgress = (now: Date = new Date()): number => {
    const { year, quarter } = getCurrentSeason(now);
    const start = Date.UTC(year, (quarter - 1) * 3, 1);
    const end = Date.UTC(year, quarter * 3, 1);
    return Math.min(1, Math.max(0, (now.getTime() - start) / (end - start)));
};
