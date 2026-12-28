import { App, Flex, Result } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { DialogFooter } from '../../components/dialog-footer/DialogFooter.style.tsx';
import { MatchModeHeader } from '../../components/match-mode-header/MatchModeHeader.tsx';
import { PageAlert } from '../../components/page-alert/PageAlert.tsx';
import { SaveFeedback } from '../../components/save-feedback/SaveFeedback.tsx';
import { getSaveOutcomeText } from '../../components/save-feedback/SaveFeedback.utils.tsx';
import { WithProtectionRoute } from '../../components/withProtectionRoute/WithProtectionRoute.tsx';
import { useUser } from '../../context/UserContext.tsx';
import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { useKeptLiveMatch } from '../../hooks/useKeptLiveMatch.ts';
import { useMatchDraft } from '../../hooks/useMatchDraft.ts';
import { getWinner } from '../../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch } from '../../utils/live-match/liveMatch.type.ts';
import type { MatchDraft, TeamSize } from '../../utils/matchEntry.ts';
import { Composition } from './components/composition/Composition.tsx';
import { MatchSummary } from './components/match-summary/MatchSummary.tsx';
import { PendingScore } from './components/pending-score/PendingScore.tsx';
import { PlayScreen } from './components/play-screen/PlayScreen.tsx';
import { type LiveSendResult, useSendLiveMatch } from './hooks/useSendLiveMatch.ts';
import { LiveMatchAbandonButton } from './LiveMatch.style.tsx';
import { LIVE_FAILURE_MESSAGES } from './LiveMatch.utils.tsx';

export const LiveMatch = () => {
    const { message, modal } = App.useApp();
    const { user } = useUser();
    const kept = useKeptLiveMatch();
    const receivedDraft = useMatchDraft();
    const [lastTeamSize, setLastTeamSize] = useState<TeamSize>(2);
    const [saved, setSaved] = useState<Extract<LiveSendResult, { type: 'saved' }>>();
    const [refusedId, setRefusedId] = useState<string>();
    const [lastUser, setLastUser] = useState(user);
    const { send, sendingId } = useSendLiveMatch();

    const isDisplayed = useRef(false);
    useEffect(() => {
        isDisplayed.current = true;
        return () => {
            isDisplayed.current = false;
        };
    }, []);

    const draftRef = useRef<MatchDraft>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        // The pressed button left with the match and took the focus with it
        if (saved && document.activeElement === document.body) titleRef.current?.focus();
    }, [saved]);

    // Kept for the next choice of players, once this match has left the device
    if (kept.status === 'kept' && kept.match.teamSize !== lastTeamSize) setLastTeamSize(kept.match.teamSize);

    // The banner is about the previous match
    if (kept.status !== 'none' && saved) setSaved(undefined);

    // The profile is loaded again each time the session is restored, even for the same account
    if (user !== lastUser) {
        setLastUser(user);
        if (user) setRefusedId(undefined);
    }

    const handleSend = async (match: KeptLiveMatch) => {
        setRefusedId(undefined);
        const result = await send(match);
        if (!result) return;

        if (result.type === 'saved') {
            // The banner left with the page, or would cover a newer match
            if (isDisplayed.current && keptLiveMatchStore.get().status === 'none') setSaved(result);
            else message[result.notice.type](getSaveOutcomeText(result.notice, result.labels));
            return;
        }

        const { failure } = result;
        if (!isDisplayed.current) {
            const isRefused = failure === 'refused' || failure === 'refused-after-unknown';
            message[isRefused ? 'error' : 'info'](LIVE_FAILURE_MESSAGES[failure]);
        } else if (failure === 'unauthorized') setRefusedId(match.id);
    };

    const handleAbandonUnreadable = () =>
        modal.confirm({
            title: 'Abandonner cette partie ?',
            content: 'Le score et les buts seront perdus.',
            okText: 'Abandonner',
            okButtonProps: { danger: true },
            cancelText: 'Annuler',
            footer: (buttons) => (
                <DialogFooter wrap gap="small" justify="end">
                    {buttons}
                </DialogFooter>
            ),
            // Otherwise pressing Enter twice would also confirm the loss
            focusable: { autoFocusButton: 'cancel' },
            onOk: () => {
                // Another tab may have started a new match meanwhile
                if (keptLiveMatchStore.get().status === 'unreadable') keptLiveMatchStore.clear();
            },
        });

    switch (kept.status) {
        case 'none':
            return (
                <>
                    {saved && (
                        <PageAlert>
                            <SaveFeedback
                                outcome={saved.notice}
                                labels={saved.labels}
                                onClose={() => setSaved(undefined)}
                            />
                        </PageAlert>
                    )}
                    <Flex vertical gap="large">
                        <MatchModeHeader
                            mode="live"
                            // Signed out, the choice of players is not shown: they go back as they came
                            getDraft={() => draftRef.current ?? receivedDraft}
                            titleRef={titleRef}
                        />
                        <WithProtectionRoute>
                            <Composition initialTeamSize={lastTeamSize} draftRef={draftRef} />
                        </WithProtectionRoute>
                    </Flex>
                </>
            );
        case 'unreadable':
            return (
                <Result
                    status="warning"
                    title="La partie gardée sur cet appareil est illisible."
                    extra={
                        <LiveMatchAbandonButton danger onClick={handleAbandonUnreadable}>
                            Abandonner la partie
                        </LiveMatchAbandonButton>
                    }
                />
            );
        case 'kept': {
            const { match } = kept;

            // First: once the score alone was sent, neither a goal nor the live match may follow
            if (match.delivery === 'score-unknown') return <PendingScore key={match.id} match={match} />;
            if (!getWinner(match.events)) return <PlayScreen key={match.id} match={match} />;

            return (
                <MatchSummary
                    key={match.id}
                    match={match}
                    isSending={sendingId === match.id}
                    isSessionRefused={refusedId === match.id}
                    onSend={() => void handleSend(match)}
                />
            );
        }
    }
};
