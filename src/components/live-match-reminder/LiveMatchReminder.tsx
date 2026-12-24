import { Grid } from 'antd';
import { useLocation } from 'react-router-dom';

import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { useAbandonLiveMatch } from '../../hooks/useAbandonLiveMatch.tsx';
import { useKeptLiveMatch } from '../../hooks/useKeptLiveMatch.ts';
import { ROUTES } from '../../routes/constant.ts';
import { resumeLiveMatch } from '../../utils/live-match/keptLiveMatch.ts';
import { getLiveScore } from '../../utils/live-match/liveMatch.ts';
import { MarqueeText } from '../marquee-text/MarqueeText.tsx';
import { PageAlert } from '../page-alert/PageAlert.tsx';
import { LiveMatchReminderAlert, LiveMatchReminderButton, LiveMatchReminderLink } from './LiveMatchReminder.style.tsx';

const { useBreakpoint } = Grid;

type LiveMatchReminderProps = {
    onAbandoned?: () => void;
    isAbandonDisabled?: boolean;
};

export const LiveMatchReminder = ({ onAbandoned, isAbandonDisabled = false }: LiveMatchReminderProps) => {
    const isMobile = !useBreakpoint().md;
    const { pathname } = useLocation();
    const kept = useKeptLiveMatch();
    const abandon = useAbandonLiveMatch();

    if (kept.status !== 'kept') return null;

    const { match } = kept;
    const score = getLiveScore(match.events);
    const text = `Match en direct non enregistré, ${score.A} - ${score.B}`;

    const getAction = () => {
        if (match.delivery !== 'score-unknown') {
            return (
                <LiveMatchReminderLink
                    to={ROUTES.LIVE_MATCH}
                    onClick={() => keptLiveMatchStore.update(match.id, resumeLiveMatch)}
                >
                    Reprendre
                </LiveMatchReminderLink>
            );
        }
        if (pathname === ROUTES.NEW_MATCH) {
            return (
                <LiveMatchReminderButton
                    type="link"
                    disabled={isAbandonDisabled}
                    onClick={() => abandon(match, onAbandoned)}
                >
                    Abandonner la partie
                </LiveMatchReminderButton>
            );
        }
        return <LiveMatchReminderLink to={ROUTES.NEW_MATCH}>Finir l'enregistrement</LiveMatchReminderLink>;
    };

    return (
        <PageAlert>
            <LiveMatchReminderAlert
                banner
                isMobile={isMobile}
                type="info"
                showIcon={!isMobile}
                title={isMobile ? <MarqueeText>{text}</MarqueeText> : text}
                action={getAction()}
            />
        </PageAlert>
    );
};
