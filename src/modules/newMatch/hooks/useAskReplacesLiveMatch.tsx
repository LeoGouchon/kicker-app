import { App, Button } from 'antd';

import { DialogFooter } from '../../../components/dialog-footer/DialogFooter.style.tsx';
import { DialogTitle } from '../../../components/dialog-title/DialogTitle.style.tsx';
import { ReplacementQuestion } from '../components/replacement-question/ReplacementQuestion.tsx';

/** Asks whether a match between other players replaces the live match. Resolves to undefined when the question is closed. */
export const useAskReplacesLiveMatch = (): (() => Promise<boolean | undefined>) => {
    const { modal } = App.useApp();

    return () =>
        new Promise((resolve) => {
            const dialog = modal.confirm({
                title: <DialogTitle>Ce match remplace-t-il la partie en direct ?</DialogTitle>,
                content: <ReplacementQuestion />,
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
