import axios from 'axios';

import type { Match } from '../../../../types/Match.type.ts';

export type SaveFailureCause = 'code-refused' | 'rate-limited' | 'rejected' | 'no-response' | 'unknown';

export type SaveOutcome = { type: 'success'; match: Match } | { type: 'error'; cause: SaveFailureCause };

export const SAVE_FAILURE_MESSAGES: Record<SaveFailureCause, string> = {
    'code-refused': "Le code d'accès n'est pas accepté. Vérifiez-le, puis réessayez.",
    'rate-limited': "Trop d'essais. Patientez un peu avant de réessayer.",
    rejected: 'Le match est refusé. Vérifiez les joueurs et le score.',
    'no-response':
        "Pas de réponse du serveur. Le match a peut-être été enregistré : vérifiez l'historique avant de réessayer.",
    unknown: "Impossible d'enregistrer le match. Réessayez.",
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
