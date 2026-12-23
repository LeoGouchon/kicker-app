import { screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import { ScorePicker } from './ScorePicker.tsx';

const ClearableScorePicker = () => {
    const [score, setScore] = useState<number>();

    return (
        <>
            <ScorePicker team="A" value={score} onChange={setScore} />
            <button onClick={() => setScore(undefined)}>Vider</button>
        </>
    );
};

describe('ScorePicker', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('renders the scores from 0 to 10 in order, none checked', () => {
        renderWithProviders(<ScorePicker team="A" />);

        const radios = screen.getAllByRole('radio');

        expect(radios).toHaveLength(11);
        radios.forEach((radio, score) => {
            expect(radio).toHaveAccessibleName(String(score));
            expect(radio).not.toBeChecked();
        });
    });

    it('calls onChange with 0 when 0 is chosen', async () => {
        const onChange = vi.fn();
        const { user } = renderWithProviders(<ScorePicker team="A" onChange={onChange} />);

        await user.click(screen.getByRole('radio', { name: '0' }));

        expect(onChange).toHaveBeenCalledExactlyOnceWith(0);
    });

    it.each(['A', 'B'] as const)('names the group after team %s and links it to its error', (team) => {
        renderWithProviders(
            <>
                <ScorePicker team={team} aria-describedby="score-error" aria-invalid="true" />
                <p id="score-error">Veuillez choisir un score</p>
            </>
        );

        const group = screen.getByRole('radiogroup', { name: `Score de l'équipe ${team}` });

        expect(within(group).getAllByRole('radio')).toHaveLength(11);
        expect(group).toHaveAccessibleDescription('Veuillez choisir un score');
        expect(group).toBeInvalid();
    });

    it('checks only the given score and keeps its name free of the check icon', () => {
        renderWithProviders(<ScorePicker team="A" value={7} />);

        expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName('7');
    });

    it('puts the id on the radio of the winning score', () => {
        renderWithProviders(<ScorePicker team="A" id="scoreA" />);

        expect(screen.getByRole('radio', { name: '10' })).toHaveAttribute('id', 'scoreA');
        expect(screen.getByRole('radiogroup')).not.toHaveAttribute('id');
    });

    it('stays in place when a score is chosen and returns to the 10 side when it is cleared', async () => {
        // jsdom has no layout: give the row a width to scroll
        vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(600);
        const { user } = renderWithProviders(<ClearableScorePicker />);
        const row = screen.getByRole('radiogroup').parentElement as HTMLElement;
        expect(row.scrollLeft).toBe(600);

        row.scrollLeft = 100;
        await user.click(screen.getByRole('radio', { name: '3' }));
        expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName('3');
        expect(row.scrollLeft).toBe(100);

        await user.click(screen.getByRole('button', { name: 'Vider' }));
        expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
        expect(row.scrollLeft).toBe(600);
    });
});
