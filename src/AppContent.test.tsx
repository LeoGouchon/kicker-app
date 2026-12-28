import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { type ComponentType, useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AppContent } from './AppContent.tsx';
import { UserContext } from './context/UserContext.tsx';
import { keptLiveMatchStore } from './hooks/keptLiveMatchStore.ts';
import { ROUTES } from './routes/constant.ts';
import { buildLiveMatch } from './test/buildLiveMatch.ts';
import { renderWithProviders } from './test/renderWithProviders.tsx';
import { UserRole } from './types/User.type.ts';

const { get, onPageMount } = vi.hoisted(() => ({ get: vi.fn(), onPageMount: vi.fn() }));

vi.mock('./utils/api.ts', () => ({ api: { get } }));
vi.mock('./auth/client.ts', () => ({
    login: vi.fn(),
    logout: vi.fn(),
    handleCallback: vi.fn(),
    handleLogoutCallback: vi.fn(),
}));
// The real page, whose mounts are counted
vi.mock('./pages/live-match/LiveMatch.tsx', async (importOriginal) => {
    const { LiveMatch: Page } = await importOriginal<{ LiveMatch: ComponentType }>();
    const LiveMatch = () => {
        useEffect(() => onPageMount(), []);

        return <Page />;
    };

    return { LiveMatch };
});

const mobileMatchMedia = window.matchMedia;

const renderApp = (route: string) =>
    renderWithProviders(
        <UserContext.Provider
            value={{
                user: { id: 'user-1', email: 'lea@example.com', role: UserRole.User },
                authState: 'authenticated',
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <AppContent />
        </UserContext.Provider>,
        { route }
    );

const queryShell = () => ({
    header: screen.queryByRole('switch') ?? screen.queryByRole('button', { name: /^Compte de/ }),
    breadcrumb: screen.queryByRole('link', { name: 'Accueil' }),
    footer: screen.queryByText(/Supported by HubScore/),
});

const NO_SHELL = { header: null, breadcrumb: null, footer: null };

describe('AppContent', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date('2026-12-23T12:10:00Z'));
        onPageMount.mockClear();
        get.mockResolvedValue({ data: { content: [], totalPages: 1 } });
    });

    afterEach(() => {
        window.matchMedia = mobileMatchMedia;
        vi.useRealTimers();
    });

    describe.each([
        ['mobile', false],
        ['large screens', true],
    ])('on %s', (_, isLargeScreen) => {
        beforeEach(() => {
            if (isLargeScreen) window.matchMedia = (query) => ({ ...mobileMatchMedia(query), matches: true });
        });

        it('hides the shell while a match is played', () => {
            keptLiveMatchStore.start(buildLiveMatch());
            renderApp(ROUTES.LIVE_MATCH);

            expect(screen.getByText('0 - 0')).toBeInTheDocument();
            expect(queryShell()).toStrictEqual(NO_SHELL);
            expect(screen.queryByRole('menu')).not.toBeInTheDocument();
        });

        it('keeps the shell on the choice of players', () => {
            renderApp(ROUTES.LIVE_MATCH);

            expect(screen.getByText("Coup d'envoi")).toBeInTheDocument();
            expect(Object.values(queryShell())).not.toContain(null);
            expect(screen.queryAllByRole('menu')).toHaveLength(isLargeScreen ? 1 : 0);
        });

        it('does not remount the page at kick-off', () => {
            renderApp(ROUTES.LIVE_MATCH);

            act(() => void keptLiveMatchStore.start(buildLiveMatch()));
            expect(queryShell()).toStrictEqual(NO_SHELL);
            act(() => keptLiveMatchStore.clear());

            expect(Object.values(queryShell())).not.toContain(null);
            expect(onPageMount).toHaveBeenCalledOnce();
        });
    });

    it('has a single menu entry for a new match, highlighted on the live match page too', () => {
        window.matchMedia = (query) => ({ ...mobileMatchMedia(query), matches: true });
        renderApp(ROUTES.LIVE_MATCH);

        expect(screen.queryByRole('menuitem', { name: 'Match en direct' })).not.toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: 'Nouveau match' })).toHaveClass('ant-menu-item-selected');
        expect(screen.getByRole('tab', { name: 'En direct', selected: true })).toBeInTheDocument();
    });

    it('carries the chosen players from one tab to the other, until the kick-off', async () => {
        get.mockImplementation(async (url: string) => ({
            data: {
                content:
                    url === '/players'
                        ? [
                              { id: 'lea', firstname: 'Léa', lastname: 'Martin' },
                              { id: 'tom', firstname: 'Tom', lastname: 'Bernard' },
                          ]
                        : [],
                totalPages: 1,
            },
        }));
        const { user } = renderApp(ROUTES.NEW_MATCH);
        await user.click(screen.getByText('1 contre 1'));
        await user.click(screen.getByLabelText('Équipe A, joueur 1 : à choisir'));
        await user.click(await screen.findByText('Léa M'));
        await user.click(await screen.findByText('Tom B'));

        fireEvent.click(screen.getByText('En direct'));
        expect(await screen.findByText("Coup d'envoi")).toBeInTheDocument();
        expect(screen.getByLabelText('1 contre 1')).toBeChecked();
        expect(screen.getByLabelText('Équipe A, joueur 1 : Léa M')).toBeInTheDocument();
        expect(screen.getByLabelText('Équipe B, joueur 1 : Tom B')).toBeInTheDocument();

        fireEvent.click(screen.getByText('Score final'));
        expect(await screen.findByText('Enregistrer')).toBeInTheDocument();
        expect(screen.getByLabelText('Équipe B, joueur 1 : Tom B')).toBeInTheDocument();

        fireEvent.click(screen.getByText('En direct'));
        fireEvent.click(await screen.findByText("Coup d'envoi"));
        expect(await screen.findByLabelText('But de Léa M, équipe A')).toBeInTheDocument();
        // The router empties its state in a transition, just after the match has started
        await act(async () => undefined);
        act(() => keptLiveMatchStore.clear());
        expect(screen.getByLabelText('Équipe A, joueur 1 : à choisir')).toBeInTheDocument();
    });

    it('asks from the new match page whether to go on with the match in progress', async () => {
        window.matchMedia = (query) => ({ ...mobileMatchMedia(query), matches: true });
        keptLiveMatchStore.start(buildLiveMatch());
        const { user } = renderApp(ROUTES.NEW_MATCH);

        await user.click(screen.getByRole('tab', { name: 'En direct' }));
        expect(await screen.findByRole('dialog', { name: 'Reprendre la partie en cours ?' })).toBeInTheDocument();
        expect(Object.values(queryShell())).not.toContain(null);
        await user.click(screen.getByRole('button', { name: 'Reprendre' }));

        await waitFor(() => expect(queryShell()).toStrictEqual(NO_SHELL));
        expect(screen.getByLabelText('But de A1, équipe A, attaquant')).toBeInTheDocument();
    });

    it('keeps the shell on another page and when the score alone got no response', () => {
        keptLiveMatchStore.start(buildLiveMatch({ delivery: 'score-unknown' }));
        const { unmount } = renderApp(ROUTES.LIVE_MATCH);
        expect(Object.values(queryShell())).not.toContain(null);
        unmount();
        keptLiveMatchStore.clear();

        keptLiveMatchStore.start(buildLiveMatch());
        renderApp(ROUTES.STATS_HELPER);
        expect(Object.values(queryShell())).not.toContain(null);
    });
});
