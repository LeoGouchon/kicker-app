import { App } from 'antd';

import { DialogFooter } from '../components/dialog-footer/DialogFooter.style.tsx';
import { LiveMatchLoss } from '../components/live-match-loss/LiveMatchLoss.tsx';
import type { KeptLiveMatch } from '../utils/live-match/liveMatch.type.ts';
import { keptLiveMatchStore } from './keptLiveMatchStore.ts';

export const useAbandonLiveMatch = (): ((match: KeptLiveMatch, onAbandoned?: () => void) => void) => {
    const { modal } = App.useApp();

    return (match, onAbandoned) => {
        modal.confirm({
            title: 'Abandonner cette partie ?',
            content: <LiveMatchLoss delivery={match.delivery} />,
            okText: 'Abandonner',
            okButtonProps: { danger: true },
            cancelText: 'Continuer la partie',
            footer: (buttons) => (
                <DialogFooter wrap gap="small" justify="end">
                    {buttons}
                </DialogFooter>
            ),
            // Otherwise pressing Enter twice would also confirm the loss
            focusable: { autoFocusButton: 'cancel' },
            onOk: () => {
                keptLiveMatchStore.clear(match.id);
                onAbandoned?.();
            },
        });
    };
};
