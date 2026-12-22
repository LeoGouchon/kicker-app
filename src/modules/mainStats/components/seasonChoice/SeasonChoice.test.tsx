import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useGetSeasonsStats } from '../../../../hooks/useApiEndPoint/useStats.ts';
import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import { SeasonChoice } from './SeasonChoice.tsx';

vi.mock('../../../../hooks/useApiEndPoint/useStats.ts', () => ({
    useGetSeasonsStats: vi.fn(),
}));

const mockSeasons = (query: Partial<ReturnType<typeof useGetSeasonsStats>>) => {
    vi.mocked(useGetSeasonsStats).mockReturnValue(query as ReturnType<typeof useGetSeasonsStats>);
};

describe('SeasonChoice', () => {
    beforeEach(() => {
        vi.mocked(useGetSeasonsStats).mockReset();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('reserves the space, then shows the skeleton after 200 ms', () => {
        vi.useFakeTimers();
        mockSeasons({ data: undefined, isLoadingError: false });

        renderWithProviders(<SeasonChoice />);

        act(() => vi.advanceTimersByTime(199));
        expect(screen.getByRole('status', { hidden: true })).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();

        act(() => vi.advanceTimersByTime(1));
        expect(screen.getByRole('status', { name: 'Chargement des saisons' })).toBeInTheDocument();
    });

    it('offers to retry when the seasons cannot be loaded', async () => {
        const refetch = vi.fn();
        mockSeasons({ data: undefined, isLoadingError: true, refetch } as Partial<
            ReturnType<typeof useGetSeasonsStats>
        >);

        const { user } = renderWithProviders(<SeasonChoice />);

        expect(screen.getByText('Impossible de charger les saisons.')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Réessayer' }));
        expect(refetch).toHaveBeenCalledTimes(1);
    });
});
