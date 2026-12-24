import { App, Result, Typography } from 'antd';
import { useState } from 'react';

import { DialogFooter } from '../../components/dialog-footer/DialogFooter.style.tsx';
import { WithProtectionRoute } from '../../components/withProtectionRoute/WithProtectionRoute.tsx';
import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { useKeptLiveMatch } from '../../hooks/useKeptLiveMatch.ts';
import { getLiveScore, getWinner } from '../../utils/live-match/liveMatch.ts';
import type { TeamSize } from '../../utils/matchEntry.ts';
import { Composition } from './components/composition/Composition.tsx';
import { GameHeader } from './components/game-header/GameHeader.tsx';
import { PlayScreen } from './components/play-screen/PlayScreen.tsx';
import { LiveMatchAbandonButton } from './LiveMatch.style.tsx';

const { Text } = Typography;

export const LiveMatch = () => {
    const { modal } = App.useApp();
    const kept = useKeptLiveMatch();
    const [lastTeamSize, setLastTeamSize] = useState<TeamSize>(2);

    // Kept for the next choice of players, once this match has left the device
    if (kept.status === 'kept' && kept.match.teamSize !== lastTeamSize) setLastTeamSize(kept.match.teamSize);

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
            onOk: () => {
                // Another tab may have started a new match meanwhile
                if (keptLiveMatchStore.get().status === 'unreadable') keptLiveMatchStore.clear();
            },
        });

    switch (kept.status) {
        case 'none':
            return (
                <WithProtectionRoute>
                    <Composition initialTeamSize={lastTeamSize} />
                </WithProtectionRoute>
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

            if (!getWinner(match.events)) return <PlayScreen key={match.id} match={match} />;

            const score = getLiveScore(match.events);

            return (
                <>
                    <GameHeader match={match} />
                    <Text>
                        Partie terminée : {score.A} - {score.B}
                    </Text>
                </>
            );
        }
    }
};
