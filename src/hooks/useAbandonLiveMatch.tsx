import { App, Flex, Typography } from 'antd';

import { DialogFooter } from '../components/dialog-footer/DialogFooter.style.tsx';
import type { KeptLiveMatch, LiveMatchDelivery } from '../utils/live-match/liveMatch.type.ts';
import { keptLiveMatchStore } from './keptLiveMatchStore.ts';

const { Text } = Typography;

const MAYBE_SAVED_DELIVERIES: LiveMatchDelivery[] = ['live-unknown', 'live-refused-after-unknown', 'score-unknown'];

export const useAbandonLiveMatch = (): ((match: KeptLiveMatch, onAbandoned?: () => void) => void) => {
    const { modal } = App.useApp();

    return (match, onAbandoned) => {
        modal.confirm({
            title: 'Abandonner cette partie ?',
            content: (
                <Flex vertical gap="small">
                    <Text>Le score et les buts seront perdus.</Text>
                    {MAYBE_SAVED_DELIVERIES.includes(match.delivery) && (
                        <Text>Le match est peut-être déjà enregistré : vérifiez l'historique.</Text>
                    )}
                </Flex>
            ),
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
