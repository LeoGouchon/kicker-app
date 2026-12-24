import { App, Button, Typography } from 'antd';

import { DialogFooter } from '../../../components/dialog-footer/DialogFooter.style.tsx';

const { Text } = Typography;

/** Asks whether a match between other players replaces the live match. Resolves to undefined when the question is closed. */
export const useAskReplacesLiveMatch = (): (() => Promise<boolean | undefined>) => {
    const { modal } = App.useApp();

    return () =>
        new Promise((resolve) => {
            const dialog = modal.confirm({
                title: 'Ce match remplace-t-il la partie en direct ?',
                content: (
                    <Text>
                        Les joueurs ne sont plus ceux de la partie. Si ce match la remplace, elle sera effacée une fois
                        le match enregistré. Sinon, elle reste gardée sur cet appareil.
                    </Text>
                ),
                okText: "C'est un autre match",
                closable: true,
                // Otherwise pressing Enter twice in the form would also answer the question
                focusable: { autoFocusButton: null },
                // Not the cancel button: Escape and the cross also trigger it, and they must not send anything
                footer: (_, { OkBtn }) => (
                    <DialogFooter wrap gap="small" justify="end">
                        <Button
                            danger
                            onClick={() => {
                                resolve(true);
                                dialog.destroy();
                            }}
                        >
                            Remplacer la partie
                        </Button>
                        <OkBtn />
                    </DialogFooter>
                ),
                onOk: () => resolve(false),
                onCancel: () => resolve(undefined),
            });
        });
};
