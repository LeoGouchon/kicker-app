import { ROUTES } from '../routes/constant.ts';

/** Path of the menu entry to highlight: a live match has none of its own, it starts from the new match page. */
export const getMenuPath = (pathname: string): string =>
    pathname.startsWith(ROUTES.LIVE_MATCH) ? ROUTES.NEW_MATCH : pathname;
