import { faArrowRight, faCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Grid } from 'antd';

import {
    getPlayerSlots,
    getSlotTeam,
    type PlacedPlayers,
    type PlayerSlotName,
    type TeamSize,
} from '../../../../utils/matchEntry.ts';
import {
    PlayerPanelStep,
    PlayerPanelStepButton,
    PlayerPanelStepLabel,
    PlayerPanelStepName,
    PlayerPanelStepRemoveButton,
    PlayerPanelStepSeparator,
    PlayerPanelStepsList,
} from './PlayerPanelSteps.style.tsx';

const { useBreakpoint } = Grid;

type PlayerPanelStepsProps = {
    slot: PlayerSlotName;
    teamSize: TeamSize;
    placedPlayers: PlacedPlayers;
    labels: Map<string, string>;
    getSlotName: (slot: PlayerSlotName) => string;
    onSlotChange: (slot: PlayerSlotName) => void;
    onRemove: (slot: PlayerSlotName) => void;
};

/** Every player of the match, the one being chosen highlighted; a row leads to its player. */
export const PlayerPanelSteps = ({
    slot,
    teamSize,
    placedPlayers,
    labels,
    getSlotName,
    onSlotChange,
    onRemove,
}: PlayerPanelStepsProps) => {
    const isMobile = !useBreakpoint().md;

    return (
        <PlayerPanelStepsList aria-label="Joueurs du match">
            {getPlayerSlots(teamSize).map((stepSlot) => {
                const isCurrent = stepSlot === slot;
                const playerId = placedPlayers[stepSlot];
                // A placed player without a label must still show as placed
                const playerName = playerId && (labels.get(playerId) ?? getSlotName(stepSlot));

                return (
                    <PlayerPanelStep key={stepSlot}>
                        <PlayerPanelStepButton
                            type="button"
                            isCurrent={isCurrent}
                            isPlaced={!!playerId}
                            aria-current={isCurrent ? 'step' : undefined}
                            onClick={() => onSlotChange(stepSlot)}
                        >
                            <PlayerPanelStepLabel isMobile={isMobile}>
                                Équipe {getSlotTeam(stepSlot)}
                                <PlayerPanelStepSeparator> · </PlayerPanelStepSeparator>
                                {getSlotName(stepSlot)}
                            </PlayerPanelStepLabel>
                            <FontAwesomeIcon icon={faArrowRight} size="sm" />
                            <PlayerPanelStepName>{playerName || '…'}</PlayerPanelStepName>
                        </PlayerPanelStepButton>
                        {playerName && (
                            <PlayerPanelStepRemoveButton
                                type="text"
                                isCurrent={isCurrent}
                                icon={<FontAwesomeIcon icon={faCircleXmark} />}
                                aria-label={`Retirer ${playerName}`}
                                onClick={() => onRemove(stepSlot)}
                            />
                        )}
                    </PlayerPanelStep>
                );
            })}
        </PlayerPanelStepsList>
    );
};
