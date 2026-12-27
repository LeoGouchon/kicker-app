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
                closable: true,
                // Not the buttons of antd. It always focuses one: pressing Enter twice in the form would also answer the
                // question. And Escape and the cross trigger its cancel button: they must not send anything
                footer: () => (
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
                        <Button
                            type="primary"
                            onClick={() => {
                                resolve(false);
                                dialog.destroy();
                            }}
                        >
                            C'est un autre match
                        </Button>
                    </DialogFooter>
                ),
                onCancel: () => resolve(undefined),
            });
        });
};
