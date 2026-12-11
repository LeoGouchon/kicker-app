export type Season = { year: number; quarter: number };

// Read in UTC to match how hubscore splits its seasons (calendar quarters)
export const getCurrentSeason = (now: Date = new Date()): Season => ({
    year: now.getUTCFullYear(),
    quarter: Math.floor(now.getUTCMonth() / 3) + 1,
});
