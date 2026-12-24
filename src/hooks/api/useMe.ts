import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import type { UserType } from '../../types/User.type.ts';
import { api } from '../../utils/api.ts';

export const meKeys = {
    all: ['me'] as const,
};

export const useFetchMe = (): (() => Promise<UserType>) => {
    const queryClient = useQueryClient();

    return useCallback(
        () =>
            queryClient.query({
                queryKey: meKeys.all,
                queryFn: async (): Promise<UserType> => {
                    // UserContext renews the session itself, to tell a refusal from an outage
                    const { data } = await api.get('/me', { skipAuthRefresh: true, timeout: 10_000 });
                    return data;
                },
                staleTime: 0,
                gcTime: 0,
                retry: false,
                // Offline, fail at once instead of pausing: UserContext schedules the next attempt
                networkMode: 'always',
            }),
        [queryClient]
    );
};
