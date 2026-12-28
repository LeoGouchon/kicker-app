import { act, screen } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { keptLiveMatchStore } from '../../hooks/keptLiveMatchStore.ts';
import { ROUTES } from '../../routes/constant.ts';
import { buildLiveMatch } from '../../test/buildLiveMatch.ts';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import type { LiveMatchEvent } from '../../types/Match.type.ts';
import type { TeamSide } from '../../utils/matchEntry.ts';
import { LiveMatchReminder } from './LiveMatchReminder.tsx';

const TEXT = 'Match en direct non enregistré, 6 - 4';

const buildGoals = (team: TeamSide, count: number): LiveMatchEvent[] =>
    Array.from({ length: count }, () => ({ type: 'GOAL', team, playerId: null, elapsedMs: 1_000 }));

const MATCH = buildLiveMatch({ events: [...buildGoals('A', 6), ...buildGoals('B', 4)] });

const CurrentPath = () => <output>{useLocation().pathname}</output>;

const renderReminder = (route: string = ROUTES.HOME, onAbandoned?: () => void) =>
    renderWithProviders(
        <>
            <LiveMatchReminder onAbandoned={onAbandoned} />
            <CurrentPath />
        </>,
        { route }
    );

const mobileMatchMedia = window.matchMedia;

describe('LiveMatchReminder', () => {
    afterEach(() => {
        window.matchMedia = mobileMatchMedia;
    });

    it('shows nothing without a kept match', () => {
        renderReminder();

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('shows the score to a visitor who is not signed in, without any player name or close button', () => {
        keptLiveMatchStore.start(MATCH);
        renderReminder();

        const alert = screen.getByRole('alert');
        expect(alert).toHaveTextContent(TEXT);
        Object.values(MATCH.players).forEach(({ label }) => expect(alert).not.toHaveTextContent(label));
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('announces its scrolling text once on mobile', () => {
        keptLiveMatchStore.start(MATCH);
        renderReminder();

        expect(screen.getAllByText(TEXT)).toHaveLength(2);
        expect(screen.getAllByText(TEXT, { ignore: '[aria-hidden="true"]' })).toHaveLength(1);
    });

    it('shows a still text on large screens', () => {
        window.matchMedia = (query) => ({ ...mobileMatchMedia(query), matches: true });
        keptLiveMatchStore.start(MATCH);
        renderReminder();

        expect(screen.getAllByText(TEXT)).toHaveLength(1);
    });

    it('resumes the live match, even after choosing to save the score alone', async () => {
        keptLiveMatchStore.start({ ...MATCH, isScoreOnly: true });
        const { user } = renderReminder();

        await user.click(screen.getByRole('link', { name: 'Reprendre' }));

        expect(screen.getByRole('status')).toHaveTextContent(ROUTES.LIVE_MATCH);
        expect(keptLiveMatchStore.get()).toMatchObject({ status: 'kept', match: { ...MATCH, isScoreOnly: false } });
    });

    it.each(['live-unknown', 'live-refused-after-unknown'] as const)(
        'goes back to the live match without changing it after %s',
        async (delivery) => {
            const match = { ...MATCH, delivery };
            keptLiveMatchStore.start(match);
            const { user } = renderReminder();

            await user.click(screen.getByRole('link', { name: 'Reprendre' }));

            expect(screen.getByRole('status')).toHaveTextContent(ROUTES.LIVE_MATCH);
            expect(keptLiveMatchStore.get()).toMatchObject({ status: 'kept', match });
        }
    );

    it('leads to match entry when the score was sent without a clear answer', async () => {
        const match = { ...MATCH, delivery: 'score-unknown' as const, isScoreOnly: true };
        keptLiveMatchStore.start(match);
        const { user } = renderReminder();
        expect(screen.queryByText('Reprendre')).not.toBeInTheDocument();

        await user.click(screen.getByRole('link', { name: "Finir l'enregistrement" }));

        expect(screen.getByRole('status')).toHaveTextContent(ROUTES.NEW_MATCH);
        expect(keptLiveMatchStore.get()).toMatchObject({ status: 'kept', match });
    });

    it('abandons the match from match entry once confirmed, when the score was sent without a clear answer', async () => {
        const onAbandoned = vi.fn();
        keptLiveMatchStore.start({ ...MATCH, delivery: 'score-unknown', isScoreOnly: true });
        const { user } = renderReminder(ROUTES.NEW_MATCH, onAbandoned);
        expect(screen.queryByText("Finir l'enregistrement")).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Abandonner la partie' }));
        expect(keptLiveMatchStore.get().status).toBe('kept');
        await user.click(await screen.findByRole('button', { name: 'Abandonner' }));

        expect(keptLiveMatchStore.get().status).toBe('none');
        expect(onAbandoned).toHaveBeenCalledOnce();
        expect(screen.queryByText(TEXT)).not.toBeInTheDocument();
    });

    it('disappears once the match is erased', () => {
        keptLiveMatchStore.start(MATCH);
        renderReminder();
        expect(screen.getByRole('alert')).toBeInTheDocument();

        act(() => keptLiveMatchStore.clear(MATCH.id));

        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
});
