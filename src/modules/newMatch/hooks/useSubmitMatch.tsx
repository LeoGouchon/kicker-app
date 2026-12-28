import { useRef, useState } from 'react';

import { getSaveFailureCause, type SaveOutcome } from '../../../components/save-feedback/SaveFeedback.utils.tsx';
import { useUser } from '../../../context/UserContext.tsx';
import { keptLiveMatchStore } from '../../../hooks/keptLiveMatchStore.ts';
import { useCreateMatch, useCreatePublicMatch } from '../../../hooks/useApiEndPoint/useMatch.ts';
import { useConfirmSimilarMatch } from '../../../hooks/useConfirmSimilarMatch.tsx';
import { isCertainRefusal } from '../../../utils/apiError.ts';
import { settleScoreSend, startScoreSend } from '../../../utils/live-match/keptLiveMatch.ts';
import type { KeptLiveMatch, LiveMatchDelivery } from '../../../utils/live-match/liveMatch.type.ts';
import type { MatchFormValues } from '../NewMatch.type.ts';
import { hasSamePlayers, toCreateMatchPayload } from '../NewMatch.utils.tsx';
import { useAskReplacesLiveMatch } from './useAskReplacesLiveMatch.tsx';

type UseSubmitMatchResult = {
    // Resolves to undefined when nothing was sent
    submit: (values: MatchFormValues) => Promise<SaveOutcome | undefined>;
    isSubmitting: boolean;
};

// The delivery before this attempt, or undefined when the live match can no longer end this way
const lockLiveMatch = (id: string): LiveMatchDelivery | undefined => {
    // Read again: another tab may have sent or resumed the match meanwhile
    const kept = keptLiveMatchStore.get();

    return kept.status === 'kept' && keptLiveMatchStore.update(id, startScoreSend) ? kept.match.delivery : undefined;
};

// With scoreOnlyMatch, the match ends this live match, unless the user says it is another one
export const useSubmitMatch = (labels: Map<string, string>, scoreOnlyMatch?: KeptLiveMatch): UseSubmitMatchResult => {
    const { authState } = useUser();
    const askReplacesLiveMatch = useAskReplacesLiveMatch();
    const confirmSimilarMatch = useConfirmSimilarMatch(labels);
    const { mutateAsync: createMatch } = useCreateMatch();
    const { mutateAsync: createPublicMatch } = useCreatePublicMatch();
    // A state would only be up to date at the next render, too late for a double tap
    const isLocked = useRef(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const submit = async (values: MatchFormValues): Promise<SaveOutcome | undefined> => {
        const payload = toCreateMatchPayload(values);
        if (isLocked.current || authState === 'initializing' || !payload) return undefined;

        isLocked.current = true;
        setIsSubmitting(true);
        let scoreOnlyMatchId = scoreOnlyMatch?.id;
        let previousDelivery: LiveMatchDelivery | undefined;
        try {
            if (scoreOnlyMatch && !hasSamePlayers(scoreOnlyMatch, payload)) {
                const isReplacing = await askReplacesLiveMatch();
                if (isReplacing === undefined) return undefined;
                // An ordinary entry from here on: the live match is neither locked nor erased
                if (!isReplacing) scoreOnlyMatchId = undefined;
            }
            if (!(await confirmSimilarMatch(payload))) return undefined;

            if (scoreOnlyMatchId) {
                previousDelivery = lockLiveMatch(scoreOnlyMatchId);
                if (!previousDelivery) return { type: 'error', cause: 'live-match-changed' };
            }

            const match =
                authState === 'authenticated'
                    ? await createMatch(payload)
                    : await createPublicMatch({ code: values.code ?? '', match: payload });
            if (scoreOnlyMatchId) {
                // A proxy can answer 200 with its own page: the live match is only erased on a clear answer
                if (!match?.id) throw new Error('The response is not a match');
                keptLiveMatchStore.clear(scoreOnlyMatchId);
            }
            return { type: 'success', match };
        } catch (error) {
            if (scoreOnlyMatchId && previousDelivery) {
                const delivery = previousDelivery;
                const isRefused = isCertainRefusal(error);
                keptLiveMatchStore.update(scoreOnlyMatchId, (kept) => settleScoreSend(kept, delivery, isRefused));
                if (!isRefused) return { type: 'error', cause: 'no-response' };
            }
            return { type: 'error', cause: getSaveFailureCause(error, authState === 'anonymous') };
        } finally {
            isLocked.current = false;
            setIsSubmitting(false);
        }
    };

    return { submit, isSubmitting };
};
