import { screen, waitFor, within } from '@testing-library/react';
import { ConfigProvider } from 'antd';
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../../../test/renderWithProviders.tsx';
import type { PlayerAchievement } from '../../../../types/PlayerAchievement.type.ts';
import { AchievementSection } from './AchievementSection.tsx';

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
        { level: 1, threshold: 5, unlockedAt: '2025-03-04T12:31:00Z' },
        { level: 2, threshold: 20, unlockedAt: '2025-06-18T17:02:00.495Z' },
        { level: 3, threshold: 40, unlockedAt: null },
    ],
    ...overrides,
});

const buildNotObtained = (code: string): PlayerAchievement => ({
    code,
    level: 0,
    currentValue: 0,
    levels: [{ level: 1, threshold: 8, unlockedAt: null }],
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

describe('AchievementSection', () => {
    it('shows a busy region without any card while loading', () => {
        renderSection({ isPending: true });

        expect(screen.getByRole('region', { name: 'Succès' })).toHaveAttribute('aria-busy', 'true');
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
        expect(within(levels[0]).getByText('5 victoires')).toBeInTheDocument();
        expect(within(levels[0]).getByText('04/03/2025')).toBeInTheDocument();
        expect(within(levels[2]).getByText('40 victoires')).toBeInTheDocument();
        expect(within(levels[2]).getByText('Non obtenu')).toBeInTheDocument();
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
