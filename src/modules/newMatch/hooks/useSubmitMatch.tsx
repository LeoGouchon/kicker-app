import { App, Flex, Typography } from 'antd';
import { useRef, useState } from 'react';

import { formatTimeSince } from '../../../components/matchLine/MatchLine.utils.tsx';
import { getSaveFailureCause, type SaveOutcome } from '../../../components/save-feedback/SaveFeedback.utils.tsx';
import { useUser } from '../../../context/UserContext.tsx';
import { useCreateMatch, useCreatePublicMatch, useFetchLatestMatches } from '../../../hooks/useApiEndPoint/useMatch.ts';
import type { Match } from '../../../types/Match.type.ts';
import { findSimilarMatch, formatMatchSummary } from '../../../utils/matchEntry.ts';
import type { MatchFormValues } from '../NewMatch.type.ts';
import { toCreateMatchPayload } from '../NewMatch.utils.tsx';
import { SubmitMatchDialogFooter } from './useSubmitMatch.style.tsx';

const { Text } = Typography;

type UseSubmitMatchResult = {
    // Resolves to undefined when nothing was sent
    submit: (values: MatchFormValues) => Promise<SaveOutcome | undefined>;
    isSubmitting: boolean;
};

export const useSubmitMatch = (labels: Map<string, string>): UseSubmitMatchResult => {
    const { modal } = App.useApp();
    const { authState } = useUser();
    const fetchLatestMatches = useFetchLatestMatches();
    const { mutateAsync: createMatch } = useCreateMatch();
    const { mutateAsync: createPublicMatch } = useCreatePublicMatch();
    // A state would only be up to date at the next render, too late for a double tap
    const isLocked = useRef(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // No Link inside: the dialog is rendered outside the router
    const confirmSimilarMatch = (match: Match) =>
        modal.confirm({
            title: 'Ce match est peut-être déjà enregistré',
            content: (
                <Flex vertical gap="small">
                    <Text>Un match entre les mêmes joueurs, avec le même score, a été enregistré récemment :</Text>
                    <Text strong>{formatMatchSummary(match, labels)}</Text>
                    <Text>{formatTimeSince(match.createdAt, new Date())}</Text>
                </Flex>
            ),
            okText: 'Enregistrer quand même',
            cancelText: 'Annuler',
            footer: (buttons) => (
                <SubmitMatchDialogFooter wrap gap="small" justify="end">
                    {buttons}
                </SubmitMatchDialogFooter>
            ),
            // Otherwise pressing Enter twice in the form would also confirm the duplicate
            focusable: { autoFocusButton: 'cancel' },
        });

    const submit = async (values: MatchFormValues): Promise<SaveOutcome | undefined> => {
        const payload = toCreateMatchPayload(values);
        if (isLocked.current || authState === 'initializing' || !payload) return undefined;

        isLocked.current = true;
        setIsSubmitting(true);
        try {
            const similarMatch = await fetchLatestMatches()
                .then((matches) => findSimilarMatch(payload, matches, new Date()))
                // A failed check must not prevent saving
                .catch(() => undefined);
            if (similarMatch && !(await confirmSimilarMatch(similarMatch))) return undefined;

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
