import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { Dashboard } from './Dashboard.tsx';

vi.mock('../../utils/api.ts', () => ({ api: { get: () => new Promise(() => undefined) } }));

describe('Dashboard', () => {
    it('reminds of a live match not saved yet', () => {
        keptLiveMatchStore.start(buildLiveMatch());
        renderWithProviders(<Dashboard />);

        expect(screen.getByRole('alert')).toHaveTextContent('Match en direct non enregistré, 0 - 0');
        expect(screen.getByRole('link', { name: 'Reprendre' })).toHaveAttribute('href', '/live-match');
    });

    it('shows no reminder without a kept match', () => {
        renderWithProviders(<Dashboard />);

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
