import type { PlayerStats } from '../../types/PlayerStats.type.ts';
import type { Season } from '../../utils/currentSeason.ts';

// The whole value must be a lowercase UUID: it is used in API paths
const PLAYER_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const isPlayerId = (value: string | undefined): value is string =>
    value !== undefined && PLAYER_ID_PATTERN.test(value);

export type StatsSummary = { winRate: string; elo: string };

type StatsForSummary = Pick<PlayerStats['allTimeStats'], 'wins' | 'losses' | 'eloHistory'>;

export const getStatsSummary = (stats: StatsForSummary | undefined): StatsSummary => {
    // The API sends null wins and losses for a player without any match
    const wins = stats?.wins ?? 0;
    const total = wins + (stats?.losses ?? 0);
    const lastElo = stats?.eloHistory.at(-1)?.elo;

    return {
        winRate: total === 0 ? '—' : `${((wins / total) * 100).toFixed(0)}%`,
        elo: lastElo === undefined ? '???' : String(lastElo),
    };
};

export const findSeasonStats = <T extends Season>(seasonalStats: T[], season: Season): T | undefined =>
    seasonalStats.find(({ year, quarter }) => year === season.year && quarter === season.quarter);
