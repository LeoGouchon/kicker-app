import { act, screen, waitFor } from '@testing-library/react';
import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    endRefusedSession,
    getCurrentUser,
    handleCallback,
    logout,
    oauthClient,
    onSessionRefused,
    refreshSession,
    SessionRefusedError,
} from '../auth/client.ts';
import { renderWithProviders } from '../test/renderWithProviders.tsx';
import { UserRole } from '../types/User.type.ts';
import { UserProvider, useUser } from './UserContext.tsx';

const { apiGet } = vi.hoisted(() => ({ apiGet: vi.fn() }));

vi.mock('../auth/client.ts', () => ({
    endRefusedSession: vi.fn(),
    getCurrentUser: vi.fn(),
    handleCallback: vi.fn(),
    logout: vi.fn(),
    onSessionRefused: vi.fn(),
    refreshSession: vi.fn(),
    SessionRefusedError: class extends Error {},
    oauthClient: {
        events: {
            addAccessTokenExpiring: vi.fn(),
            removeAccessTokenExpiring: vi.fn(),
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
    const { authState, clearSession, retrySession } = useUser();
    renderedStates.push(authState);
    return (
        <>
            <p>{authState}</p>
            <button onClick={retrySession}>retry</button>
            <button onClick={clearSession}>clear</button>
        </>
    );
};

const renderProvider = () =>
    renderWithProviders(
        <UserProvider>
            <AuthStateProbe />
        </UserProvider>
    );

const REFUSAL_TEXT = 'Votre session a expiré. Reconnectez-vous pour continuer.';

const buildUnauthorizedError = () => {
    const config: InternalAxiosRequestConfig = { headers: new AxiosHeaders() };
    return new AxiosError('Unauthorized', AxiosError.ERR_BAD_REQUEST, config, undefined, {
        status: 401,
        statusText: '',
        headers: {},
        config,
        data: null,
    });
};

// Lets the pending promises settle while the clock is frozen
const advance = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

// antd shows a notification a little after the state change: without this wait, its absence proves nothing
const waitForNotifications = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)));

const emitRefusal = () =>
    act(async () => {
        const [listener] = vi.mocked(onSessionRefused).mock.calls[0];
        listener();
    });

const emitExpiry = (event: 'addAccessTokenExpiring' | 'addAccessTokenExpired') =>
    act(async () => {
        const [handler] = vi.mocked(oauthClient.events[event]).mock.calls[0];
        await handler();
    });

const clickButton = (name: string) => act(async () => screen.getByRole('button', { name }).click());

describe('UserProvider', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        renderedStates.length = 0;
    });

    afterEach(() => {
        vi.useRealTimers();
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

        // The real callback stores the session before it resolves
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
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

    it('stays initializing and retries when the profile is unavailable', async () => {
        vi.useFakeTimers();
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockRejectedValueOnce(new Error('unavailable')).mockResolvedValueOnce(profile);
        renderProvider();

        await advance(4_999);
        expect(screen.getByText('initializing')).toBeInTheDocument();
        expect(apiGet).toHaveBeenCalledOnce();

        await advance(1);
        await advance();
        expect(screen.getByText('authenticated')).toBeInTheDocument();
        expect(renderedStates).not.toContain('anonymous');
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

    it('renews the session before the token expires', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockResolvedValue(profile);
        renderProvider();
        await screen.findByText('authenticated');
        expect(refreshSession).not.toHaveBeenCalled();

        vi.mocked(getCurrentUser).mockResolvedValue({ expired: false, expires_in: 60 } as OidcUser);
        await emitExpiry('addAccessTokenExpiring');

        expect(refreshSession).toHaveBeenCalledOnce();
    });

    it.each<[string, () => Promise<unknown>]>([
        ['the network is back', () => act(async () => globalThis.dispatchEvent(new Event('online')))],
        ['the tab is back', () => act(async () => document.dispatchEvent(new Event('visibilitychange')))],
        ['the user asks for it', () => clickButton('retry')],
    ])('retries as soon as %s', async (_, trigger) => {
        vi.useFakeTimers();
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockRejectedValueOnce(new Error('unavailable')).mockResolvedValue(profile);
        renderProvider();
        await advance(1_000);
        expect(screen.getByText('initializing')).toBeInTheDocument();

        await trigger();
        await advance(1);
        expect(screen.getByText('authenticated')).toBeInTheDocument();

        // The scheduled attempt is dropped
        await advance(60_000);
        expect(apiGet).toHaveBeenCalledTimes(2);
    });

    it('shortens the wait when the network is back during a failing attempt', async () => {
        vi.useFakeTimers();
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockRejectedValue(new Error('unavailable'));
        renderProvider();
        await advance(1_000);
        await advance(5_000);
        expect(apiGet).toHaveBeenCalledTimes(2);

        let failAttempt: (error: Error) => void = () => undefined;
        apiGet.mockReturnValueOnce(new Promise((_, reject) => (failAttempt = reject)));
        await advance(10_000);
        expect(apiGet).toHaveBeenCalledTimes(3);

        await act(async () => globalThis.dispatchEvent(new Event('online')));
        await act(async () => failAttempt(new Error('unavailable')));
        apiGet.mockResolvedValue(profile);
        await advance(5_000);
        await advance();

        expect(screen.getByText('authenticated')).toBeInTheDocument();
    });

    it('stays anonymous when the session ends while the profile loads', async () => {
        let resolveProfile: (response: typeof profile) => void = () => undefined;
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockReturnValue(new Promise((resolve) => (resolveProfile = resolve)));
        renderProvider();
        await waitFor(() => expect(apiGet).toHaveBeenCalledOnce());

        vi.mocked(getCurrentUser).mockResolvedValue(null);
        await emitRefusal();
        await act(async () => resolveProfile(profile));
        await waitForNotifications();

        expect(screen.getByText('anonymous')).toBeInTheDocument();
        expect(renderedStates).not.toContain('authenticated');
    });

    it('does nothing when the network or the tab is back without an outage', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockResolvedValue(profile);
        renderProvider();
        await screen.findByText('authenticated');
        vi.mocked(getCurrentUser).mockClear();

        await act(async () => {
            globalThis.dispatchEvent(new Event('online'));
            document.dispatchEvent(new Event('visibilitychange'));
        });

        expect(getCurrentUser).not.toHaveBeenCalled();
    });

    it('ignores expiry events while a retry is scheduled', async () => {
        vi.useFakeTimers();
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockRejectedValue(new Error('unavailable'));
        renderProvider();
        await advance(1_000);

        await emitExpiry('addAccessTokenExpiring');
        await emitExpiry('addAccessTokenExpired');
        await advance(1_000);

        expect(apiGet).toHaveBeenCalledOnce();
    });

    it('treats a 401 from /me with a renewed token as a refusal', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        vi.mocked(refreshSession).mockResolvedValue(oidcUser);
        apiGet.mockRejectedValue(buildUnauthorizedError());
        renderProvider();

        expect(await screen.findByText('anonymous')).toBeInTheDocument();
        expect(refreshSession).toHaveBeenCalledOnce();
        expect(apiGet).toHaveBeenCalledTimes(2);
        expect(endRefusedSession).toHaveBeenCalledOnce();
    });

    it('keeps the session when /me answers 401 and the renewal fails', async () => {
        vi.useFakeTimers();
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        vi.mocked(refreshSession).mockRejectedValue(new TypeError('Failed to fetch'));
        apiGet.mockRejectedValue(buildUnauthorizedError());
        renderProvider();
        await advance(1_000);

        expect(refreshSession).toHaveBeenCalledOnce();
        expect(endRefusedSession).not.toHaveBeenCalled();
        expect(screen.getByText('initializing')).toBeInTheDocument();
    });

    it('notifies once when the session is refused during use', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockResolvedValue(profile);
        renderProvider();
        await screen.findByText('authenticated');

        await emitRefusal();
        await emitRefusal();

        expect(await screen.findAllByText(REFUSAL_TEXT)).toHaveLength(1);
        expect(screen.getByText('anonymous')).toBeInTheDocument();
        expect(logout).not.toHaveBeenCalled();
    });

    it('closes the notification once the user is signed in again', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockResolvedValue(profile);
        renderProvider();
        await screen.findByText('authenticated');
        await emitRefusal();
        await screen.findByText(REFUSAL_TEXT);

        act(() => {
            globalThis.dispatchEvent(
                new StorageEvent('storage', { key: 'oidc.user:test', storageArea: globalThis.localStorage })
            );
        });

        expect(await screen.findByText('authenticated')).toBeInTheDocument();
        // jsdom never ends the closing animation, so the notification stays in the document: check that it is closing
        await waitFor(() =>
            expect(document.querySelector('.ant-notification-notice')).toHaveClass('ant-notification-fade-leave')
        );
    });

    it('stays silent when the session is refused at opening', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue({ expired: true, expires_in: 0 } as OidcUser);
        vi.mocked(refreshSession).mockImplementation(async () => {
            vi.mocked(onSessionRefused).mock.calls[0][0]();
            throw new SessionRefusedError();
        });
        renderProvider();

        expect(await screen.findByText('anonymous')).toBeInTheDocument();
        await waitForNotifications();
        expect(screen.queryByText(REFUSAL_TEXT)).not.toBeInTheDocument();
    });

    it('stays silent after a logout in another tab', async () => {
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockResolvedValue(profile);
        renderProvider();
        await screen.findByText('authenticated');

        vi.mocked(getCurrentUser).mockResolvedValue(null);
        act(() => {
            globalThis.dispatchEvent(
                new StorageEvent('storage', { key: 'oidc.user:test', storageArea: globalThis.localStorage })
            );
        });

        expect(await screen.findByText('anonymous')).toBeInTheDocument();
        await waitForNotifications();
        expect(screen.queryByText(REFUSAL_TEXT)).not.toBeInTheDocument();
    });

    it('cancels the scheduled retry on clearSession', async () => {
        vi.useFakeTimers();
        vi.mocked(getCurrentUser).mockResolvedValue(oidcUser);
        apiGet.mockRejectedValue(new Error('unavailable'));
        renderProvider();
        await advance(1_000);

        await clickButton('clear');
        await advance(60_000);

        expect(screen.getByText('anonymous')).toBeInTheDocument();
        expect(apiGet).toHaveBeenCalledOnce();
    });
});
