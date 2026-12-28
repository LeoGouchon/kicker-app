import { Flex, Result } from 'antd';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAbandonLiveMatch } from '../../../../hooks/useAbandonLiveMatch.tsx';
import { ROUTES } from '../../../../routes/constant.ts';
import type { KeptLiveMatch } from '../../../../utils/live-match/liveMatch.type.ts';
import { MatchAlerts } from '../match-alerts/MatchAlerts.tsx';
import { PendingScoreButton, PendingScoreHistoryLink, PendingScoreTitle } from './PendingScore.style.tsx';

type PendingScoreProps = {
    match: KeptLiveMatch;
};

export const PendingScore = ({ match }: PendingScoreProps) => {
    const navigate = useNavigate();
    const abandon = useAbandonLiveMatch();
    const titleRef = useRef<HTMLDivElement>(null);

    // Another tab may have replaced the game, and the focused button with it
    useEffect(() => {
        titleRef.current?.focus();
    }, []);

    return (
        <>
            <MatchAlerts match={match} />
            <Result
                status="info"
                title={
                    <PendingScoreTitle ref={titleRef} tabIndex={-1}>
                        Le score final a été envoyé sans réponse claire. Vérifiez l'historique avant de le renvoyer.
                    </PendingScoreTitle>
                }
                extra={
                    <Flex vertical align="center" gap="small">
                        <PendingScoreHistoryLink to={ROUTES.HISTORY}>Historique</PendingScoreHistoryLink>
                        <PendingScoreButton type="primary" onClick={() => void navigate(ROUTES.NEW_MATCH)}>
                            Finir l'enregistrement
                        </PendingScoreButton>
                        <PendingScoreButton danger onClick={() => abandon(match)}>
                            Abandonner la partie
                        </PendingScoreButton>
                    </Flex>
                }
            />
        </>
    );
};
