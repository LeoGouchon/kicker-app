import { App, Flex, Typography } from 'antd';

import { formatTimeSince } from '../components/matchLine/MatchLine.utils.tsx';
import type { CreateMatchPayload, Match } from '../types/Match.type.ts';
import { findSimilarMatch, formatMatchSummary } from '../utils/matchEntry.ts';
import { useFetchLatestMatches } from './useApiEndPoint/useMatch.ts';
import { SimilarMatchDialogFooter } from './useConfirmSimilarMatch.style.tsx';

const { Text } = Typography;

// Resolves to true when the match can be sent
export const useConfirmSimilarMatch = (
    labels: Map<string, string>
): ((payload: CreateMatchPayload) => Promise<boolean>) => {
    const { modal } = App.useApp();
    const fetchLatestMatches = useFetchLatestMatches();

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
                <SimilarMatchDialogFooter wrap gap="small" justify="end">
                    {buttons}
                </SimilarMatchDialogFooter>
            ),
            // Otherwise pressing Enter twice in the form would also confirm the duplicate
            focusable: { autoFocusButton: 'cancel' },
        });

    return async (payload) => {
        const similarMatch = await fetchLatestMatches()
            .then((matches) => findSimilarMatch(payload, matches, new Date()))
            // A failed check must not prevent saving
            .catch(() => undefined);

        return !similarMatch || (await confirmSimilarMatch(similarMatch));
    };
};
