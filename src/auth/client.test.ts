import { User } from 'oidc-client-ts';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { logout, oauthClient, onSessionRefused, refreshSession, SessionRefusedError } from './client.ts';

vi.mock('./config.ts', () => ({
    identityConfig: {
        issuer: 'https://identity.test',
        clientId: 'kicker-app',
        redirectUri: 'http://localhost/',
        postLogoutRedirectUri: 'http://localhost/',
        resource: 'https://api.test',
        scope: 'openid',
    },
}));

const STORAGE_KEY = 'oidc.user:https://identity.test:kicker-app';
const TOKEN_ENDPOINT = 'https://identity.test/oauth2/token';

const metadata = {
    issuer: 'https://identity.test',
    authorization_endpoint: 'https://identity.test/oauth2/authorize',
    token_endpoint: TOKEN_ENDPOINT,
    jwks_uri: 'https://identity.test/oauth2/jwks',
};

const buildUser = (name: string, expiresIn: number): User =>
    new User({
        access_token: `${name}-access`,
        refresh_token: `${name}-refresh`,
        token_type: 'Bearer',
        scope: 'openid',
        profile: { sub: 'user-1', iss: metadata.issuer, aud: 'kicker-app', exp: 0, iat: 0 },
        expires_at: Math.floor(Date.now() / 1000) + expiresIn,
    });

const storeUser = (user: User) => localStorage.setItem(STORAGE_KEY, user.toStorageString());
const getStoredUser = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? User.fromStorageString(stored) : null;
};

const jsonResponse = (status: number, body: unknown): Response =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const renewedTokens = {
    access_token: 'new-access',
    refresh_token: 'new-refresh',
    token_type: 'Bearer',
    expires_in: 600,
    scope: 'openid',
};

const answerToken = vi.fn<(init?: RequestInit) => Promise<Response>>();

const hangUntilAborted = (init?: RequestInit): Promise<Response> =>
    new Promise((_, reject) => {
        init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    });

const stubLocks = (request: (name: string, callback: () => Promise<User>) => Promise<User>) =>
    Object.defineProperty(navigator, 'locks', { configurable: true, value: { request } });

describe('refreshSession', () => {
    const listener = vi.fn();
    let unsubscribe: () => void;

    beforeEach(() => {
        answerToken.mockReset();
        listener.mockReset();
        vi.stubGlobal('fetch', (url: string, init?: RequestInit) =>
            url === TOKEN_ENDPOINT ? answerToken(init) : Promise.resolve(jsonResponse(200, metadata))
        );
        storeUser(buildUser('old', 30));
        unsubscribe = onSessionRefused(listener);
    });

    afterEach(async () => {
        unsubscribe();
        // Also stops the expiry timers of the library
        await oauthClient.removeUser();
        Reflect.deleteProperty(navigator, 'locks');
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('renews the session', async () => {
        answerToken.mockResolvedValue(jsonResponse(200, renewedTokens));

        await expect(refreshSession()).resolves.toMatchObject({ access_token: 'new-access' });

        expect(getStoredUser()).toMatchObject({ access_token: 'new-access', refresh_token: 'new-refresh' });
        expect(listener).not.toHaveBeenCalled();
    });

    it.each<[string, (init?: RequestInit) => Promise<Response>]>([
        ['a network failure', () => Promise.reject(new TypeError('Failed to fetch'))],
        ['a timeout', hangUntilAborted],
        ['a 500', () => Promise.resolve(jsonResponse(500, { error: 'Internal Server Error' }))],
        [
            'a 502 page',
            () =>
                Promise.resolve(
                    new Response('<html></html>', { status: 502, headers: { 'Content-Type': 'text/html' } })
                ),
        ],
        [
            'an unreadable answer',
            () =>
                Promise.resolve(
                    new Response('{oops', { status: 200, headers: { 'Content-Type': 'application/json' } })
                ),
        ],
    ])('keeps the session on %s', async (_, answer) => {
        vi.useFakeTimers();
        answerToken.mockImplementation(answer);

        const failure = refreshSession().catch((error: unknown) => error);
        await vi.advanceTimersByTimeAsync(10_000);
        const error = await failure;

        expect(error).toBeInstanceOf(Error);
        expect(error).not.toBeInstanceOf(SessionRefusedError);
        expect(getStoredUser()).toMatchObject({ refresh_token: 'old-refresh' });
        expect(listener).not.toHaveBeenCalled();
    });

    it('keeps the session when the body of the answer never ends', async () => {
        vi.useFakeTimers();
        const endlessResponse = jsonResponse(200, renewedTokens);
        vi.spyOn(endlessResponse, 'text').mockReturnValue(new Promise(() => undefined));
        answerToken.mockResolvedValue(endlessResponse);
        const onSettled = vi.fn();

        const failure = refreshSession().catch((error: unknown) => error);
        void failure.then(onSettled);
        await vi.advanceTimersByTimeAsync(30_000);

        expect(onSettled).toHaveBeenCalledOnce();
        expect(await failure).not.toBeInstanceOf(SessionRefusedError);
        expect(getStoredUser()).toMatchObject({ refresh_token: 'old-refresh' });
        expect(listener).not.toHaveBeenCalled();

        // The next attempt starts afresh
        answerToken.mockResolvedValue(jsonResponse(200, renewedTokens));
        await expect(refreshSession()).resolves.toMatchObject({ access_token: 'new-access' });
    });

    it('ends the session without calling the server when there is no refresh token', async () => {
        const user = buildUser('old', 30);
        user.refresh_token = undefined;
        storeUser(user);

        await expect(refreshSession()).rejects.toBeInstanceOf(SessionRefusedError);

        expect(answerToken).not.toHaveBeenCalled();
        expect(getStoredUser()).toBeNull();
        expect(listener).toHaveBeenCalledOnce();
    });

    it('leaves the renewals to the app, which takes the lock', () => {
        expect(oauthClient.settings.automaticSilentRenew).toBe(false);
    });

    it('ends the session on a 400', async () => {
        const { href } = globalThis.location;
        answerToken.mockResolvedValue(jsonResponse(400, { error: 'Bad Request' }));

        await expect(refreshSession()).rejects.toBeInstanceOf(SessionRefusedError);

        expect(getStoredUser()).toBeNull();
        expect(listener).toHaveBeenCalledOnce();
        // The signal for the other tabs
        expect(localStorage.getItem('kicker.session-refused')).not.toBeNull();
        expect(globalThis.location.href).toBe(href);
    });

    it('takes over the session renewed by another tab', async () => {
        answerToken.mockImplementation(async () => {
            storeUser(buildUser('other-tab', 600));
            return jsonResponse(400, { error: 'Bad Request' });
        });

        await expect(refreshSession()).resolves.toMatchObject({ access_token: 'other-tab-access' });

        expect(listener).not.toHaveBeenCalled();
    });

    it('stays silent when another tab closed the session during the renewal', async () => {
        answerToken.mockImplementation(async () => {
            localStorage.removeItem(STORAGE_KEY);
            return jsonResponse(400, { error: 'Bad Request' });
        });

        await expect(refreshSession()).rejects.toBeInstanceOf(SessionRefusedError);

        expect(listener).not.toHaveBeenCalled();
    });

    it('does not call the server when another tab renewed while waiting for the lock', async () => {
        stubLocks((_, callback) => {
            storeUser(buildUser('other-tab', 600));
            return callback();
        });

        await expect(refreshSession()).resolves.toMatchObject({ access_token: 'other-tab-access' });

        expect(answerToken).not.toHaveBeenCalled();
    });

    it('shares one renewal between simultaneous calls', async () => {
        answerToken.mockResolvedValue(jsonResponse(400, { error: 'Bad Request' }));

        const results = await Promise.allSettled([refreshSession(), refreshSession()]);

        expect(results.map(({ status }) => status)).toEqual(['rejected', 'rejected']);
        expect(answerToken).toHaveBeenCalledOnce();
        expect(listener).toHaveBeenCalledOnce();
    });

    it('reports a refusal coming from another tab', () => {
        globalThis.dispatchEvent(new StorageEvent('storage', { key: 'kicker.session-refused', newValue: '1' }));

        expect(listener).toHaveBeenCalledOnce();
    });
});

describe('logout', () => {
    const request = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();

    beforeEach(() => {
        request.mockReset();
        vi.stubGlobal('fetch', request);
        storeUser(buildUser('old', 600));
    });

    afterEach(() => vi.unstubAllGlobals());

    it('revokes the token and closes the session of the identity server, without leaving the page', async () => {
        request.mockResolvedValue(new Response());
        const redirect = vi.spyOn(oauthClient, 'signoutRedirect');

        await logout();

        expect(getStoredUser()).toBeNull();
        expect(request.mock.calls.map(([url]) => url)).toEqual([
            'https://identity.test/oauth2/revoke',
            'https://identity.test/connect/logout',
        ]);
        expect(request.mock.calls[1][1]).toMatchObject({ mode: 'no-cors', credentials: 'include' });
        expect(redirect).not.toHaveBeenCalled();
    });

    it('stays signed out when a renewal ends during the logout', async () => {
        let answerRenewal: (response: Response) => void = () => undefined;
        const renewalAnswer = new Promise<Response>((resolve) => (answerRenewal = resolve));
        request.mockImplementation(async (url) => {
            if (url === TOKEN_ENDPOINT) return renewalAnswer;
            if (url.endsWith('/oauth2/revoke')) {
                answerRenewal(jsonResponse(200, renewedTokens));
                await renewal;
            }
            return jsonResponse(200, metadata);
        });
        const renewal = refreshSession();
        await vi.waitFor(() => expect(request.mock.calls.map(([url]) => url)).toContain(TOKEN_ENDPOINT));

        await logout();

        await expect(renewal).resolves.toMatchObject({ access_token: 'new-access' });
        expect(getStoredUser()).toBeNull();
    });

    it('signs out even when the identity server cannot be reached', async () => {
        request.mockRejectedValue(new TypeError('Failed to fetch'));

        await expect(logout()).resolves.toBeUndefined();

        expect(getStoredUser()).toBeNull();
    });
});
