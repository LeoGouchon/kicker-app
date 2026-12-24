import axios from 'axios';

export type LiveSaveFailure = 'already-saved' | 'refused' | 'unauthorized' | 'unknown';

// `refused-after-unknown`: an earlier attempt without a response may have saved the match
export type LiveSendFailure = Exclude<LiveSaveFailure, 'already-saved'> | 'refused-after-unknown';

export const LIVE_FAILURE_MESSAGES: Record<LiveSendFailure, string> = {
    refused: 'Le détail de la partie est refusé.',
    'refused-after-unknown':
        "Le détail de la partie est refusé. Un envoi précédent est peut-être enregistré : vérifiez l'historique, puis abandonnez la partie.",
    unauthorized: 'Reconnectez-vous, puis enregistrez le match.',
    unknown: 'Pas de réponse claire du serveur. La partie est gardée sur cet appareil.',
};

export const getLiveSaveFailure = (error: unknown): LiveSaveFailure => {
    if (!axios.isAxiosError(error)) return 'unknown';

    switch (error.response?.status) {
        case 409:
            return 'already-saved';
        case 400:
            return 'refused';
        case 401:
            return 'unauthorized';
        default:
            return 'unknown';
    }
};
