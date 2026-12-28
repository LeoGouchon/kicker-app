import { faFutbol } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Flex, Grid } from 'antd';
import { useEffect, useId, useRef, useState } from 'react';

import { login } from '../../../../auth/client.ts';
import { useUser } from '../../../../context/UserContext.tsx';
import { keptLiveMatchStore } from '../../../../hooks/keptLiveMatchStore.ts';
import { useAbandonLiveMatch } from '../../../../hooks/useAbandonLiveMatch.tsx';
import { useServerUnreachable } from '../../../../hooks/useServerUnreachable.ts';
import { ROUTES } from '../../../../routes/constant.ts';
import { canUndo, getLiveScore, getMatchSummary, undoLastAction } from '../../../../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch } from '../../../../utils/live-match/liveMatch.type.ts';
import type { TeamSide } from '../../../../utils/matchEntry.ts';
import { useFinishWithScoreOnly } from '../../hooks/useFinishWithScoreOnly.tsx';
import { useIgnoreDoubleTap } from '../../hooks/useIgnoreDoubleTap.ts';
import { useTimeLimit } from '../../hooks/useTimeLimit.ts';
import { LIVE_FAILURE_MESSAGES } from '../../LiveMatch.utils.tsx';
import { GameAlert } from '../game-alert/GameAlert.tsx';
import { GameHeader } from '../game-header/GameHeader.tsx';
import { GameScore } from '../game-score/GameScore.style.tsx';
import { MatchAlerts } from '../match-alerts/MatchAlerts.tsx';
import { TeamColumns, TeamColumnsTitle } from '../team-columns/TeamColumns.style.tsx';
import {
    MatchSummaryButton,
    MatchSummaryHistoryLink,
    MatchSummaryNoGoal,
    MatchSummaryScorer,
    MatchSummaryScorerCount,
    MatchSummaryScorerName,
    MatchSummaryScorers,
    MatchSummaryTeam,
    MatchSummaryTitle,
    MatchSummaryWrapper,
} from './MatchSummary.style.tsx';

const { useBreakpoint } = Grid;

const TEAMS: TeamSide[] = ['A', 'B'];

const getCountName = (count: number, isOwnGoal: boolean): string =>
    `${count} ${count > 1 ? 'buts' : 'but'}${isOwnGoal ? ' contre son camp' : ''}`;

type MatchSummaryProps = {
    match: KeptLiveMatch;
    isSending: boolean;
    isSessionRefused: boolean;
    onSend: () => void;
};

export const MatchSummary = ({ match, isSending, isSessionRefused, onSend }: MatchSummaryProps) => {
    const isMobile = !useBreakpoint().md;
    const { authState } = useUser();
    const abandon = useAbandonLiveMatch();
    const finishWithScoreOnly = useFinishWithScoreOnly();
    const timeLimit = useTimeLimit(match);
    const isUnreachable = useServerUnreachable();
    const titleRef = useRef<HTMLHeadingElement>(null);
    const ignoreDoubleTap = useIgnoreDoubleTap();
    const teamTitleId = useId();
    const [delivery, setDelivery] = useState(match.delivery);

    // The match is kept as 'live-unknown' while the request runs: not to be shown as an answer
    if (!isSending && delivery !== match.delivery) setDelivery(match.delivery);

    const shownMatch = { ...match, delivery };
    const score = getLiveScore(match.events);
    const summary = getMatchSummary(match);
    const canSend = delivery === 'none' || delivery === 'live-unknown';
    const canUndoGoal = canUndo(shownMatch);
    const isLoginNeeded = !isSending && (authState === 'anonymous' || isSessionRefused);

    useEffect(() => {
        titleRef.current?.focus();
    }, []);

    useEffect(() => {
        // The answer may have removed the pressed button
        if (document.activeElement === document.body) titleRef.current?.focus();
    }, [delivery]);

    return (
        <MatchSummaryWrapper vertical gap="middle">
            <GameHeader match={match} isMenuDisabled={isSending} />
            <Flex vertical>
                <MatchSummaryTitle ref={titleRef} tabIndex={-1} level={2}>
                    Bilan de la partie
                </MatchSummaryTitle>
                <GameScore isMobile={isMobile}>{`${score.A} - ${score.B}`}</GameScore>
            </Flex>
            <TeamColumns isMobile={isMobile}>
                {TEAMS.map((team) => (
                    <MatchSummaryTeam key={team} vertical gap="small">
                        <TeamColumnsTitle id={`${teamTitleId}-${team}`} level={3}>
                            Équipe {team}
                        </TeamColumnsTitle>
                        {summary[team].length === 0 ? (
                            <MatchSummaryNoGoal type="secondary">Aucun but</MatchSummaryNoGoal>
                        ) : (
                            <MatchSummaryScorers aria-labelledby={`${teamTitleId}-${team}`}>
                                {summary[team].map(({ label, isOwnGoal, count }, index) => (
                                    // By index: two players can share a label, and the goals no longer change here
                                    <MatchSummaryScorer key={index}>
                                        <MatchSummaryScorerName>{label ?? 'Sans buteur'}</MatchSummaryScorerName>
                                        <MatchSummaryScorerCount role="img" aria-label={getCountName(count, isOwnGoal)}>
                                            {isOwnGoal && '(csc) '}
                                            {count}× <FontAwesomeIcon icon={faFutbol} />
                                        </MatchSummaryScorerCount>
                                    </MatchSummaryScorer>
                                ))}
                            </MatchSummaryScorers>
                        )}
                    </MatchSummaryTeam>
                ))}
            </TeamColumns>
            <MatchAlerts match={shownMatch}>
                {!isSending && delivery === 'live-unknown' && (
                    <GameAlert type="info" title={LIVE_FAILURE_MESSAGES.unknown} />
                )}
                {delivery === 'live-refused' && <GameAlert type="error" title={LIVE_FAILURE_MESSAGES.refused} />}
                {delivery === 'live-refused-after-unknown' && (
                    <GameAlert type="error" title={LIVE_FAILURE_MESSAGES['refused-after-unknown']} />
                )}
                {canSend && !isSending && !isSessionRefused && isUnreachable && (
                    <GameAlert type="error" title="Serveur injoignable, nouvel essai en cours" />
                )}
                {!isSending && isSessionRefused && <GameAlert type="info" title={LIVE_FAILURE_MESSAGES.unauthorized} />}
                {canUndoGoal && timeLimit === 'reached' && (
                    <GameAlert
                        type="error"
                        title="Les 2 heures sont passées : si vous annulez le dernier but, vous ne pourrez plus en noter."
                    />
                )}
            </MatchAlerts>
            <Flex vertical gap="small" onClickCapture={ignoreDoubleTap}>
                {canSend && (
                    <MatchSummaryButton
                        type="primary"
                        // Not disabled, which would take the focus away from the pressed button
                        loading={isSending || (authState === 'initializing' && !isSessionRefused)}
                        onClick={isLoginNeeded ? () => void login() : onSend}
                    >
                        {isLoginNeeded ? 'Se connecter' : delivery === 'none' ? 'Enregistrer' : 'Renvoyer'}
                    </MatchSummaryButton>
                )}
                {delivery === 'live-refused-after-unknown' && (
                    <MatchSummaryHistoryLink to={ROUTES.HISTORY}>Historique</MatchSummaryHistoryLink>
                )}
                {delivery === 'live-refused' && (
                    <MatchSummaryButton type="primary" onClick={() => finishWithScoreOnly(match)}>
                        Enregistrer uniquement le score final
                    </MatchSummaryButton>
                )}
                {canUndoGoal && (
                    <MatchSummaryButton
                        disabled={isSending}
                        onClick={() => keptLiveMatchStore.update(match.id, undoLastAction)}
                    >
                        Annuler le dernier but
                    </MatchSummaryButton>
                )}
                {delivery !== 'none' && (
                    <MatchSummaryButton danger disabled={isSending} onClick={() => abandon(match)}>
                        Abandonner la partie
                    </MatchSummaryButton>
                )}
            </Flex>
        </MatchSummaryWrapper>
    );
};
