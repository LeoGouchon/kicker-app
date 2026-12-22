import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import { DashboardCard } from './DashboardCard.tsx';

describe('DashboardCard', () => {
    it('is reached by keyboard and activated by Enter then Space', async () => {
        const onActivate = vi.fn();
        const { user } = renderWithProviders(
            <DashboardCard tone="ink" onActivate={onActivate}>
                Enregistrer un nouveau match
            </DashboardCard>
        );

        await user.tab();
        const card = screen.getByRole('button', { name: 'Enregistrer un nouveau match' });
        expect(card).toHaveFocus();

        await user.keyboard('{Enter}');
        await user.keyboard(' ');
        expect(onActivate).toHaveBeenCalledTimes(2);
    });

    it('is activated by a click', async () => {
        const onActivate = vi.fn();
        const { user } = renderWithProviders(<DashboardCard onActivate={onActivate}>Historique</DashboardCard>);

        await user.click(screen.getByRole('button', { name: 'Historique' }));

        expect(onActivate).toHaveBeenCalledTimes(1);
    });

    it('ignores a click on a link inside the card', async () => {
        const onActivate = vi.fn();
        const { user } = renderWithProviders(
            <DashboardCard onActivate={onActivate}>
                <a href="#match">Match</a>
            </DashboardCard>
        );

        await user.click(screen.getByRole('link', { name: 'Match' }));

        expect(onActivate).not.toHaveBeenCalled();
    });

    it('does not activate when disabled', async () => {
        const onActivate = vi.fn();
        const { user } = renderWithProviders(
            <DashboardCard tone="forest" disabled onActivate={onActivate}>
                Comprendre les points
            </DashboardCard>
        );

        const card = screen.getByRole('button', { name: 'Comprendre les points' });
        expect(card).toHaveAttribute('aria-disabled', 'true');

        await user.tab();
        expect(card).not.toHaveFocus();

        await user.click(card);
        card.focus();
        await user.keyboard('{Enter}');
        await user.keyboard(' ');
        expect(onActivate).not.toHaveBeenCalled();
    });

    it('is a plain card without onActivate', () => {
        renderWithProviders(<DashboardCard>Classement</DashboardCard>);

        expect(screen.getByText('Classement')).toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
