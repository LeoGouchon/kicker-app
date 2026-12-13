import { getDefaultNormalizer, screen, waitFor, within } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import type { PlayerAchievement } from '../../../../types/PlayerAchievement.type.ts';
import { useGridColumnCount } from '../../hooks/useGridColumnCount.ts';
import { AchievementSection } from './AchievementSection.tsx';

// jsdom has no layout: each test sets the number of columns of the grid
vi.mock('../../hooks/useGridColumnCount.ts', () => ({ useGridColumnCount: vi.fn() }));

const config: InternalAxiosRequestConfig = { headers: new AxiosHeaders() };

const buildHttpError = (status: number) =>
    new AxiosError(`Request failed with status code ${status}`, undefined, config, undefined, {
        status,
        statusText: '',
        headers: {},
        config,
        data: null,
    });

// Thresholds differ from the real catalogue on purpose
const buildAchievement = (overrides: Partial<PlayerAchievement> = {}): PlayerAchievement => ({
    code: 'WINS',
    level: 2,
    currentValue: 37,
    levels: [
        { level: 1, threshold: 5, unlockedAt: '2025-03-04T12:31:00Z', unlockedRatio: 17 / 28 },
        { level: 2, threshold: 20, unlockedAt: '2025-06-18T17:02:00.495Z', unlockedRatio: 12 / 28 },
        { level: 3, threshold: 40, unlockedAt: null, unlockedRatio: 0 },
    ],
    ...overrides,
});

const buildNotObtained = (code: string): PlayerAchievement => ({
    code,
    level: 0,
    currentValue: 0,
    levels: [{ level: 1, threshold: 8, unlockedAt: null, unlockedRatio: 0.5 }],
});

type SectionState = {
    achievements?: PlayerAchievement[];
    isPending?: boolean;
    error?: Error | null;
};

const renderSection = ({ achievements, isPending = false, error = null }: SectionState, onRetry = vi.fn()) =>
    renderWithProviders(
        <AchievementSection achievements={achievements} isPending={isPending} error={error} onRetry={onRetry} />
    );

const NONE_OBTAINED = "Aucun succès obtenu pour l'instant";

// The default normalizer turns the U+202F before the percent sign into a plain space
const keepSpaces = { normalizer: getDefaultNormalizer({ collapseWhitespace: false }) };

// The level of each code gives its rank once sorted: SEASON_TOP_THREE first, MATCHES_PLAYED last
const SEVEN_ACHIEVEMENTS: PlayerAchievement[] = [
    'MATCHES_PLAYED',
    'WINS',
    'DISTINCT_PARTNERS',
    'ELO_PEAK',
    'SEASON_CHAMPION',
    'SEASON_TOP_TWO',
    'SEASON_TOP_THREE',
].map((code, index) => ({
    code,
    level: index,
    currentValue: index,
    levels: Array.from({ length: 7 }, (_, rank) => ({
        level: rank + 1,
        threshold: rank + 1,
        unlockedAt: rank < index ? '2025-03-04T12:31:00Z' : null,
        unlockedRatio: rank < index ? 0.5 : 0,
    })),
}));

// The setup answers no to every media query, which gives the mobile layout: this one answers yes, for the desktop
const mockDesktop = () => {
    const matchMobile = window.matchMedia;
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({ ...matchMobile(query), matches: true }));
};

const getCardNames = () =>
    screen
        .getAllByRole('button')
        .filter((button) => button.hasAttribute('aria-haspopup'))
        .map((card) => card.querySelector('strong')?.textContent ?? card.textContent);

describe('AchievementSection', () => {
    beforeEach(() => {
        vi.mocked(useGridColumnCount).mockReturnValue(null);
    });

    // Gives the mobile matchMedia of the setup back after mockDesktop
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('shows a busy region without any card while loading', () => {
        renderSection({ isPending: true });

        expect(screen.getByRole('region', { name: 'Succès' })).toHaveAttribute('aria-busy', 'true');
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('hides the lines that size the desktop skeleton cards from assistive technologies', () => {
        mockDesktop();
        vi.mocked(useGridColumnCount).mockReturnValue(3);
        renderSection({ isPending: true });

        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('shows an error with a retry button on a server error', async () => {
        const onRetry = vi.fn();
        const { user } = renderSection({ error: buildHttpError(500) }, onRetry);

        expect(screen.getByText('Impossible de charger les succès')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Réessayer' }));

        expect(onRetry).toHaveBeenCalledTimes(1);
    });

    it.each([404, 401])('renders nothing on a %s response', (status) => {
        renderSection({ error: buildHttpError(status) });

        expect(screen.queryByRole('region', { name: 'Succès' })).not.toBeInTheDocument();
    });

    it('says that nothing is obtained yet and marks every card', () => {
        renderSection({ achievements: [buildNotObtained('WINS'), buildNotObtained('MATCHES_PLAYED')] });

        expect(screen.getByText(NONE_OBTAINED)).toBeInTheDocument();
        expect(screen.getAllByText('Non obtenu')).toHaveLength(2);
    });

    it('does not say that nothing is obtained when one achievement is obtained', () => {
        renderSection({ achievements: [buildAchievement(), buildNotObtained('MATCHES_PLAYED')] });

        expect(screen.queryByText(NONE_OBTAINED)).not.toBeInTheDocument();
    });

    it('says that there is nothing to show when every code is unknown', () => {
        renderSection({ achievements: [buildNotObtained('SEASON_RUNNER_UP'), buildNotObtained('FUTURE_CODE')] });

        expect(screen.getByText('Aucun succès à afficher')).toBeInTheDocument();
        expect(screen.queryByText(NONE_OBTAINED)).not.toBeInTheDocument();
    });

    it('shows four compact rows on mobile, then the others on demand', async () => {
        vi.mocked(useGridColumnCount).mockReturnValue(1);
        const { user } = renderSection({ achievements: SEVEN_ACHIEVEMENTS });

        expect(getCardNames()).toEqual(['Médaillé', 'Finaliste', 'Le patron', "Vers l'infini…"]);
        expect(screen.getByText('Top 3 de saison')).toBeInTheDocument();
        expect(screen.queryByText('04/03/2025')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Voir les 3 autres succès' }));

        expect(getCardNames()).toHaveLength(7);
    });

    it('shows two rows of the most advanced achievements, then the others on demand', async () => {
        mockDesktop();
        vi.mocked(useGridColumnCount).mockReturnValue(2);
        const { user } = renderSection({ achievements: SEVEN_ACHIEVEMENTS });

        expect(getCardNames()).toEqual(['Médaillé', 'Finaliste', 'Le patron', "Vers l'infini…"]);
        const showMore = screen.getByRole('button', { name: 'Voir les 3 autres succès' });
        expect(showMore).toHaveAttribute('aria-expanded', 'false');

        await user.click(showMore);

        expect(getCardNames()).toHaveLength(7);
        expect(screen.getByRole('button', { name: 'Voir moins' })).toHaveAttribute('aria-expanded', 'true');

        await user.click(screen.getByRole('button', { name: 'Voir moins' }));

        expect(getCardNames()).toHaveLength(4);
    });

    it('shows every achievement without a button when two rows hold them all', () => {
        mockDesktop();
        vi.mocked(useGridColumnCount).mockReturnValue(4);
        renderSection({ achievements: SEVEN_ACHIEVEMENTS });

        expect(getCardNames()).toHaveLength(7);
        expect(screen.queryByRole('button', { name: /Voir/ })).not.toBeInTheDocument();
    });

    it('opens the detail of a card on click', async () => {
        const { user } = renderSection({ achievements: [buildAchievement()] });

        await user.click(screen.getByRole('button', { name: /Cible à abattre/ }));

        const dialog = await screen.findByRole('dialog', { name: /Cible à abattre/ });
        expect(within(dialog).getByText('Gagner des matchs, en 1 contre 1 ou en 2 contre 2.')).toBeInTheDocument();
        expect(within(dialog).getByText('37 victoires')).toBeInTheDocument();
        expect(within(dialog).getByText('Niveau 2 / 3')).toBeInTheDocument();
        expect(within(dialog).getByText('Encore 3 victoires pour le niveau 3')).toBeInTheDocument();
        const levels = within(dialog).getAllByRole('listitem');
        expect(levels).toHaveLength(3);
        expect(within(levels[0]).getByText('Niveau 1')).toBeInTheDocument();
        expect(within(levels[0]).getByText('5 victoires · 61\u202f% des joueurs', keepSpaces)).toBeInTheDocument();
        expect(within(levels[0]).getByText('04/03/2025')).toBeInTheDocument();
        expect(within(levels[2]).getByText('40 victoires · Aucun joueur')).toBeInTheDocument();
        expect(within(levels[2]).getByText('Non obtenu')).toBeInTheDocument();
    });

    it('keeps the detail open when a refetch fails with the data still cached', async () => {
        // TanStack keeps the data of a failed refetch: the section gets both the achievements and the error
        const SectionWithFailedRefetch = () => {
            const [error, setError] = useState<Error | null>(null);

            return (
                <>
                    <button type="button" onClick={() => setError(buildHttpError(500))}>
                        Fail the refetch
                    </button>
                    <AchievementSection
                        achievements={[buildAchievement()]}
                        isPending={false}
                        error={error}
                        onRetry={() => setError(null)}
                    />
                </>
            );
        };
        const { user } = renderWithProviders(<SectionWithFailedRefetch />);

        await user.click(screen.getByRole('button', { name: /Cible à abattre/ }));
        await screen.findByRole('dialog', { name: /Cible à abattre/ });
        await user.click(screen.getByRole('button', { name: 'Fail the refetch' }));

        expect(screen.getByText('Impossible de charger les succès')).toBeInTheDocument();
        expect(screen.getByRole('dialog', { name: /Cible à abattre/ })).toBeInTheDocument();
    });

    it('opens the detail with the keyboard and closes it', async () => {
        // jsdom never ends the leave animation of the dialog: motion is turned off for this test
        const { user } = renderWithProviders(
            <ConfigProvider theme={{ token: { motion: false } }}>
                <AchievementSection
                    achievements={[buildAchievement()]}
                    isPending={false}
                    error={null}
                    onRetry={vi.fn()}
                />
            </ConfigProvider>
        );

        screen.getByRole('button', { name: /Cible à abattre/ }).focus();
        await user.keyboard('{Enter}');
        const dialog = await screen.findByRole('dialog');
        await user.click(within(dialog).getByRole('button', { name: 'Fermer' }));

        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
});
