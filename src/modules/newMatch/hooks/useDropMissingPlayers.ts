import type { FormInstance } from 'antd';
import { useEffect } from 'react';

import { buildPlayerChoices } from '../../../components/player-panel/PlayerPanel.utils.tsx';
import { useGetMatches } from '../../../hooks/useApiEndPoint/useMatch.ts';
import { useGetAllPlayers } from '../../../hooks/useApiEndPoint/usePlayer.ts';
import { getPlayerSlots, LATEST_MATCHES_PARAMS } from '../../../utils/matchEntry.ts';
import type { MatchFormValues } from '../NewMatch.type.ts';

/** Empties the prefilled slots whose player no longer exists: they are to be chosen again. */
export const useDropMissingPlayers = (form: FormInstance<MatchFormValues>, isActive: boolean): void => {
    const { data: players, isSuccess, isFetchedAfterMount } = useGetAllPlayers();
    const { data: latestMatches, isFetched: areMatchesFetched } = useGetMatches(LATEST_MATCHES_PARAMS);
    // isFetchedAfterMount is also true after an error, which says nothing about the players
    const isListReloaded = isSuccess && isFetchedAfterMount && areMatchesFetched;

    useEffect(() => {
        if (!isActive || !isListReloaded) return;

        const { latest, others } = buildPlayerChoices(players, latestMatches?.content ?? []);
        const choiceIds = new Set([...latest, ...others].map(({ id }) => id));

        getPlayerSlots(2).forEach((slot) => {
            const playerId = form.getFieldValue(slot);
            // A touched slot was filled by hand
            if (playerId && !form.isFieldTouched(slot) && !choiceIds.has(playerId)) form.setFieldValue(slot, undefined);
        });
    }, [form, isActive, isListReloaded, players, latestMatches]);
};
