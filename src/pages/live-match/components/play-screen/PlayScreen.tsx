import { faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Flex, Grid, Typography } from 'antd';
import { useEffect, useRef, useState } from 'react';

import { useUser } from '../../../../context/UserContext.tsx';
import { keptLiveMatchStore } from '../../../../hooks/keptLiveMatchStore.ts';
import { useKeptLiveMatch } from '../../../../hooks/useKeptLiveMatch.ts';
import {
    canUndo,
    describeLastAction,
    getActionsLimit,
    getLiveScore,
    nameLastAction,
    recordAction,
    undoLastAction,
} from '../../../../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch, LiveMatchAction } from '../../../../utils/live-match/liveMatch.type.ts';
import type { TeamSide } from '../../../../utils/matchEntry.ts';
import { useTimeLimit } from '../../hooks/useTimeLimit.ts';
import { useWakeLock } from '../../hooks/useWakeLock.ts';
import { GameHeader } from '../game-header/GameHeader.tsx';
import { TeamControls } from '../team-controls/TeamControls.tsx';
import {
    PlayScreenAlert,
    PlayScreenAlerts,
    PlayScreenQuestion,
    PlayScreenResult,
    PlayScreenScore,
    PlayScreenTeams,
    PlayScreenWrapper,
} from './PlayScreen.style.tsx';

const { Text } = Typography;
const { useBreakpoint } = Grid;

const TEAMS: TeamSide[] = ['A', 'B'];

const focusOnMount = (element: HTMLElement | null) => element?.focus();

type PlayScreenProps = {
    match: KeptLiveMatch;
};

export const PlayScreen = ({ match }: PlayScreenProps) => {
    const isMobile = !useBreakpoint().md;
    const { user, authState } = useUser();
    const kept = useKeptLiveMatch();
    const [askedTeam, setAskedTeam] = useState<TeamSide>();
    const scoreRef = useRef<HTMLDivElement>(null);
    const timeLimit = useTimeLimit(match);
    const actionsLimit = getActionsLimit(match.events.length);

    const score = getLiveScore(match.events);
    const isLocked = timeLimit === 'reached' || actionsLimit === 'reached';
    const ownGoalTeam = isLocked ? undefined : askedTeam;
    const lastActionName = nameLastAction(match);
    const isOtherAccount = authState === 'authenticated' && !!user && user.id !== match.starterId;

    useWakeLock(timeLimit !== 'reached');

    useEffect(() => {
        scoreRef.current?.focus();
    }, []);

    const handleAction = (action: LiveMatchAction) => {
        setAskedTeam(undefined);
        const updated = keptLiveMatchStore.update(match.id, (current) => recordAction(current, action, Date.now()));

        // The pressed button is about to be disabled and would lose the focus
        if (updated && getActionsLimit(updated.events.length) === 'reached') scoreRef.current?.focus();
    };

    const handleUndo = () => {
        const current = ownGoalTeam ? match : keptLiveMatchStore.update(match.id, undoLastAction);
        setAskedTeam(undefined);

        // Same reason: nothing is left to undo
        if (current && !canUndo(current)) scoreRef.current?.focus();
    };

    return (
        <PlayScreenWrapper>
            <Flex vertical gap="small">
                <GameHeader match={match}>
                    <Button
                        icon={<FontAwesomeIcon icon={faRotateLeft} />}
                        disabled={!ownGoalTeam && !canUndo(match)}
                        aria-label={!ownGoalTeam && lastActionName ? `Annuler : ${lastActionName}` : 'Annuler'}
                        onClick={handleUndo}
                    >
                        Annuler
                    </Button>
                </GameHeader>
                <PlayScreenResult vertical>
                    <div aria-live="polite">
                        <PlayScreenScore ref={scoreRef} tabIndex={-1} isMobile={isMobile}>
                            {`${score.A} - ${score.B}`}
                        </PlayScreenScore>
                    </div>
                    {ownGoalTeam ? (
                        <PlayScreenQuestion ref={focusOnMount} tabIndex={-1}>
                            Qui a marqué contre son camp ?
                        </PlayScreenQuestion>
                    ) : (
                        <Text type="secondary">{describeLastAction(match) ?? 'Aucune action'}</Text>
                    )}
                </PlayScreenResult>
                <PlayScreenAlerts vertical>
                    {isLocked && (
                        <PlayScreenAlert
                            type="error"
                            showIcon
                            isSolid
                            isMobile={isMobile}
                            title={
                                // First, as undoing does not help past 2 hours
                                timeLimit === 'reached'
                                    ? "2 heures de jeu, c'est le maximum."
                                    : "50 actions notées, c'est le maximum."
                            }
                        />
                    )}
                    {!isLocked && actionsLimit === 'near' && (
                        <PlayScreenAlert
                            type="error"
                            showIcon
                            isMobile={isMobile}
                            title="Bientôt 50 actions : au-delà, la partie ne peut plus être notée."
                        />
                    )}
                    {!isLocked && timeLimit === 'near' && (
                        <PlayScreenAlert
                            type="error"
                            showIcon
                            isMobile={isMobile}
                            title="Bientôt 2 heures : au-delà, la partie ne peut plus être notée."
                        />
                    )}
                    {kept.status === 'kept' && kept.isVolatile && (
                        <PlayScreenAlert
                            type="error"
                            showIcon
                            isMobile={isMobile}
                            title="La partie ne peut pas être gardée sur cet appareil : ne rechargez pas la page."
                        />
                    )}
                    {isOtherAccount && (
                        <PlayScreenAlert
                            type="info"
                            showIcon
                            isMobile={isMobile}
                            title="Partie commencée avec un autre compte. Le match sera enregistré au nom du compte connecté."
                        />
                    )}
                </PlayScreenAlerts>
            </Flex>
            <PlayScreenTeams isMobile={isMobile}>
                {TEAMS.map((team) => (
                    <TeamControls
                        key={team}
                        match={match}
                        team={team}
                        isLocked={isLocked}
                        ownGoalTeam={ownGoalTeam}
                        onAction={handleAction}
                        onAskCulprit={setAskedTeam}
                    />
                ))}
            </PlayScreenTeams>
        </PlayScreenWrapper>
    );
};
