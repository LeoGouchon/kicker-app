import { useRef, useState } from 'react';

import type { SaveNotice } from '../../../components/save-feedback/SaveFeedback.utils.tsx';
import { keptLiveMatchStore } from '../../../hooks/keptLiveMatchStore.ts';
import { useCreateLiveMatch } from '../../../hooks/useApiEndPoint/useMatch.ts';
import { useConfirmSimilarMatch } from '../../../hooks/useConfirmSimilarMatch.tsx';
import { useKeptLiveMatch } from '../../../hooks/useKeptLiveMatch.ts';
import type { CreateLiveMatchPayload } from '../../../types/Match.type.ts';
import { settleLiveSend, startLiveSend } from '../../../utils/live-match/keptLiveMatch.ts';
import { toLiveMatchPayload } from '../../../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch, LiveMatchDelivery } from '../../../utils/live-match/liveMatch.type.ts';
import { getLiveSaveFailure, type LiveSendFailure } from '../LiveMatch.utils.tsx';

export type LiveSendResult =
    { type: 'saved'; notice: SaveNotice; labels: Map<string, string> } | { type: 'failed'; failure: LiveSendFailure };

type UseSendLiveMatchResult = {
    // Resolves to undefined when there is nothing to tell: not sent, or failed for a match abandoned meanwhile
    send: (match: KeptLiveMatch) => Promise<LiveSendResult | undefined>;
    // By id: a match being sent can be abandoned in another tab, then replaced by a new one
    sendingId: string | undefined;
};

const getLabels = ({ players }: KeptLiveMatch): Map<string, string> =>
    new Map(Object.values(players).map(({ id, label }) => [id, label]));

export const useSendLiveMatch = (): UseSendLiveMatchResult => {
    const kept = useKeptLiveMatch();
    const confirmSimilarMatch = useConfirmSimilarMatch(kept.status === 'kept' ? getLabels(kept.match) : new Map());
    const { mutateAsync: createLiveMatch } = useCreateLiveMatch();
    // A state would only be up to date at the next render, too late for a double tap
    const lockedId = useRef<string>(undefined);
    const [sendingId, setSendingId] = useState<string>();

    const request = async (
        payload: CreateLiveMatchPayload,
        labels: Map<string, string>,
        previous: LiveMatchDelivery
    ): Promise<LiveSendResult | undefined> => {
        const { id } = payload.live;

        try {
            const savedMatch = await createLiveMatch(payload);
            // A proxy can answer 200 with its own page: the match is only erased on a clear answer
            if (!savedMatch?.id) throw new Error('The response is not a match');
            keptLiveMatchStore.clear(id);

            return { type: 'saved', notice: { type: 'success', match: savedMatch }, labels };
        } catch (error) {
            const failure = getLiveSaveFailure(error);

            if (failure === 'already-saved') {
                keptLiveMatchStore.clear(id);
                return { type: 'saved', notice: { type: 'info' }, labels };
            }

            const settled = keptLiveMatchStore.update(id, (match) => settleLiveSend(match, previous, failure));
            if (!settled) return undefined;

            return {
                type: 'failed',
                failure: settled.delivery === 'live-refused-after-unknown' ? 'refused-after-unknown' : failure,
            };
        }
    };

    const send = async (match: KeptLiveMatch): Promise<LiveSendResult | undefined> => {
        const { id } = match;
        if (lockedId.current === id) return undefined;

        lockedId.current = id;
        setSendingId(id);
        try {
            const checkedPayload = toLiveMatchPayload(match);
            if (!checkedPayload) return undefined;
            if (match.delivery === 'none' && !(await confirmSimilarMatch(checkedPayload))) return undefined;

            // Another tab may have changed the match meanwhile: what is sent comes from the store
            const latest = keptLiveMatchStore.get();
            const started = keptLiveMatchStore.update(id, startLiveSend);
            const payload = started && toLiveMatchPayload(started);
            if (latest.status !== 'kept' || !payload) return undefined;

            return await request(payload, getLabels(started), latest.match.delivery);
        } finally {
            // A newer match may be on its way
            if (lockedId.current === id) {
                lockedId.current = undefined;
                setSendingId(undefined);
            }
        }
    };

    return { send, sendingId };
};
