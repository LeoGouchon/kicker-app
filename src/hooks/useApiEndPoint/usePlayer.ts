import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Pagination } from '../../types/Pagination.type.ts';
import type { Player } from '../../types/Player.type.ts';
import { api } from '../../utils/api.ts';
import { isTimeoutError } from '../../utils/apiError.ts';
import { mergePlayerPages } from '../../utils/mergePlayerPages.ts';

// Largest page the API accepts
const MAX_PAGE_SIZE = 50;
const PLAYERS_TIMEOUT_MS = 10_000;
// Same as the TanStack Query default
const MAX_RETRIES = 3;

export const playerKeys = {
    all: ['players'] as const,
    fullList: () => [...playerKeys.all, 'full-list'] as const,
};

const fetchPlayerPage = async (page: number): Promise<Pagination<Player>> => {
    const { data } = await api.get('/players', {
        params: { page, size: MAX_PAGE_SIZE, sport: 'kicker' },
        timeout: PLAYERS_TIMEOUT_MS,
    });
    return data;
};

export const useGetAllPlayers = () =>
    useQuery({
        queryKey: playerKeys.fullList(),
        queryFn: async (): Promise<Player[]> => {
            const firstPage = await fetchPlayerPage(0);
            const otherPages = await Promise.all(
                Array.from({ length: firstPage.totalPages - 1 }, (_, index) => fetchPlayerPage(index + 1))
            );

            return mergePlayerPages([firstPage, ...otherPages]);
        },
        // The user has already waited long enough: show the error rather than wait as long again
        retry: (failureCount, error) => !isTimeoutError(error) && failureCount < MAX_RETRIES,
        // Offline, fails with an error to show instead of pausing without a word
        networkMode: 'always',
        // Off by default in this mode
        refetchOnReconnect: true,
    });

export const useGetUnlinkedPlayers = () => {
    return useQuery({
        queryKey: ['unlinked-players'],
        queryFn: async (): Promise<Player[]> => {
            const res = await api.get('/players/unlinked?&sport=kicker');
            return res.data;
        },
    });
};

export const useCreatePlayer = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (player: Partial<Player>): Promise<Player> => {
            try {
                return await api.post('/players', player).then((res) => res.data);
            } catch (error) {
                console.error('Erreur lors de la création du joueur', error);
                throw error;
            }
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: playerKeys.all }),
    });
};
