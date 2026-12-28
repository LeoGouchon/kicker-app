import { type User, UserManager, WebStorageStateStore } from 'oidc-client-ts';

import { identityConfig } from './config.ts';
import { isRenewalDue, isRenewalRefusal, RENEWAL_LEAD_SECONDS } from './renewal.ts';

const REQUEST_TIMEOUT_SECONDS = 10;
const RENEWAL_TIMEOUT_MS = 30_000;
const LOGOUT_TIMEOUT_MS = 3_000;
const RENEWAL_LOCK = 'kicker.session-renewal';
const SESSION_REFUSED_KEY = 'kicker.session-refused';

export const oauthClient = new UserManager({
    authority: identityConfig.issuer,
    client_id: identityConfig.clientId,
    redirect_uri: identityConfig.redirectUri,
    post_logout_redirect_uri: identityConfig.postLogoutRedirectUri,
    response_type: 'code',
    scope: identityConfig.scope,
    resource: identityConfig.resource,
    loadUserInfo: false,
    // The library gives up after a network failure and ignores our lock: UserContext starts the renewals instead
    automaticSilentRenew: false,
    accessTokenExpiringNotificationTimeInSeconds: RENEWAL_LEAD_SECONDS,
    requestTimeoutInSeconds: REQUEST_TIMEOUT_SECONDS,
    silentRequestTimeoutInSeconds: REQUEST_TIMEOUT_SECONDS,
    // Keep the authenticated OIDC user available across tabs and browser
    // restarts. The authorize/signout state is managed separately by the
    // library and is not part of the persisted user profile.
    userStore: new WebStorageStateStore({ store: globalThis.localStorage }),
});

// React StrictMode may mount the callback page twice in development. The
// authorization code is single-use, so both mounts must share one exchange.
let callbackPromise: Promise<User> | undefined;
let logoutCallbackPromise: Promise<void> | undefined;

const safeReturnTo = (value: string): string => {
    try {
        const url = new URL(value, globalThis.location.origin);
        return url.origin === globalThis.location.origin ? `${url.pathname}${url.search}${url.hash}` : '/';
    } catch {
        return '/';
    }
};

const randomNonce = (): string => {
    const bytes = new Uint8Array(32);
    globalThis.crypto.getRandomValues(bytes);
    return btoa(String.fromCodePoint(...bytes))
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replace(/=+$/, '');
};

export const login = async (returnTo = `${globalThis.location.pathname}${globalThis.location.search}`) =>
    oauthClient.signinRedirect({
        state: { returnTo: safeReturnTo(returnTo) },
        nonce: randomNonce(),
        prompt: 'login',
    });

export const handleCallback = (): Promise<User> => {
    callbackPromise ??= oauthClient
        .signinCallback()
        .then((user) => {
            if (!user) {
                throw new Error('Callback OAuth sans utilisateur');
            }

            return user;
        })
        .catch((error) => {
            // Allow a fresh login attempt after a failed callback.
            callbackPromise = undefined;
            throw error;
        });

    return callbackPromise;
};

export const getCurrentUser = () => oauthClient.getUser();

export class SessionRefusedError extends Error {
    constructor() {
        super('The session is no longer valid');
        this.name = 'SessionRefusedError';
    }
}

const refusalListeners = new Set<() => void>();

export const endRefusedSession = async (): Promise<void> => {
    // Written first: the other tabs must learn about the refusal before they see the session disappear
    globalThis.localStorage.setItem(SESSION_REFUSED_KEY, String(Date.now()));
    await oauthClient.removeUser();
    refusalListeners.forEach((listener) => listener());
};

export const onSessionRefused = (listener: () => void): (() => void) => {
    const handleStorage = (event: StorageEvent) => {
        if (event.key === SESSION_REFUSED_KEY && event.newValue !== null) listener();
    };

    refusalListeners.add(listener);
    globalThis.addEventListener('storage', handleStorage);

    return () => {
        refusalListeners.delete(listener);
        globalThis.removeEventListener('storage', handleStorage);
    };
};

// The library stops its own timeout at the headers: a body that never ends would hold the lock of every tab
const withRenewalTimeout = async <T>(renewal: Promise<T>): Promise<T> => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('The renewal timed out')), RENEWAL_TIMEOUT_MS);
    });

    return Promise.race([renewal, timeout]).finally(() => clearTimeout(timeoutId));
};

const renewSession = async (refreshTokenBefore: string | undefined): Promise<User> => {
    const current = await getCurrentUser();
    // Closed by another tab, which has already dealt with it
    if (!current) throw new SessionRefusedError();
    if (current.refresh_token !== refreshTokenBefore && !isRenewalDue(current)) return current;

    if (!current.refresh_token) {
        await endRefusedSession();
        throw new SessionRefusedError();
    }

    try {
        // Without the argument, the library overrides its own timeout setting with `undefined`
        const renewed = await withRenewalTimeout(
            oauthClient.signinSilent({ silentRequestTimeoutInSeconds: REQUEST_TIMEOUT_SECONDS })
        );
        if (!renewed) throw new Error('The renewal returned no session');
        return renewed;
    } catch (error) {
        if (!isRenewalRefusal(error)) throw error;

        const stored = await getCurrentUser();
        if (stored && stored.refresh_token !== current.refresh_token) return stored;
        if (stored) await endRefusedSession();
        throw new SessionRefusedError();
    }
};

let renewalPromise: Promise<User> | undefined;

// The refresh token is single-use: one renewal at a time, in this tab (promise) and across tabs (lock)
export const refreshSession = (): Promise<User> => {
    renewalPromise ??= (async () => {
        const before = await getCurrentUser();
        const renew = () => renewSession(before?.refresh_token);
        return navigator.locks ? navigator.locks.request(RENEWAL_LOCK, renew) : renew();
    })().finally(() => {
        renewalPromise = undefined;
    });

    return renewalPromise;
};

export const revokeRefreshToken = async (refreshToken: string): Promise<void> => {
    const endpoint = `${identityConfig.issuer}/oauth2/revoke`;
    const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ token: refreshToken }),
        signal: AbortSignal.timeout(LOGOUT_TIMEOUT_MS),
    });
    if (!response.ok) {
        throw new Error(`Révocation OAuth refusée (HTTP ${response.status})`);
    }
};

// Without it, the next sign-in would open the same account without a password: the server ignores `prompt: 'login'`.
// The answer cannot be read from another origin, and its cookie is only sent when both sites share a domain.
const closeIdentitySession = async (): Promise<void> => {
    await fetch(`${identityConfig.issuer}/connect/logout`, {
        mode: 'no-cors',
        credentials: 'include',
        signal: AbortSignal.timeout(LOGOUT_TIMEOUT_MS),
    });
};

/** Signs out without leaving the page, even when the identity server does not answer. */
export const logout = async (): Promise<void> => {
    const user = await getCurrentUser();
    await oauthClient.removeUser();

    await Promise.allSettled([
        user?.refresh_token ? revokeRefreshToken(user.refresh_token) : undefined,
        closeIdentitySession(),
    ]);
    // A renewal already on its way may have stored a new user meanwhile
    await oauthClient.removeUser();
};

export const handleLogoutCallback = (): Promise<void> => {
    logoutCallbackPromise ??= oauthClient
        .signoutRedirectCallback()
        .then(async (response) => {
            if (!response.state) {
                throw new Error('Callback de logout sans state');
            }

            await oauthClient.removeUser();
        })
        .catch((error) => {
            logoutCallbackPromise = undefined;
            throw error;
        });

    return logoutCallbackPromise;
};

export const getAccessToken = async (): Promise<string | undefined> => {
    const user = await getCurrentUser();
    return user?.expired ? undefined : user?.access_token;
};
