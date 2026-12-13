import { useQuery } from '@tanstack/react-query';

import type { PlayerAchievement } from '../../types/PlayerAchievement.type.ts';
import { api } from '../../utils/api.ts';
import { isMissingResourceError } from '../../utils/apiError.ts';

const MAX_RETRIES = 3;

export const playerAchievementKeys = {
    all: ['player-achievements'] as const,
    detail: (playerId: string | undefined) => [...playerAchievementKeys.all, playerId] as const,
};

export const useGetPlayerAchievements = (playerId: string | undefined) =>
    useQuery({
        queryKey: playerAchievementKeys.detail(playerId),
        queryFn: async (): Promise<PlayerAchievement[]> => {
            // Public endpoint: a 401 must never refresh the session nor log the user out
            const { data } = await api.get(`/kicker/players/${playerId}/achievements`, { skipAuthRefresh: true });
            return data;
        },
        enabled: Boolean(playerId),
        // A missing route or player will not come back on retry: the section hides at once
        retry: (failureCount, error) => !isMissingResourceError(error) && failureCount < MAX_RETRIES,
    });
