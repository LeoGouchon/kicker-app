import { useState } from 'react';

import { getNextEmptySlot, getPlayerSlots, type MatchDraft, type PlayerSlotName } from '../utils/matchEntry.ts';

type PlacementForm = {
    getFieldsValue: () => MatchDraft;
    setFieldValue: (slot: PlayerSlotName, playerId: string | undefined) => void;
};

type UsePlayerPlacementResult = {
    activeSlot: PlayerSlotName;
    isPanelOpen: boolean;
    openSlot: (slot: PlayerSlotName) => void;
    selectPlayer: (playerId: string) => void;
    removePlayer: (slot: PlayerSlotName) => void;
    closePanel: () => void;
};

export const usePlayerPlacement = (form: PlacementForm, onChanged?: () => void): UsePlayerPlacementResult => {
    const [activeSlot, setActiveSlot] = useState<PlayerSlotName>('playerA1');
    const [isPanelOpen, setIsPanelOpen] = useState(false);

    const openSlot = (slot: PlayerSlotName) => {
        setActiveSlot(slot);
        setIsPanelOpen(true);
    };

    const closePanel = () => setIsPanelOpen(false);

    const selectPlayer = (playerId: string) => {
        // Not the watched values, which lag behind the form: a fast tap would place the same player twice, or in a slot
        // that a switch to 1 vs 1 has just removed
        const currentValues = form.getFieldsValue();
        const { teamSize } = currentValues;
        if (getPlayerSlots(teamSize).some((slot) => currentValues[slot] === playerId)) return;

        form.setFieldValue(activeSlot, playerId);
        // setFieldValue does not trigger onValuesChange
        onChanged?.();

        const nextSlot = getNextEmptySlot({ ...currentValues, [activeSlot]: playerId }, teamSize, activeSlot);
        if (nextSlot) setActiveSlot(nextSlot);
        else closePanel();
    };

    const removePlayer = (slot: PlayerSlotName) => {
        form.setFieldValue(slot, undefined);
        onChanged?.();
    };

    return { activeSlot, isPanelOpen, openSlot, selectPlayer, removePlayer, closePanel };
};
