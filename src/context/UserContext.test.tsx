import { act, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getCurrentUser, handleCallback, logout, oauthClient, refreshSession } from '../auth/client.ts';
import { renderWithProviders } from '../test/renderWithProviders.tsx';
import { UserRole } from '../types/User.type.ts';
import { UserProvider, useUser } from './UserContext.tsx';

const { apiGet } = vi.hoisted(() => ({ apiGet: vi.fn() }));

vi.mock('../auth/client.ts', () => ({
    getCurrentUser: vi.fn(),
    handleCallback: vi.fn(),
    logout: vi.fn(),
    refreshSession: vi.fn(),
    oauthClient: {
        events: {
            addAccessTokenExpired: vi.fn(),
            removeAccessTokenExpired: vi.fn(),
            addUserLoaded: vi.fn(),
            removeUserLoaded: vi.fn(),
        },
    },
}));

vi.mock('../utils/api.ts', () => ({ api: { get: apiGet } }));

type OidcUser = Awaited<ReturnType<typeof handleCallback>>;

const oidcUser = { expired: false } as OidcUser;
const profile = { data: { id: 'user-1', email: 'user@example.com', role: UserRole.User } };

// Every state rendered, in order: a flash of "anonymous" would show up here
const renderedStates: string[] = [];

const AuthStateProbe = () => {
    const { authState } = useUser();
    renderedStates.push(authState);
    return <p>{authState}</p>;
};

const renderProvider = () =>
    renderWithProviders(
        <UserProvider>
            <AuthStateProbe />
        </UserProvider>
    );

describe('UserProvider', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        renderedStates.length = 0;
    });

    afterEach(() => {
        window.history.replaceState(null, '', '/');
    });

    it('becomes anonymous without a session', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(null);
        renderProvider();

        expect(await screen.findByText('anonymous')).toBeInTheDocument();
        expect(handleCallback).not.toHaveBeenCalled();
    });

    it('stays initializing until the login callback settles', async () => {
        window.history.replaceState(null, '', '/?code=abc');
        let resolveCallback: (user: OidcUser) => void = () => undefined;
        vi.mocked(getCurrentUser).mockResolvedValue(null);
        vi.mocked(handleCallback).mockReturnValue(new Promise((resolve) => (resolveCallback = resolve)));
        apiGet.mockResolvedValue(profile);
        renderProvider();

        await waitFor(() => expect(handleCallback).toHaveBeenCalledOnce());
        expect(screen.getByText('initializing')).toBeInTheDocument();

        resolveCallback(oidcUser);

        expect(await screen.findByText('authenticated')).toBeInTheDocument();
        expect(renderedStates).not.toContain('anonymous');
    });

    it('becomes anonymous when the login callback fails', async () => {
        window.history.replaceState(null, '', '/?code=abc');
        vi.mocked(getCurrentUser).mockResolvedValue(null);
        vi.mocked(handleCallback).mockRejectedValue(new Error('invalid code'));
        renderProvider();

        expect(await screen.findByText('anonymous')).toBeInTheDocument();
        expect(apiGet).not.toHaveBeenCalled();
    });

    it('becomes anonymous when the profile fails to load', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockRejectedValue(new Error('unavailable'));
        renderProvider();

        expect(await screen.findByText('anonymous')).toBeInTheDocument();
    });

    it('stays authenticated while the token renews', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockResolvedValueOnce(profile);
        renderProvider();
        await screen.findByText('authenticated');

        let resolveRenewal: (response: typeof profile) => void = () => undefined;
        apiGet.mockReturnValueOnce(new Promise((resolve) => (resolveRenewal = resolve)));
        const [handleUserLoaded] = vi.mocked(oauthClient.events.addUserLoaded).mock.calls[0];
        await act(async () => {
            await handleUserLoaded(oidcUser);
        });

        await waitFor(() => expect(apiGet).toHaveBeenCalledTimes(2));
        expect(screen.getByText('authenticated')).toBeInTheDocument();

        // Settles the shared profile promise, so that it does not leak into another test
        await act(async () => resolveRenewal(profile));
        expect(renderedStates).toEqual(['initializing', ...renderedStates.slice(1).map(() => 'authenticated')]);
    });

    it('stays authenticated when the token expires after a failed renewal', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockResolvedValue(profile);
        renderProvider();
        await screen.findByText('authenticated');

        vi.mocked(getCurrentUser).mockResolvedValue({ expired: true, expires_in: 0 } as OidcUser);
        vi.mocked(refreshSession).mockRejectedValue(new TypeError('Failed to fetch'));
        const [handleExpired] = vi.mocked(oauthClient.events.addAccessTokenExpired).mock.calls[0];
        await act(async () => {
            await handleExpired();
        });

        expect(logout).not.toHaveBeenCalled();
        expect(screen.getByText('authenticated')).toBeInTheDocument();
    });
});
