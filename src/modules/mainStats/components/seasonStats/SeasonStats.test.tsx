import { act, fireEvent, screen } from '@testing-library/react';
import { useState, useSyncExternalStore } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useGetGlobalStats } from '../../../../hooks/useApiEndPoint/useStats.ts';
import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import type { GlobalStats } from '../../../../types/GlobalStats.type.ts';
import { SeasonStats } from './SeasonStats.tsx';

vi.mock('../../../../hooks/useApiEndPoint/useStats.ts', () => ({
    useGetGlobalStats: vi.fn(),
}));

const buildPlayer = (overrides: Partial<GlobalStats> = {}): GlobalStats => ({
    playerId: 'player-1',
    firstname: 'Léo',
    lastname: 'Gouchon',
    wins: 5,
    losses: 3,
    winRate: 0.625,
    totalMatches: 8,
    lastMatches: [],
    currentElo: null,
    rank: 0,
    rankLastWeek: null,
    eloLastWeek: null,
    ...overrides,
});

const newPlayer = buildPlayer({ playerId: 'new', firstname: 'Nina', lastname: 'Martin' });
const inactivePlayer = buildPlayer({
    playerId: 'inactive',
    firstname: 'Igor',
    lastname: 'Petit',
    totalMatches: 50,
    currentElo: 1620,
});
const rankedPlayer = buildPlayer({
    playerId: 'ranked',
    firstname: 'Rita',
    lastname: 'Classée',
    totalMatches: 40,
    currentElo: 1700,
    rank: 1,
    rankLastWeek: 1,
    eloLastWeek: 1690,
});

const mockQuery = (query: Partial<Record<keyof ReturnType<typeof useGetGlobalStats>, unknown>>) => {
    vi.mocked(useGetGlobalStats).mockReturnValue(query as ReturnType<typeof useGetGlobalStats>);
};

const mockStats = (data: GlobalStats[]) => mockQuery({ data });

type StubbedQuery = Parameters<typeof mockQuery>[0];

// Lets a test change the state of a season's query while the component is mounted
const createStatsStore = (initial: Record<number, StubbedQuery>) => {
    const queries = { ...initial };
    const listeners = new Set<() => void>();
    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };
    const useStubbedStats = ({ year = 0 }: { year?: number } = {}) =>
        useSyncExternalStore(subscribe, () => queries[year]) as ReturnType<typeof useGetGlobalStats>;

    vi.mocked(useGetGlobalStats).mockImplementation(useStubbedStats);

    return {
        update: (year: number, query: StubbedQuery) =>
            act(() => {
                queries[year] = query;
                listeners.forEach((listener) => listener());
            }),
    };
};

// Starts on the first year
const SeasonSwitcher = ({ years }: { years: number[] }) => {
    const [year, setYear] = useState(years[0]);

    return (
        <>
            {years.map((option) => (
                <button key={option} onClick={() => setYear(option)}>{`Choisir ${option}`}</button>
            ))}
            <SeasonStats year={year} quarter={year === 0 ? 0 : 1} />
        </>
    );
};

// fireEvent: user-event waits on real timers, which some of these tests replace
const switchSeason = (year: number) => fireEvent.click(screen.getByRole('button', { name: `Choisir ${year}` }));

const seasonPlayer = buildPlayer({ playerId: 'season', firstname: 'Sam', lastname: 'Saison', rank: 1 });

describe('SeasonStats', () => {
    beforeEach(() => {
        vi.mocked(useGetGlobalStats).mockReset();
        // The virtual antd table needs ResizeObserver, which jsdom lacks
        vi.stubGlobal(
            'ResizeObserver',
            class {
                observe() {}
                unobserve() {}
                disconnect() {}
            }
        );
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    // First on purpose: React reports a missing key only once
    it('gives every ranked row a stable key', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        mockStats([rankedPlayer, seasonPlayer]);

        renderWithProviders(<SeasonStats year={0} quarter={0} />);

        const messages = consoleError.mock.calls.map((call) => call.join(' '));
        consoleError.mockRestore();
        expect(messages.filter((message) => message.includes('unique "key"'))).toEqual([]);
    });

    it('tags the unranked players of the all-time ranking', () => {
        mockStats([rankedPlayer, newPlayer, inactivePlayer]);

        renderWithProviders(<SeasonStats year={0} quarter={0} />);

        expect(screen.getByText('Joueurs classés (min. 10 matchs + 1 match récemment)')).toBeInTheDocument();
        expect(screen.getByText('Joueurs non classés (moins de 10 matchs ou aucun match récent)')).toBeInTheDocument();
        expect(screen.getByText('Nouveau')).toBeInTheDocument();
        expect(screen.getByText('Inactif')).toBeInTheDocument();
        expect(screen.getByText('1620')).toBeInTheDocument();
    });

    it('lists every player with a tag when nobody is ranked', () => {
        mockStats([newPlayer, inactivePlayer]);

        renderWithProviders(<SeasonStats year={0} quarter={0} />);

        expect(screen.getByText('Nina Martin', { exact: false })).toBeInTheDocument();
        expect(screen.getByText('Igor Petit', { exact: false })).toBeInTheDocument();
        expect(screen.getByText('Nouveau')).toBeInTheDocument();
        expect(screen.getByText('Inactif')).toBeInTheDocument();
    });

    it('keeps the season labels and hides tags and elo of unranked players', () => {
        mockStats([rankedPlayer, newPlayer, inactivePlayer]);

        renderWithProviders(<SeasonStats year={2026} quarter={3} />);

        expect(screen.getByText('Joueurs classés (min. 10 matchs)')).toBeInTheDocument();
        expect(screen.getByText('Joueurs non classé (-10 matchs)')).toBeInTheDocument();
        expect(screen.queryByText('Nouveau')).not.toBeInTheDocument();
        expect(screen.queryByText('Inactif')).not.toBeInTheDocument();
        expect(screen.queryByText('1620')).not.toBeInTheDocument();
    });

    it('reserves the space, then shows the skeleton after 200 ms', () => {
        vi.useFakeTimers();
        mockQuery({ data: undefined, isLoadingError: false });

        renderWithProviders(<SeasonStats year={0} quarter={0} />);

        act(() => vi.advanceTimersByTime(199));
        expect(screen.getByRole('status', { hidden: true })).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();

        act(() => vi.advanceTimersByTime(1));
        expect(screen.getByRole('status', { name: 'Chargement du classement' })).toBeInTheDocument();
    });

    it('offers to retry when the ranking cannot be loaded', async () => {
        const refetch = vi.fn();
        mockQuery({ data: undefined, isError: true, isLoadingError: true, refetch });

        const { user } = renderWithProviders(<SeasonStats year={0} quarter={0} />);

        expect(screen.getByText('Impossible de charger le classement.')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Réessayer' }));
        expect(refetch).toHaveBeenCalledTimes(1);
    });

    it('keeps the ranking when a background refresh fails', () => {
        mockQuery({ data: [rankedPlayer], isError: true, isLoadingError: false });

        renderWithProviders(<SeasonStats year={0} quarter={0} />);

        expect(screen.getByText('Rita Classée', { exact: false })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Réessayer' })).not.toBeInTheDocument();
    });

    it('tells when the season has no statistics', () => {
        mockStats([]);

        renderWithProviders(<SeasonStats year={2020} quarter={1} />);

        expect(
            screen.getByText("La saison sélectionnée n'existe pas ou n'a pas encore de statistiques.")
        ).toBeInTheDocument();
    });

    it('keeps the previous ranking, title and columns while the next season loads', () => {
        const store = createStatsStore({
            0: { data: [rankedPlayer] },
            2025: { data: [rankedPlayer], isPlaceholderData: true },
        });
        renderWithProviders(<SeasonSwitcher years={[0, 2025]} />);

        switchSeason(2025);

        expect(screen.getByText('Toutes les saisons cumulées')).toBeInTheDocument();
        expect(screen.getByText('Rita Classée', { exact: false })).toBeInTheDocument();
        // antd repeats the header in a hidden measure row
        expect(screen.getAllByText('Diff 7j')[0]).toBeInTheDocument();

        store.update(2025, { data: [seasonPlayer], isPlaceholderData: false });

        expect(screen.getByText('Année 2025 - Trimestre 1')).toBeInTheDocument();
        expect(screen.getByText('Sam Saison', { exact: false })).toBeInTheDocument();
        expect(screen.queryByText('Rita Classée', { exact: false })).not.toBeInTheDocument();
        expect(screen.queryByText('Diff 7j')).not.toBeInTheDocument();
    });

    it('dims the previous ranking only after 200 ms', () => {
        vi.useFakeTimers();
        createStatsStore({
            0: { data: [rankedPlayer] },
            2025: { data: [rankedPlayer], isPlaceholderData: true },
        });
        renderWithProviders(<SeasonSwitcher years={[0, 2025]} />);
        const ranking = screen.getByText('Toutes les saisons cumulées').parentElement;

        switchSeason(2025);
        act(() => vi.advanceTimersByTime(199));
        expect(ranking).not.toHaveStyle({ opacity: '0.5' });

        act(() => vi.advanceTimersByTime(1));
        expect(ranking).toHaveStyle({ opacity: '0.5' });
    });

    it('replaces the previous ranking with the error of the new season', () => {
        createStatsStore({
            0: { data: [rankedPlayer] },
            2025: { data: undefined, isLoadingError: true },
        });
        renderWithProviders(<SeasonSwitcher years={[0, 2025]} />);

        switchSeason(2025);

        expect(screen.queryByText('Rita Classée', { exact: false })).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument();
    });

    it('shows the skeleton when retrying a failed season', () => {
        vi.useFakeTimers();
        const store = createStatsStore({
            0: { data: [rankedPlayer] },
            2025: { data: undefined, isLoadingError: true },
        });
        renderWithProviders(<SeasonSwitcher years={[0, 2025]} />);
        switchSeason(2025);

        store.update(2025, {
            data: [rankedPlayer],
            isPlaceholderData: true,
            isLoadingError: false,
            errorUpdateCount: 1,
        });
        act(() => vi.advanceTimersByTime(200));

        expect(screen.queryByText('Rita Classée', { exact: false })).not.toBeInTheDocument();
        expect(screen.getByRole('status', { name: 'Chargement du classement' })).toBeInTheDocument();

        store.update(2025, { data: [seasonPlayer], isPlaceholderData: false, errorUpdateCount: 1 });

        expect(screen.getByText('Année 2025 - Trimestre 1')).toBeInTheDocument();
        expect(screen.getByText('Sam Saison', { exact: false })).toBeInTheDocument();
    });

    it('shows the skeleton when choosing another season after a failure', () => {
        vi.useFakeTimers();
        const store = createStatsStore({
            0: { data: [rankedPlayer] },
            2025: { data: undefined, isLoadingError: true },
            2024: { data: [rankedPlayer], isPlaceholderData: true, errorUpdateCount: 0 },
        });
        renderWithProviders(<SeasonSwitcher years={[0, 2025, 2024]} />);
        switchSeason(2025);

        switchSeason(2024);
        act(() => vi.advanceTimersByTime(200));

        expect(screen.queryByText('Rita Classée', { exact: false })).not.toBeInTheDocument();
        expect(screen.getByRole('status', { name: 'Chargement du classement' })).toBeInTheDocument();

        store.update(2024, { data: [seasonPlayer], isPlaceholderData: false });

        expect(screen.getByText('Année 2024 - Trimestre 1')).toBeInTheDocument();
        expect(screen.getByText('Sam Saison', { exact: false })).toBeInTheDocument();
    });

    it('keeps the ranking on screen when choosing a season that failed before', () => {
        const store = createStatsStore({
            0: { data: [rankedPlayer] },
            2025: { data: undefined, isLoadingError: true },
        });
        renderWithProviders(<SeasonSwitcher years={[0, 2025]} />);
        switchSeason(2025);
        switchSeason(0);
        store.update(2025, { data: [rankedPlayer], isPlaceholderData: true, errorUpdateCount: 1 });

        switchSeason(2025);

        expect(screen.getByText('Toutes les saisons cumulées')).toBeInTheDocument();
        expect(screen.getByText('Rita Classée', { exact: false })).toBeInTheDocument();
    });

    it('shows the skeleton when leaving an empty season', () => {
        vi.useFakeTimers();
        createStatsStore({
            2020: { data: [] },
            2025: { data: [], isPlaceholderData: true },
        });
        renderWithProviders(<SeasonSwitcher years={[2020, 2025]} />);

        switchSeason(2025);
        act(() => vi.advanceTimersByTime(200));

        expect(screen.queryByText(/La saison sélectionnée n'existe pas/)).not.toBeInTheDocument();
        expect(screen.getByRole('status', { name: 'Chargement du classement' })).toBeInTheDocument();
    });

    it('cascades the ranked rows only', () => {
        mockStats([rankedPlayer, newPlayer]);

        renderWithProviders(<SeasonStats year={0} quarter={0} />);

        expect(screen.getByRole('row', { name: /Rita Classée/ })).toHaveClass('season-stats-row-entrance-0');
        expect(screen.getByRole('row', { name: /Nina Martin/ }).className).not.toContain('row-entrance');
    });

    it('does not animate the rows after a sort', () => {
        // Frozen timers: only the sort can end the cascade
        vi.useFakeTimers();
        mockStats([rankedPlayer]);
        renderWithProviders(<SeasonStats year={0} quarter={0} />);
        expect(screen.getByRole('row', { name: /Rita Classée/ })).toHaveClass('season-stats-row-entrance-0');

        fireEvent.click(screen.getAllByRole('columnheader', { name: /Ratio/ })[0]);

        expect(screen.getByRole('row', { name: /Rita Classée/ }).className).not.toContain('row-entrance');
    });
});
