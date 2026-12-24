import { App } from 'antd';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import {
    endRefusedSession,
    getCurrentUser,
    handleCallback,
    oauthClient,
    onSessionRefused,
    refreshSession,
    SessionRefusedError,
} from '../auth/client.ts';
import { isRenewalDue } from '../auth/renewal.ts';
import { createRetryTimer } from '../auth/retryTimer.ts';
import type { AuthState } from '../auth/types.ts';
import { useFetchMe } from '../hooks/api/useMe.ts';
import type { UserType } from '../types/User.type.ts';
import { isUnauthorizedError } from '../utils/apiError.ts';

type UserContextType = {
    user?: UserType;
    authState: AuthState;
    setUser: (user: UserType | undefined) => void;
    clearSession: () => void;
    retrySession: () => void;
};

// eslint-disable-next-line react-refresh/only-export-components
export const UserContext = createContext<UserContextType>({
    authState: 'initializing',
    setUser: () => undefined,
    clearSession: () => undefined,
    retrySession: () => undefined,
});

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = (): UserContextType => useContext(UserContext);

const SESSION_REFUSED_NOTIFICATION = 'session-refused';

const getSessionUser = async () => {
    const oidcUser = await getCurrentUser();
    // Back from the identity server, the visitor is not anonymous until the code exchange settles
    if (!oidcUser && new URLSearchParams(globalThis.location.search).has('code')) {
        return handleCallback().catch(() => null);
    }

    return oidcUser;
};

const loadProfile = async (fetchMe: () => Promise<UserType>): Promise<UserType> => {
    try {
        return await fetchMe();
    } catch (error) {
        if (!isUnauthorizedError(error)) throw error;
    }

    await refreshSession();
    try {
        return await fetchMe();
    } catch (error) {
        if (!isUnauthorizedError(error)) throw error;
        await endRefusedSession();
        throw new SessionRefusedError();
    }
};

type UserProviderProps = {
    children: ReactNode;
};

export const UserProvider = ({ children }: UserProviderProps) => {
    const { notification } = App.useApp();
    const fetchMe = useFetchMe();
    const [user, setUser] = useState<UserType | undefined>();
    const [authState, setAuthState] = useState<AuthState>('initializing');
    const syncPromise = useRef<Promise<void> | undefined>(undefined);
    // Only a user seen as signed in is told about a refusal, and only once
    const canNotifyRefusal = useRef(false);
    const syncSessionRef = useRef<() => Promise<void>>(() => Promise.resolve());
    const [retryTimer] = useState(() => createRetryTimer(() => void syncSessionRef.current()));

    const becomeAnonymous = useCallback(() => {
        retryTimer.reset();
        setUser(undefined);
        setAuthState('anonymous');
    }, [retryTimer]);

    const clearSession = useCallback(() => {
        canNotifyRefusal.current = false;
        becomeAnonymous();
    }, [becomeAnonymous]);

    const syncSession = useCallback((): Promise<void> => {
        syncPromise.current ??= (async () => {
            try {
                const oidcUser = await getSessionUser();
                if (!oidcUser) {
                    becomeAnonymous();
                    return;
                }

                if (isRenewalDue(oidcUser)) await refreshSession();

                const profile = await loadProfile(fetchMe);
                // The session may have ended meanwhile: refused, or closed by another tab
                if (!(await getCurrentUser())) {
                    becomeAnonymous();
                    return;
                }

                setUser(profile);
                setAuthState('authenticated');
                canNotifyRefusal.current = true;
                notification.destroy(SESSION_REFUSED_NOTIFICATION);
                retryTimer.reset();
            } catch (error) {
                if (error instanceof SessionRefusedError) {
                    becomeAnonymous();
                } else {
                    // An outage says nothing about the session: keep it as it is and try again later
                    retryTimer.schedule();
                }
            } finally {
                syncPromise.current = undefined;
            }
        })();

        return syncPromise.current;
    }, [becomeAnonymous, fetchMe, notification, retryTimer]);

    const retrySession = useCallback(() => void syncSession(), [syncSession]);

    useEffect(() => {
        syncSessionRef.current = syncSession;
    }, [syncSession]);

    useEffect(
        () =>
            onSessionRefused(() => {
                becomeAnonymous();
                if (!canNotifyRefusal.current) return;

                canNotifyRefusal.current = false;
                notification.warning({
                    key: SESSION_REFUSED_NOTIFICATION,
                    title: 'Votre session a expiré. Reconnectez-vous pour continuer.',
                    duration: 0,
                });
            }),
        [becomeAnonymous, notification]
    );

    useEffect(() => {
        // Each API request re-arms the library timers, at 1 s once the token is due: the retry timer keeps its spacing
        const handleExpiry = () => {
            if (!retryTimer.isPending()) void syncSession();
        };
        const handleOnline = () => {
            const isRetryPending = retryTimer.isPending();
            // An attempt already running may still fail: the next one must not wait for the long delays of the outage
            retryTimer.reset();
            if (isRetryPending) void syncSession();
        };
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') handleOnline();
        };
        // signinCallback emits userLoaded after the code/token exchange. This
        // also handles the first login without requiring a page refresh.
        const handleUserLoaded = () => void syncSession();
        const handleStorage = (event: StorageEvent) => {
            const isOidcUserChange = event.key === null || event.key.startsWith('oidc.user:');
            if (event.storageArea === globalThis.localStorage && isOidcUserChange) {
                void syncSession();
            }
        };

        oauthClient.events.addAccessTokenExpiring(handleExpiry);
        oauthClient.events.addAccessTokenExpired(handleExpiry);
        oauthClient.events.addUserLoaded(handleUserLoaded);
        globalThis.addEventListener('storage', handleStorage);
        globalThis.addEventListener('online', handleOnline);
        document.addEventListener('visibilitychange', handleVisibilityChange);
        void syncSession();

        return () => {
            retryTimer.cancel();
            oauthClient.events.removeAccessTokenExpiring(handleExpiry);
            oauthClient.events.removeAccessTokenExpired(handleExpiry);
            oauthClient.events.removeUserLoaded(handleUserLoaded);
            globalThis.removeEventListener('storage', handleStorage);
            globalThis.removeEventListener('online', handleOnline);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [retryTimer, syncSession]);

    const value = useMemo(
        () => ({ user, authState, setUser, clearSession, retrySession }),
        [user, authState, clearSession, retrySession]
    );
    return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
