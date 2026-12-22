import { fireEvent, getDefaultNormalizer, screen } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../../../../../test/renderWithProviders.tsx';
import type { PlayerAchievement } from '../../../../../../types/PlayerAchievement.type.ts';
import { toAchievementViews } from '../../AchievementSection.utils.tsx';
import { AchievementCard } from './AchievementCard.tsx';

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

// The default normalizer turns the U+202F digit separator into a plain space
const keepSpaces = { normalizer: getDefaultNormalizer({ collapseWhitespace: false }) };

type RenderOptions = { onOpen?: ComponentProps<typeof AchievementCard>['onOpen']; isCompact?: boolean };

const renderCard = (
    overrides: Partial<PlayerAchievement> = {},
    { onOpen = vi.fn(), isCompact = false }: RenderOptions = {}
) =>
    renderWithProviders(
        <AchievementCard
            achievement={toAchievementViews([buildAchievement(overrides)])[0]}
            isCompact={isCompact}
            onOpen={onOpen}
        />
    );

// Seven levels, the first `level` of them unlocked
const buildSevenLevels = (level: number): Partial<PlayerAchievement> => ({
    level,
    currentValue: 10 * level,
    levels: Array.from({ length: 7 }, (_, index) => ({
        level: index + 1,
        threshold: 10 * (index + 1),
        unlockedAt: index < level ? '2025-03-04T12:31:00Z' : null,
        unlockedRatio: 0.5,
    })),
});

// antd exposes no role for the steps of the gauge: only their class tells the filled ones
const countFilledSteps = (container: HTMLElement): number =>
    container.querySelectorAll('.ant-progress-steps-item-active').length;

describe('AchievementCard', () => {
    it.each([
        ['the top level', 7, '✦', 'Niveau 7 / 7', 7],
        ['the penultimate level', 6, '❖', 'Niveau 6 / 7', 6],
        ['a lower level', 2, '◈', 'Niveau 2 / 7', 2],
        ['level 0', 0, '◇', 'Non obtenu', 0],
    ])('shows %s with its glyph, its level text and its filled steps', (_, level, glyph, levelText, filledSteps) => {
        const { container } = renderCard(buildSevenLevels(level));

        expect(screen.getByText(glyph)).toHaveAttribute('aria-hidden', 'true');
        expect(screen.getByText(levelText)).toBeVisible();
        expect(container.querySelectorAll('.ant-progress-steps-item')).toHaveLength(7);
        expect(countFilledSteps(container)).toBe(filledSteps);
    });

    it('marks a level unlocked in the last 7 days', () => {
        const [view] = toAchievementViews([buildAchievement()], new Date('2025-06-21T00:00:00Z'));
        renderWithProviders(<AchievementCard achievement={view} isCompact={false} onOpen={vi.fn()} />);

        expect(screen.getByTitle('Niveau obtenu ces 7 derniers jours')).toHaveTextContent('Nouveau');
    });

    it('does not mark older levels', () => {
        const [view] = toAchievementViews([buildAchievement()], new Date('2025-07-01T00:00:00Z'));
        renderWithProviders(<AchievementCard achievement={view} isCompact={false} onOpen={vi.fn()} />);

        expect(screen.queryByText('Nouveau')).not.toBeInTheDocument();
    });

    it('shows an obtained achievement with its level, date and progress', () => {
        renderCard();

        expect(screen.getByText('Cible à abattre')).toBeInTheDocument();
        expect(screen.getByText('Victoires')).toBeInTheDocument();
        expect(screen.getByText('Niveau 2 / 3')).toBeInTheDocument();
        expect(screen.getByText('18/06/2025')).toBeInTheDocument();
        expect(screen.getByText('37 / 40 victoires')).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('shows an achievement not obtained with its goal', () => {
        renderCard({
            code: 'MATCHES_PLAYED',
            level: 0,
            currentValue: 3,
            levels: [
                { level: 1, threshold: 8, unlockedAt: null, unlockedRatio: 0.5 },
                { level: 2, threshold: 40, unlockedAt: null, unlockedRatio: 0.5 },
            ],
        });

        expect(screen.getByText('Non obtenu')).toBeInTheDocument();
        expect(screen.getByText('3 / 8 matchs')).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('shows the maximum level with the current value and no bar', () => {
        renderCard({
            code: 'MATCHES_PLAYED',
            level: 2,
            currentValue: 5120,
            levels: [
                { level: 1, threshold: 8, unlockedAt: '2025-03-04T12:31:00Z', unlockedRatio: 0.5 },
                { level: 2, threshold: 40, unlockedAt: '2025-06-18T17:02:00Z', unlockedRatio: 0.5 },
            ],
        });

        expect(screen.getByText('Niveau maximal')).toBeInTheDocument();
        expect(screen.getByText('5\u202f120 matchs', keepSpaces)).toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });

    it('shows an ELO peak without value as not obtained, without progress', () => {
        renderCard({
            code: 'ELO_PEAK',
            level: 0,
            currentValue: null,
            levels: [{ level: 1, threshold: 1540, unlockedAt: null, unlockedRatio: 0.5 }],
        });

        expect(screen.getByText('Non obtenu')).toBeInTheDocument();
        expect(screen.queryByText(/ \/ /)).not.toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });

    it('shows an ELO peak at level 0 with its value and goal, without a bar', () => {
        renderCard({
            code: 'ELO_PEAK',
            level: 0,
            currentValue: 1464,
            levels: [{ level: 1, threshold: 1540, unlockedAt: null, unlockedRatio: 0.5 }],
        });

        expect(screen.getByText('1\u202f464 / 1\u202f540', keepSpaces)).toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });

    it('shows a compact row with its heading, level, score and bar, without the date', () => {
        renderCard({}, { isCompact: true });

        expect(screen.getByText('Cible à abattre')).toBeInTheDocument();
        expect(screen.getByText('Victoires')).toBeInTheDocument();
        expect(screen.getByText('Niveau 2 / 3')).toBeInTheDocument();
        expect(screen.getByText('37 / 40 victoires')).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText('18/06/2025')).not.toBeInTheDocument();
    });

    it('shows a compact row not obtained with its score and bar', () => {
        renderCard(
            {
                code: 'MATCHES_PLAYED',
                level: 0,
                currentValue: 3,
                levels: [{ level: 1, threshold: 8, unlockedAt: null, unlockedRatio: 0.5 }],
            },
            { isCompact: true }
        );

        expect(screen.getByText('Non obtenu')).toBeInTheDocument();
        expect(screen.getByText('3 / 8 matchs')).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('shows a compact row at the maximum level with its current value and no bar', () => {
        renderCard(
            {
                code: 'MATCHES_PLAYED',
                level: 2,
                currentValue: 5120,
                levels: [
                    { level: 1, threshold: 8, unlockedAt: '2025-03-04T12:31:00Z', unlockedRatio: 0.5 },
                    { level: 2, threshold: 40, unlockedAt: '2025-06-18T17:02:00Z', unlockedRatio: 0.5 },
                ],
            },
            { isCompact: true }
        );

        expect(screen.getByText('Niveau 2 / 2')).toBeInTheDocument();
        expect(screen.queryByText('Niveau maximal')).not.toBeInTheDocument();
        expect(screen.getByText('5\u202f120 matchs', keepSpaces)).toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });

    it.each<[string, (user: UserEvent, card: HTMLElement) => Promise<void>]>([
        ['a click', (user, card) => user.click(card)],
        [
            'Enter on the focused card',
            async (user, card) => {
                card.focus();
                await user.keyboard('{Enter}');
            },
        ],
        [
            'Space on the focused card',
            async (user, card) => {
                card.focus();
                await user.keyboard(' ');
            },
        ],
    ])('opens the detail on %s', async (_, interact) => {
        const onOpen = vi.fn();
        const { user } = renderCard({}, { onOpen });

        await interact(user, screen.getByRole('button', { name: /Cible à abattre/ }));

        expect(onOpen).toHaveBeenCalledTimes(1);
        expect(onOpen).toHaveBeenCalledWith('WINS');
    });

    it('does not scroll the page when Space opens the detail', () => {
        renderCard();

        // fireEvent returns false when the default action, here the scroll, is cancelled
        expect(fireEvent.keyDown(screen.getByRole('button', { name: /Cible à abattre/ }), { key: ' ' })).toBe(false);
    });
});
