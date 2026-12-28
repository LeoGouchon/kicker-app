export const ROUTES = {
    AUTH_CALLBACK: '/auth/callback',
    AUTH_LOGOUT_CALLBACK: '/auth/logout-callback',
    HISTORY: '/history',
    NEW_MATCH: '/new-match',
    LIVE_MATCH: '/live-match',
    PUBLIC_NEW_MATCH: '/public-new-match',
    KICKER_MATCH_CODES: '/admin/kicker-match-codes',
    CREATE_PLAYER: '/admin/create-player',
    RANKING: '/ranking',
    HOME: '/',
    NOT_FOUND: '*',
    INVITE: '/invite',
    STATS_HELPER: '/stats-helper',
    PLAYER: '/player',
    DUO: '/duo',
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];
