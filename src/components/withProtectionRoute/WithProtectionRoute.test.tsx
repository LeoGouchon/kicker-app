import { act, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthState } from '../../auth/types.ts';
import { UserContext } from '../../context/UserContext.tsx';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { UserRole, type UserType } from '../../types/User.type.ts';
import { WithProtectionRoute } from './WithProtectionRoute.tsx';

// The auth config reads VITE_IDENTITY_* at import time, and CI provides no .env.
vi.mock('../../auth/config.ts', () => ({
    identityConfig: {
        issuer: 'https://identity.test',
        clientId: 'kicker-app',
        redirectUri: 'http://localhost/callback',
        postLogoutRedirectUri: 'http://localhost/',
        resource: 'https://api.test',
        scope: 'openid',
    },
}));

const player: UserType = { id: 'user-1', email: 'player@example.com', role: UserRole.User };

const renderRoute = (authState: AuthState, user?: UserType) =>
    renderWithProviders(
        <UserContext.Provider
            value={{
                user,
                authState,
                setUser: () => undefined,
                clearSession: () => undefined,
                retrySession: () => undefined,
            }}
        >
            <WithProtectionRoute isAdminRestricted>
                <p>Admin content</p>
            </WithProtectionRoute>
        </UserContext.Provider>
    );

describe('WithProtectionRoute', () => {
    it('refuses an admin page to a player with a 403, without the default antd illustration', () => {
        const { container } = renderRoute('authenticated', player);

        expect(screen.getByText('403')).toBeInTheDocument();
        expect(screen.queryByText('Admin content')).not.toBeInTheDocument();
        expect(container.querySelector('.ant-result-image')).not.toBeInTheDocument();
    });

    it('asks an anonymous visitor to sign in', () => {
        renderRoute('anonymous');

        expect(screen.getByText('Connexion requise')).toBeInTheDocument();
        expect(screen.queryByText('Admin content')).not.toBeInTheDocument();
    });

    it('shows the page to an admin', () => {
        renderRoute('authenticated', { ...player, role: UserRole.Admin });

        expect(screen.getByText('Admin content')).toBeInTheDocument();
    });
});

describe('WithProtectionRoute while the session loads', () => {
    const UNREACHABLE_TEXT = 'Serveur injoignable, nouvel essai en cours';
    const retrySession = vi.fn();
    let loadSession: () => void;

    const LoadingRoute = () => {
        const [user, setUser] = useState<UserType>();
        loadSession = () => setUser(player);

        return (
            <UserContext.Provider
                value={{
                    user,
                    authState: user ? 'authenticated' : 'initializing',
                    setUser: () => undefined,
                    clearSession: () => undefined,
                    retrySession,
                }}
            >
                <WithProtectionRoute>
                    <p>Private content</p>
                </WithProtectionRoute>
            </UserContext.Provider>
        );
    };

    beforeEach(() => {
        retrySession.mockReset();
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('keeps the loader for the first 5 seconds', () => {
        renderWithProviders(<LoadingRoute />);
        act(() => vi.advanceTimersByTime(4_999));

        expect(screen.queryByText(UNREACHABLE_TEXT)).not.toBeInTheDocument();
        expect(screen.queryByText('Private content')).not.toBeInTheDocument();
    });

    it('tells that the server is unreachable after 5 seconds', () => {
        renderWithProviders(<LoadingRoute />);
        act(() => vi.advanceTimersByTime(5_000));

        expect(screen.getByText(UNREACHABLE_TEXT)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument();
    });

    it('retries on demand', async () => {
        const { user } = renderWithProviders(<LoadingRoute />);
        act(() => vi.advanceTimersByTime(5_000));
        vi.useRealTimers();

        await user.click(screen.getByRole('button', { name: 'Réessayer' }));

        expect(retrySession).toHaveBeenCalledOnce();
    });

    it('shows the page once the session is loaded', () => {
        renderWithProviders(<LoadingRoute />);
        act(() => vi.advanceTimersByTime(5_000));
        act(() => loadSession());

        expect(screen.getByText('Private content')).toBeInTheDocument();
        expect(screen.queryByText(UNREACHABLE_TEXT)).not.toBeInTheDocument();
    });
});
