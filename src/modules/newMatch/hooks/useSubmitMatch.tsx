import { useRef, useState } from 'react';

import { getSaveFailureCause, type SaveOutcome } from '../../../components/save-feedback/SaveFeedback.utils.tsx';
import { useUser } from '../../../context/UserContext.tsx';
import { useCreateMatch, useCreatePublicMatch } from '../../../hooks/useApiEndPoint/useMatch.ts';
import { useConfirmSimilarMatch } from '../../../hooks/useConfirmSimilarMatch.tsx';
import type { MatchFormValues } from '../NewMatch.type.ts';
import { toCreateMatchPayload } from '../NewMatch.utils.tsx';

type UseSubmitMatchResult = {
    // Resolves to undefined when nothing was sent
    submit: (values: MatchFormValues) => Promise<SaveOutcome | undefined>;
    isSubmitting: boolean;
};

export const useSubmitMatch = (labels: Map<string, string>): UseSubmitMatchResult => {
    const { authState } = useUser();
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
        try {
            if (!(await confirmSimilarMatch(payload))) return undefined;

            const match =
                authState === 'authenticated'
                    ? await createMatch(payload)
                    : await createPublicMatch({ code: values.code ?? '', match: payload });
            return { type: 'success', match };
        } catch (error) {
            return { type: 'error', cause: getSaveFailureCause(error, authState === 'anonymous') };
        } finally {
            isLocked.current = false;
            setIsSubmitting(false);
        }
    };

    return { submit, isSubmitting };
};
