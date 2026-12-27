import { act, fireEvent, screen } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { keptLiveMatchStore } from '../../../hooks/keptLiveMatchStore.ts';
import { ROUTES } from '../../../routes/constant.ts';
import { buildLiveMatch } from '../../../test/buildLiveMatch.ts';
import type { LiveMatchEvent } from '../../../types/Match.type.ts';
import { startLiveSend } from '../../../utils/live-match/keptLiveMatch.ts';
import type { KeptLiveMatch, LiveMatchDelivery } from '../../../utils/live-match/liveMatch.type.ts';
import { answerGet, renderWithAccount, skipDoubleTapDelay } from '../LiveMatch.testHelpers.tsx';
import { LiveMatch } from '../LiveMatch.tsx';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('../../../utils/api.ts', () => ({ api: { get } }));
vi.mock('../../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));

const SCORE_ONLY = 'Enregistrer uniquement le score final';

const buildGoals = (count: number): LiveMatchEvent[] =>
    Array.from({ length: count }, () => ({ type: 'GOAL', team: 'A', playerId: 'a1', elapsedMs: 1_000 }));

const buildSwaps = (count: number): LiveMatchEvent[] =>
    Array.from({ length: count }, () => ({ type: 'POSITION_SWAP', team: 'A', playerId: null, elapsedMs: 1_000 }));

const CurrentLocation = () => {
    const { pathname, search, state } = useLocation();

    return <output>{JSON.stringify({ pathname, search, state })}</output>;
};

const open = (overrides: Partial<KeptLiveMatch> = {}) => {
    const match = buildLiveMatch({ startedAt: Date.now(), ...overrides });
    keptLiveMatchStore.start(match);
    const page = renderWithAccount(
        <>
            <LiveMatch />
            <CurrentLocation />
        </>
    );
    skipDoubleTapDelay();

    return { match, ...page };
};

const openMenu = async (user: ReturnType<typeof open>['user']) => {
    await user.click(screen.getByRole('button', { name: 'Autres actions' }));
    await screen.findByRole('menuitem', { name: 'Abandonner la partie' });
};

const queryItem = () => screen.queryByRole('menuitem', { name: SCORE_ONLY });

describe('finishing with the score alone', () => {
    beforeEach(() => {
        get.mockImplementation(answerGet);
    });

    it('opens match entry once confirmed from the menu, with nothing in the address', async () => {
        const { user, match } = open({ events: buildGoals(3) });
        await openMenu(user);
        // From the keyboard: the Enter press of the menu must not also answer the dialog
        expect(fireEvent.keyDown(queryItem()!, { key: 'Enter', keyCode: 13, which: 13 })).toBe(false);

        expect(
            await screen.findByText(
                'Le détail des buts sera perdu. Vous pourrez vérifier le score avant de l’enregistrer.'
            )
        ).toBeInTheDocument();
        expect(keptLiveMatchStore.get()).toMatchObject({ match });
        await user.click(screen.getByRole('button', { name: 'Continuer' }));

        expect(keptLiveMatchStore.get()).toMatchObject({ match: { ...match, isScoreOnly: true } });
        expect(screen.getByText(/pathname/)).toHaveTextContent(
            JSON.stringify({ pathname: ROUTES.NEW_MATCH, search: '', state: null })
        );
    });

    it.each<[string, Partial<KeptLiveMatch>]>([
        ['at 50 actions', { events: buildSwaps(50) }],
        ['past 2 hours', { startedAt: Date.now() - 7_300_000, events: buildGoals(1) }],
        ['after a refusal', { events: buildGoals(10), delivery: 'live-refused' }],
    ])('has a visible button %s, and stays in the menu', async (_, overrides) => {
        const { user, match } = open(overrides);
        await openMenu(user);
        expect(queryItem()).toBeInTheDocument();
        await user.keyboard('{Escape}');

        await user.click(screen.getByRole('button', { name: SCORE_ONLY }));
        // Given up: the match goes on
        await user.click(await screen.findByRole('button', { name: 'Annuler' }));

        expect(keptLiveMatchStore.get()).toMatchObject({ match });
        expect(screen.getByText(/pathname/)).not.toHaveTextContent(ROUTES.NEW_MATCH);
    });

    it('has no visible button before a limit', () => {
        open({ events: buildSwaps(49) });

        expect(screen.queryByRole('button', { name: SCORE_ONLY })).not.toBeInTheDocument();
    });

    it.each<LiveMatchDelivery>(['live-unknown', 'live-refused-after-unknown'])(
        'is not offered once a live send got no response: %s',
        async (delivery) => {
            const { user } = open({ events: buildGoals(10), delivery });
            await openMenu(user);

            expect(queryItem()).not.toBeInTheDocument();
            expect(screen.queryByRole('button', { name: SCORE_ONLY })).not.toBeInTheDocument();
        }
    );

    it('stays on the page when another tab has sent the match during the confirmation', async () => {
        const { user, match } = open({ events: buildGoals(10), delivery: 'none' });
        await openMenu(user);
        await user.click(queryItem()!);
        const confirm = await screen.findByRole('button', { name: 'Continuer' });
        act(() => void keptLiveMatchStore.update(match.id, startLiveSend));

        await user.click(confirm);

        expect(keptLiveMatchStore.get()).toMatchObject({ match: { delivery: 'live-unknown', isScoreOnly: false } });
        expect(screen.getByText(/pathname/)).not.toHaveTextContent(ROUTES.NEW_MATCH);
    });
});
