import { App, Button, Flex } from 'antd';
import { useNavigate } from 'react-router-dom';

import { DialogFooter } from '../components/dialog-footer/DialogFooter.style.tsx';
import { DialogTitle } from '../components/dialog-title/DialogTitle.style.tsx';
import { LiveMatchLoss } from '../components/live-match-loss/LiveMatchLoss.tsx';
import { LiveMatchRecap } from '../components/live-match-recap/LiveMatchRecap.tsx';
import { ROUTES } from '../routes/constant.ts';
import { resumeLiveMatch } from '../utils/live-match/keptLiveMatch.ts';
import type { MatchDraft } from '../utils/matchEntry.ts';
import { keptLiveMatchStore } from './keptLiveMatchStore.ts';

const DIALOG_WIDTH = 560;

/** Opens the live match page, after asking what to do with a match left unfinished on this device. */
export const useOpenLiveMatch = (): ((draft?: MatchDraft) => void) => {
    const { modal } = App.useApp();
    const navigate = useNavigate();

    return (draft) => {
        const kept = keptLiveMatchStore.get();

        // The page has its own choices for an unreadable match, and for a score sent without a response
        if (kept.status !== 'kept' || kept.match.delivery === 'score-unknown') {
            void navigate(ROUTES.LIVE_MATCH, { state: { draft } });
            return;
        }

        const { match } = kept;

        const dialog = modal.confirm({
            title: <DialogTitle>Reprendre la partie en cours ?</DialogTitle>,
            content: (
                <Flex vertical gap="middle">
                    <LiveMatchRecap match={match} />
                    <LiveMatchLoss
                        delivery={match.delivery}
                        text="Si vous la supprimez, le score et les buts seront perdus et vous repartirez sur un nouveau match."
                    />
                </Flex>
            ),
            // It would shift the whole content to the right
            icon: null,
            okText: 'Reprendre',
            width: DIALOG_WIDTH,
            closable: true,
            focusable: { autoFocusButton: 'ok' },
            // Not the cancel button: Escape and the cross also trigger it, and they must not lose the match
            footer: (_, { OkBtn }) => (
                <DialogFooter gap="small" justify="end">
                    <Button
                        danger
                        onClick={() => {
                            dialog.destroy();
                            keptLiveMatchStore.clear(match.id);
                            void navigate(ROUTES.LIVE_MATCH, { state: { draft } });
                        }}
                    >
                        Supprimer
                    </Button>
                    <OkBtn />
                </DialogFooter>
            ),
            onOk: () => {
                keptLiveMatchStore.update(match.id, resumeLiveMatch);
                void navigate(ROUTES.LIVE_MATCH);
            },
        });
    };
};
