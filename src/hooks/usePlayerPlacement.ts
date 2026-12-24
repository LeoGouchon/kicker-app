import { useState } from 'react';

import {
    getNextEmptySlot,
    getPlayerSlots,
    type PlacedPlayers,
    type PlayerSlotName,
    type TeamSize,
} from '../utils/matchEntry.ts';

type PlacementForm = {
    getFieldsValue: () => PlacedPlayers;
    setFieldValue: (slot: PlayerSlotName, playerId: string) => void;
};

type UsePlayerPlacementResult = {
    activeSlot: PlayerSlotName;
    isPanelOpen: boolean;
    openSlot: (slot: PlayerSlotName) => void;
    selectPlayer: (playerId: string) => void;
    closePanel: () => void;
};

export const usePlayerPlacement = (
    form: PlacementForm,
    teamSize: TeamSize,
    onPlaced?: () => void
): UsePlayerPlacementResult => {
    const [activeSlot, setActiveSlot] = useState<PlayerSlotName>('playerA1');
    const [isPanelOpen, setIsPanelOpen] = useState(false);

    const openSlot = (slot: PlayerSlotName) => {
        setActiveSlot(slot);
        setIsPanelOpen(true);
    };

    const closePanel = () => setIsPanelOpen(false);

    const selectPlayer = (playerId: string) => {
        // Not the watched values, which lag behind the form: a fast second tap would place the same player twice
        const currentValues = form.getFieldsValue();
        if (getPlayerSlots(teamSize).some((slot) => currentValues[slot] === playerId)) return;

        form.setFieldValue(activeSlot, playerId);
        // setFieldValue does not trigger onValuesChange
        onPlaced?.();

        const nextSlot = getNextEmptySlot({ ...currentValues, [activeSlot]: playerId }, teamSize, activeSlot);
        if (nextSlot) setActiveSlot(nextSlot);
        else closePanel();
    };

    return { activeSlot, isPanelOpen, openSlot, selectPlayer, closePanel };
};
