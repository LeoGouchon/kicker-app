import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { DuoStats } from '../../types/DuoStats.type.ts';
import type { GlobalStats } from '../../types/GlobalStats.type.ts';
import type { PlayerStats } from '../../types/PlayerStats.type.ts';
import type { SeasonsStats } from '../../types/SeasonsStats.type.ts';
import { api } from '../../utils/api.ts';
import { playerAchievementKeys } from '../api/usePlayerAchievement.ts';

type GlobalStatsParams = { year?: number; quarter?: number };

export const statsKeys = {
    all: ['stats'] as const,
    // Without a full season the endpoint is the overall ranking, whatever the shape of the params: one cache entry
    global: ({ year, quarter }: GlobalStatsParams) =>
        [...statsKeys.all, 'global', year && quarter ? { year, quarter } : {}] as const,
    seasons: () => [...statsKeys.all, 'seasons'] as const,
    player: (playerId: string | undefined) => [...statsKeys.all, 'player', playerId] as const,
    duo: () => [...statsKeys.all, 'duo'] as const,
};

export const useGetGlobalStats = ({ year, quarter }: GlobalStatsParams = {}) => {
    return useQuery({
        queryKey: statsKeys.global({ year, quarter }),
        queryFn: async (): Promise<GlobalStats[]> => {
            const endpoint = year && quarter ? `/kicker/stats/season/${year}/${quarter}` : '/kicker/stats/global';
            const res = await api.get(endpoint);
            return res.data;
        },
        placeholderData: keepPreviousData,
    });
};

export const useResetElo = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            await api.post('/kicker/matches/recalculate-elo');
        },
        // The recalculation re-evaluates every player's achievements, so all of them are refreshed
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: statsKeys.all }),
                queryClient.invalidateQueries({ queryKey: playerAchievementKeys.all }),
            ]),
    });
};

export const useGetSeasonsStats = () => {
    return useQuery({
        queryKey: statsKeys.seasons(),
        queryFn: async (): Promise<SeasonsStats> => {
            const res = await api.get('/kicker/stats/season');
            return res.data;
        },
        select: (data: SeasonsStats) => ({
            ...data,
            seasonsStats: data.seasonsStats
                ?.sort((a, b) => (a.year !== b.year ? a.year - b.year : a.quarter - b.quarter))
                .map((season, index) => ({
                    ...season,
                    seasonIndex: index + 1,
                })),
        }),
    });
};

export const useGetPlayerStats = ({ playerId }: { playerId: string | undefined }) => {
    return useQuery({
        queryKey: statsKeys.player(playerId),
        queryFn: async (): Promise<PlayerStats> => {
            const res = await api.get(`/kicker/stats/player/${playerId}`);
            return res.data;
        },
        enabled: Boolean(playerId),
    });
};

export const useGetDuoStats = () => {
    return useQuery({
        queryKey: statsKeys.duo(),
        queryFn: async (): Promise<DuoStats[]> => {
            const res = await api.get('/kicker/stats/duo');
            return res.data;
        },
    });
};
