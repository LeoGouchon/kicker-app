import { screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { PlayerSlot } from './PlayerSlot.tsx';

const labels = new Map([['lea', 'Léa M']]);

type FilledPlayerSlotProps = {
    onOpen: () => void;
    onChange: (playerId: string | undefined) => void;
};

const FilledPlayerSlot = ({ onOpen, onChange }: FilledPlayerSlotProps) => {
    const [playerId, setPlayerId] = useState<string | undefined>('lea');

    const handleChange = (nextPlayerId: string | undefined) => {
        setPlayerId(nextPlayerId);
        onChange(nextPlayerId);
    };

    return (
        <PlayerSlot team="A" position={1} labels={labels} onOpen={onOpen} value={playerId} onChange={handleChange} />
    );
};

describe('PlayerSlot', () => {
    it('has no remove button when empty', () => {
        renderWithProviders(<PlayerSlot team="B" position={2} labels={labels} onOpen={vi.fn()} />);

        expect(screen.getAllByRole('button')).toHaveLength(1);
        expect(screen.getByRole('button', { name: 'Équipe B, joueur 2 : à choisir' })).toHaveTextContent('+ Joueur 2');
    });

    it('uses the given slot name', () => {
        renderWithProviders(<PlayerSlot team="A" position={1} slotName="Attaquant" labels={labels} onOpen={vi.fn()} />);

        expect(screen.getByRole('button', { name: 'Équipe A, attaquant : à choisir' })).toHaveTextContent(
            '+ Attaquant'
        );
    });

    it('removes the player without opening the panel, then focuses the emptied slot', async () => {
        const onOpen = vi.fn();
        const onChange = vi.fn();
        const { user } = renderWithProviders(<FilledPlayerSlot onOpen={onOpen} onChange={onChange} />);

        await user.click(screen.getByRole('button', { name: 'Retirer Léa M' }));

        expect(onChange).toHaveBeenCalledExactlyOnceWith(undefined);
        expect(onOpen).not.toHaveBeenCalled();
        expect(screen.queryByRole('button', { name: 'Retirer Léa M' })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Équipe A, joueur 1 : à choisir' })).toHaveFocus();
    });

    it('opens the panel when the name is pressed', async () => {
        const onOpen = vi.fn();
        const onChange = vi.fn();
        const { user } = renderWithProviders(<FilledPlayerSlot onOpen={onOpen} onChange={onChange} />);

        await user.click(screen.getByText('Léa M'));

        expect(screen.getByRole('button', { name: 'Équipe A, joueur 1 : Léa M' })).toBeInTheDocument();
        expect(onOpen).toHaveBeenCalledOnce();
        expect(onChange).not.toHaveBeenCalled();
    });
});
