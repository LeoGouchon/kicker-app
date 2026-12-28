import { faCircleXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';

import type { TeamSide } from '../../utils/matchEntry.ts';
import {
    PlayerSlotMainButton,
    PlayerSlotName,
    PlayerSlotRemoveButton,
    PlayerSlotWrapper,
} from './PlayerSlot.style.tsx';

type PlayerSlotProps = {
    team: TeamSide;
    position: 1 | 2;
    slotName?: string;
    labels: Map<string, string>;
    onOpen: () => void;
    id?: string;
    value?: string;
    onChange?: (playerId: string | undefined) => void;
    'aria-describedby'?: string;
    'aria-invalid'?: 'true';
};

export const PlayerSlot = ({
    team,
    position,
    slotName = `Joueur ${position}`,
    labels,
    onOpen,
    id,
    value,
    onChange,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
}: PlayerSlotProps) => {
    const mainButtonRef = useRef<HTMLButtonElement>(null);
    // A placed player without a label must still show as placed
    const playerName = value && (labels.get(value) ?? slotName);

    const handleRemove = () => {
        onChange?.(undefined);
        // The remove button disappears with the player and would take the focus with it
        mainButtonRef.current?.focus();
    };

    return (
        <PlayerSlotWrapper>
            <PlayerSlotMainButton
                ref={mainButtonRef}
                id={id}
                hasPlayer={!!playerName}
                type={playerName ? 'default' : 'dashed'}
                danger={!!ariaInvalid}
                aria-label={`Équipe ${team}, ${slotName.toLowerCase()} : ${playerName || 'à choisir'}`}
                aria-describedby={ariaDescribedBy}
                aria-invalid={ariaInvalid}
                onClick={onOpen}
            >
                <PlayerSlotName>{playerName || `+ ${slotName}`}</PlayerSlotName>
            </PlayerSlotMainButton>
            {playerName && (
                <PlayerSlotRemoveButton
                    type="text"
                    icon={<FontAwesomeIcon icon={faCircleXmark} />}
                    aria-label={`Retirer ${playerName}`}
                    onClick={handleRemove}
                />
            )}
        </PlayerSlotWrapper>
    );
};
