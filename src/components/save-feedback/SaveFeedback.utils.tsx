import axios from 'axios';

import type { Match } from '../../types/Match.type.ts';
import { formatMatchSummary } from '../../utils/matchEntry.ts';

export type SaveFailureCause =
    'code-refused' | 'rate-limited' | 'rejected' | 'no-response' | 'live-match-changed' | 'unknown';

export type SaveOutcome = { type: 'success'; match: Match } | { type: 'error'; cause: SaveFailureCause };

// `info`: the match was already saved, by an earlier attempt
export type SaveNotice = SaveOutcome | { type: 'info' };

export const SAVE_FAILURE_MESSAGES: Record<SaveFailureCause, string> = {
    'code-refused': "Le code d'accès n'est pas accepté. Vérifiez-le, puis réessayez.",
    'rate-limited': "Trop d'essais. Patientez un peu avant de réessayer.",
    rejected: 'Le match est refusé. Vérifiez les joueurs et le score.',
    'no-response':
        "Pas de réponse du serveur. Le match a peut-être été enregistré : vérifiez l'historique avant de réessayer.",
    'live-match-changed': 'La partie a changé dans un autre onglet. Rechargez la page.',
    unknown: "Impossible d'enregistrer le match. Réessayez.",
};

export const getSaveOutcomeText = (outcome: SaveNotice, labels: Map<string, string>): string => {
    if (outcome.type === 'info') return 'Ce match est déjà enregistré';
    return outcome.type === 'success'
        ? `Enregistré - ${formatMatchSummary(outcome.match, labels)}`
        : SAVE_FAILURE_MESSAGES[outcome.cause];
};

export const getSaveFailureCause = (error: unknown, isAnonymous: boolean): SaveFailureCause => {
    if (!axios.isAxiosError(error)) return 'unknown';
    if (!error.response) return 'no-response';

    const { status } = error.response;
    if (status === 401 && isAnonymous) return 'code-refused';
    if (status === 429) return 'rate-limited';
    if (status === 400) return 'rejected';
    return 'unknown';
};
