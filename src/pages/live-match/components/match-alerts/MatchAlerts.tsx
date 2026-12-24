import type { ReactNode } from 'react';

import { useUser } from '../../../../context/UserContext.tsx';
import { useKeptLiveMatch } from '../../../../hooks/useKeptLiveMatch.ts';
import type { KeptLiveMatch } from '../../../../utils/live-match/liveMatch.type.ts';
import { GameAlert } from '../game-alert/GameAlert.tsx';
import { MatchAlertsWrapper } from './MatchAlerts.style.tsx';

type MatchAlertsProps = {
    match: KeptLiveMatch;
    children?: ReactNode;
};

export const MatchAlerts = ({ match, children }: MatchAlertsProps) => {
    const { user, authState } = useUser();
    const kept = useKeptLiveMatch();
    const isOtherAccount = authState === 'authenticated' && !!user && user.id !== match.starterId;
    const isMaybeSaved = match.delivery === 'live-unknown' || match.delivery === 'live-refused-after-unknown';

    return (
        <MatchAlertsWrapper vertical>
            {children}
            {kept.status === 'kept' && kept.isVolatile && (
                <GameAlert
                    type="error"
                    title="La partie ne peut pas être gardée sur cet appareil : ne rechargez pas la page."
                />
            )}
            {isOtherAccount && (
                <GameAlert
                    type="info"
                    title={`Partie commencée avec un autre compte. ${
                        isMaybeSaved
                            ? 'Le match est peut-être déjà enregistré au nom du premier compte.'
                            : 'Le match sera enregistré au nom du compte connecté.'
                    }`}
                />
            )}
        </MatchAlertsWrapper>
    );
};
