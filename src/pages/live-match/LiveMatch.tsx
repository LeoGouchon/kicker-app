import { App, Result, Typography } from 'antd';
import { useState } from 'react';

import { WithProtectionRoute } from '../../components/withProtectionRoute/WithProtectionRoute.tsx';
import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { useKeptLiveMatch } from '../../hooks/useKeptLiveMatch.ts';
import { getLiveScore } from '../../utils/live-match/liveMatch.ts';
import type { TeamSize } from '../../utils/matchEntry.ts';
import { Composition } from './components/composition/Composition.tsx';
import { LiveMatchAbandonButton, LiveMatchDialogFooter } from './LiveMatch.style.tsx';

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
                <LiveMatchDialogFooter wrap gap="small" justify="end">
                    {buttons}
                </LiveMatchDialogFooter>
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
            const score = getLiveScore(kept.match.events);

            return (
                <Text>
                    Partie en cours : {score.A} - {score.B}
                </Text>
            );
        }
    }
};
