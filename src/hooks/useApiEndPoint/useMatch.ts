import {
    keepPreviousData,
    type QueryClient,
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import type { SortOrder } from 'antd/es/table/interface';

import type { Match } from '../../types/Match.type.ts';
import type { Pagination } from '../../types/Pagination.type.ts';
import type { PlayerFilter } from '../../types/PlayerFilter.type.ts';
import { api } from '../../utils/api.ts';
import { constructComplexPlayerFilter } from '../../utils/apiConstruct/constructComplexPlayerFilter.ts';
import { playerAchievementKeys } from '../api/usePlayerAchievement.ts';
import { statsKeys } from './useStats.ts';

type CreateMatchPayload = {
    scoreA: number;
    scoreB: number;
    player1AId: string;
    player2AId?: string;
    player1BId: string;
    player2BId?: string;
};

export const matchKeys = {
    all: ['matches'] as const,
};

// A new match changes the derived stats and the achievements of the players who played it
const invalidateAfterMatchCreated = (queryClient: QueryClient, match: CreateMatchPayload): Promise<unknown> => {
    const playerIds = [match.player1AId, match.player2AId, match.player1BId, match.player2BId].filter(
        (playerId): playerId is string => Boolean(playerId)
    );

    return Promise.all([
        queryClient.invalidateQueries({ queryKey: matchKeys.all }),
        queryClient.invalidateQueries({ queryKey: statsKeys.all }),
        ...playerIds.map((playerId) =>
            queryClient.invalidateQueries({ queryKey: playerAchievementKeys.detail(playerId) })
        ),
    ]);
};

type UseGetMatchesParams = {
    page: number;
    size: number;
    dateOrder?: SortOrder;
    date?: number;
    playerFilter?: PlayerFilter;
    playerIds?: string[];
};

export const useGetMatches = ({
    page,
    size,
    dateOrder = 'descend',
    date,
    playerIds,
    playerFilter,
}: UseGetMatchesParams) => {
    const formattedPlayerIds = playerIds?.map((playerId) => `&playerIds=${playerId}`).join('') ?? '';
    const formattedDateOrder = dateOrder ? '&dateOrder=' + dateOrder : '';
    const formattedPlayerFilter = constructComplexPlayerFilter(playerFilter);
    const formattedDate = date ? `&date=${date}` : '';

    return useQuery<Pagination<Match>>({
        queryKey: [...matchKeys.all, page, size, dateOrder, date, playerIds, playerFilter],
        queryFn: async () => {
            const res = await api.get(
                `/kicker/matches?page=${page}&size=${size}${formattedDate}${formattedDateOrder}${formattedPlayerIds}${formattedPlayerFilter}`
            );
            return res.data;
        },
        placeholderData: keepPreviousData,
        staleTime: 1000 * 60,
    });
};

export const useGetInfiniteMatches = ({
    size = 10,
    dateOrder = 'descend',
    playerIds,
    playerFilter,
}: {
    size?: number;
    dateOrder?: SortOrder;
    playerFilter?: PlayerFilter;
    playerIds?: string[];
}) => {
    const formattedPlayerIds = playerIds?.map((playerId) => `&playerIds=${playerId}`).join('') ?? '';
    const formattedDateOrder = dateOrder ? '&dateOrder=' + dateOrder : '';
    const formattedPlayerFilter = constructComplexPlayerFilter(playerFilter);

    return useInfiniteQuery({
        queryKey: [...matchKeys.all, size, dateOrder, playerIds],
        queryFn: async ({ pageParam = 0 }: { pageParam: number }): Promise<Pagination<Match>> => {
            const res = await api.get(
                `/kicker/matches?page=${pageParam}&size=${size}${formattedDateOrder}${formattedPlayerIds}${formattedPlayerFilter}`
            );
            return res.data;
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage) => {
            const nextPage = lastPage.currentPage + 1;
            return nextPage < lastPage.totalPages ? nextPage : undefined;
        },
        staleTime: 1000 * 60, // 1 minute
    });
};

export const useCreateMatch = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (match: CreateMatchPayload): Promise<Match> => {
            try {
                return await api.post('/kicker/matches', match).then((res) => res.data);
            } catch (error) {
                console.error('Erreur lors de la création du match', error);
                throw error;
            }
        },
        onSuccess: (_, match) => invalidateAfterMatchCreated(queryClient, match),
    });
};

export const useCreatePublicMatch = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ code, match }: { code: string; match: CreateMatchPayload }): Promise<Match> => {
            try {
                return await api
                    .post('/kicker/matches/public', { code, match }, { skipAuthRefresh: true })
                    .then((res) => res.data);
            } catch (error) {
                console.error('Erreur lors de la création du match public', error);
                throw error;
            }
        },
        onSuccess: (_, { match }) => invalidateAfterMatchCreated(queryClient, match),
    });
};

export const useDeleteMatch = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string): Promise<void> => {
            await api.delete(`/kicker/matches/${id}`);
        },
        // A deletion re-evaluates every player's achievements, so all of them are refreshed
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: matchKeys.all }),
                queryClient.invalidateQueries({ queryKey: statsKeys.all }),
                queryClient.invalidateQueries({ queryKey: playerAchievementKeys.all }),
            ]),
    });
};
