import { faArrowRightArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Grid } from 'antd';
import { useId } from 'react';

import { getPositions } from '../../../../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch, KeptPlayer, LiveMatchAction } from '../../../../utils/live-match/liveMatch.type.ts';
import type { TeamSide } from '../../../../utils/matchEntry.ts';
import { TeamColumnsTitle } from '../team-columns/TeamColumns.style.tsx';
import {
    TeamControlsGoalButton,
    TeamControlsPlayer,
    TeamControlsPlayerButton,
    TeamControlsPlayers,
    TeamControlsPosition,
    TeamControlsSwapButton,
    TeamControlsWrapper,
} from './TeamControls.style.tsx';

const { useBreakpoint } = Grid;

type TeamControlsProps = {
    match: KeptLiveMatch;
    team: TeamSide;
    isLocked: boolean;
    ownGoalTeam?: TeamSide;
    onAction: (action: LiveMatchAction) => void;
    onAskCulprit: (team: TeamSide) => void;
};

export const TeamControls = ({ match, team, isLocked, ownGoalTeam, onAction, onAskCulprit }: TeamControlsProps) => {
    const isMobile = !useBreakpoint().md;
    const titleId = useId();
    const { attacker, defender } = getPositions(match)[team];
    const attackerPlayer = match.players[attacker];
    const defenderPlayer = defender && match.players[defender];
    const isCulpritAsked = ownGoalTeam === team;
    const isGoalDisabled = isLocked || !!ownGoalTeam;

    const renderPlayer = ({ id, label }: KeptPlayer, position?: 'Attaquant' | 'Défenseur') => (
        <TeamControlsPlayerButton
            isMobile={isMobile}
            isCulpritAsked={isCulpritAsked}
            isLocked={isLocked}
            swapSide={position && (position === 'Attaquant' ? 'bottom' : 'top')}
            disabled={isLocked || (!!ownGoalTeam && !isCulpritAsked)}
            aria-label={
                isCulpritAsked
                    ? `Contre son camp de ${label}`
                    : [`But de ${label}`, `équipe ${team}`, position?.toLowerCase()].filter(Boolean).join(', ')
            }
            onClick={() =>
                onAction(
                    isCulpritAsked
                        ? { type: 'own-goal', culpritTeam: team, playerId: id }
                        : { type: 'goal', team, playerId: id }
                )
            }
        >
            <TeamControlsPlayer>
                {label}
                {position && <TeamControlsPosition>{position}</TeamControlsPosition>}
            </TeamControlsPlayer>
        </TeamControlsPlayerButton>
    );

    const handleOwnGoal = () => {
        if (defenderPlayer) onAskCulprit(team);
        else if (attackerPlayer) onAction({ type: 'own-goal', culpritTeam: team, playerId: attackerPlayer.id });
    };

    return (
        <TeamControlsWrapper vertical gap="small" role="group" aria-labelledby={titleId}>
            <TeamColumnsTitle id={titleId} level={4}>
                Équipe {team}
            </TeamColumnsTitle>
            <TeamControlsPlayers>
                {attackerPlayer && renderPlayer(attackerPlayer, defenderPlayer && 'Attaquant')}
                {defenderPlayer && !isGoalDisabled && (
                    <TeamControlsSwapButton
                        icon={<FontAwesomeIcon icon={faArrowRightArrowLeft} rotation={90} />}
                        aria-label={`Échanger les postes, équipe ${team}`}
                        // Not a Tooltip: it stays open after a touch, over the zone above, and takes the next goals
                        title="Échanger les postes"
                        onClick={() => onAction({ type: 'swap', team })}
                    />
                )}
                {defenderPlayer && renderPlayer(defenderPlayer, 'Défenseur')}
            </TeamControlsPlayers>
            <TeamControlsGoalButton
                block
                disabled={isGoalDisabled}
                aria-label={`But sans buteur, équipe ${team}`}
                onClick={() => onAction({ type: 'goal', team, playerId: null })}
            >
                But sans buteur
            </TeamControlsGoalButton>
            <TeamControlsGoalButton
                block
                disabled={isGoalDisabled}
                aria-label={`Contre son camp, équipe ${team}`}
                onClick={handleOwnGoal}
            >
                Contre son camp
            </TeamControlsGoalButton>
        </TeamControlsWrapper>
    );
};
