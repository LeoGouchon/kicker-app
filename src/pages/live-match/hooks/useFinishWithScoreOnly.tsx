import { App } from 'antd';
import { useNavigate } from 'react-router-dom';

import { DialogFooter } from '../../../components/dialog-footer/DialogFooter.style.tsx';
import { keptLiveMatchStore } from '../../../hooks/keptLiveMatchStore.ts';
import { ROUTES } from '../../../routes/constant.ts';
import { chooseScoreOnly } from '../../../utils/live-match/keptLiveMatch.ts';
import type { KeptLiveMatch } from '../../../utils/live-match/liveMatch.type.ts';

export const useFinishWithScoreOnly = (): ((match: KeptLiveMatch) => void) => {
    const { modal } = App.useApp();
    const navigate = useNavigate();

    return (match) => {
        modal.confirm({
            title: 'Enregistrer uniquement le score final ?',
            content: 'Le détail des buts sera perdu. Vous pourrez vérifier le score avant de l’enregistrer.',
            okText: 'Continuer',
            cancelText: 'Annuler',
            footer: (buttons) => (
                <DialogFooter wrap gap="small" justify="end">
                    {buttons}
                </DialogFooter>
            ),
            // Otherwise pressing Enter twice would also confirm
            focusable: { autoFocusButton: 'cancel' },
            onOk: () => {
                // Refused when another tab has sent the match meanwhile: the page then shows its new state by itself
                if (keptLiveMatchStore.update(match.id, chooseScoreOnly)) void navigate(ROUTES.NEW_MATCH);
            },
        });
    };
};
