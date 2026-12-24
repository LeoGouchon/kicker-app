import {
    keepPreviousData,
    type QueryClient,
    useInfiniteQuery,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';
import type { SortOrder } from 'antd/es/table/interface';

import type { CreateLiveMatchPayload, CreateMatchPayload, Match } from '../../types/Match.type.ts';
import type { Pagination } from '../../types/Pagination.type.ts';
import type { PlayerFilter } from '../../types/PlayerFilter.type.ts';
import { api } from '../../utils/api.ts';
import { constructComplexPlayerFilter } from '../../utils/apiConstruct/constructComplexPlayerFilter.ts';
import { isConflictError } from '../../utils/apiError.ts';
import { playerAchievementKeys } from '../api/usePlayerAchievement.ts';
import { statsKeys } from './useStats.ts';

// A frozen network would otherwise keep the entry locked until the browser gives up, minutes later
const SAVE_TIMEOUT_MS = 30_000;

export const matchKeys = {
    all: ['matches'] as const,
    duplicateCheck: () => [...matchKeys.all, 'duplicate-check'] as const,
};

// A new match changes the derived stats and the achievements of the players who played it. Not awaited: the match is saved,
// and slow lists would delay its confirmation
const refreshAfterMatchCreated = (queryClient: QueryClient, match: CreateMatchPayload): void => {
    const playerIds = [match.player1AId, match.player2AId, match.player1BId, match.player2BId].filter(
        (playerId): playerId is string => Boolean(playerId)
    );

    void Promise.all([
        queryClient.invalidateQueries({ queryKey: matchKeys.all }),
        queryClient.invalidateQueries({ queryKey: statsKeys.all }),
        ...playerIds.map((playerId) =>
            queryClient.invalidateQueries({ queryKey: playerAchievementKeys.detail(playerId) })
        ),
    ]);
};

// Without a response, the match may exist: the history must not show an older list. Not awaited, the failure is shown at once
const refreshMatchesAfterFailedSave = (queryClient: QueryClient): void => {
    void queryClient.invalidateQueries({ queryKey: matchKeys.all });
};

type UseGetMatchesParams = {
    page: number;
    size: number;
    dateOrder?: SortOrder;
    playerFilter?: PlayerFilter;
    playerIds?: string[];
    timeout?: number;
};

export const useGetMatches = ({
    page,
    size,
    dateOrder = 'descend',
    playerIds,
    playerFilter,
    timeout,
}: UseGetMatchesParams) => {
    const formattedPlayerIds = playerIds?.map((playerId) => `&playerIds=${playerId}`).join('') ?? '';
    const formattedDateOrder = dateOrder ? '&dateOrder=' + dateOrder : '';
    const formattedPlayerFilter = constructComplexPlayerFilter(playerFilter);

    return useQuery<Pagination<Match>>({
        queryKey: [...matchKeys.all, page, size, dateOrder, playerIds, playerFilter],
        queryFn: async () => {
            const res = await api.get(
                `/kicker/matches?page=${page}&size=${size}${formattedDateOrder}${formattedPlayerIds}${formattedPlayerFilter}`,
                { timeout }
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

// Always asks the API: someone may have just saved the same match on another device
export const useFetchLatestMatches = (): (() => Promise<Match[]>) => {
    const queryClient = useQueryClient();

    return () =>
        queryClient.query({
            // Its own key, so it never joins a screen's request that is running or paused
            queryKey: matchKeys.duplicateCheck(),
            queryFn: async (): Promise<Match[]> => {
                const { data } = await api.get('/kicker/matches', {
                    params: { page: 0, size: 5, dateOrder: 'descend' },
                    timeout: 5000,
                });
                return data.content;
            },
            staleTime: 0,
            gcTime: 0,
            retry: false,
            networkMode: 'always',
        });
};

export const useCreateMatch = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (match: CreateMatchPayload): Promise<Match> => {
            const { data } = await api.post('/kicker/matches', match, { timeout: SAVE_TIMEOUT_MS });
            return data;
        },
        // Offline, fails at once instead of waiting for the network and sending the match unprompted
        networkMode: 'always',
        onSuccess: (_, match) => refreshAfterMatchCreated(queryClient, match),
        onError: () => refreshMatchesAfterFailedSave(queryClient),
    });
};

export const useCreateLiveMatch = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (match: CreateLiveMatchPayload): Promise<Match> => {
            const { data } = await api.post('/kicker/matches', match, { timeout: SAVE_TIMEOUT_MS });
            return data;
        },
        networkMode: 'always',
        onSuccess: (_, match) => refreshAfterMatchCreated(queryClient, match),
        onError: (error, match) => {
            // A conflict means an earlier attempt saved the match, even if its response was lost
            if (isConflictError(error)) refreshAfterMatchCreated(queryClient, match);
            else refreshMatchesAfterFailedSave(queryClient);
        },
    });
};

export const useCreatePublicMatch = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ code, match }: { code: string; match: CreateMatchPayload }): Promise<Match> => {
            const { data } = await api.post(
                '/kicker/matches/public',
                { code, match },
                { skipAuthRefresh: true, timeout: SAVE_TIMEOUT_MS }
            );
            return data;
        },
        networkMode: 'always',
        onSuccess: (_, { match }) => refreshAfterMatchCreated(queryClient, match),
        onError: () => refreshMatchesAfterFailedSave(queryClient),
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
