import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { Dashboard } from './Dashboard.tsx';

vi.mock('../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));
vi.mock('../../utils/api.ts', () => ({ api: { get: () => new Promise(() => undefined) } }));

describe('Dashboard', () => {
    it('reminds of a live match not saved yet', () => {
        keptLiveMatchStore.start(buildLiveMatch());
        renderWithProviders(<Dashboard />);

        expect(screen.getByRole('alert')).toHaveTextContent('Match en direct non enregistré, 0 - 0');
        expect(screen.getByRole('link', { name: 'Reprendre' })).toHaveAttribute('href', '/live-match');
    });

    it('asks what to do with a match in progress before starting another one', async () => {
        keptLiveMatchStore.start(buildLiveMatch());
        const { user } = renderWithProviders(<Dashboard />);

        await user.click(screen.getByRole('button', { name: /^Jouer en direct/ }));

        expect(await screen.findByRole('dialog', { name: 'Reprendre la partie en cours ?' })).toBeInTheDocument();
        expect(keptLiveMatchStore.get().status).toBe('kept');
    });

    it('shows no reminder without a kept match', () => {
        renderWithProviders(<Dashboard />);

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
