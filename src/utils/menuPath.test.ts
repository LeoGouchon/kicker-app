import { describe, expect, it } from 'vitest';

import { ROUTES } from '../routes/constant.ts';
import { getMenuPath } from './menuPath.ts';

describe('getMenuPath', () => {
    it.each([
        [ROUTES.LIVE_MATCH, ROUTES.NEW_MATCH],
        [ROUTES.NEW_MATCH, ROUTES.NEW_MATCH],
        [ROUTES.HOME, ROUTES.HOME],
        [`${ROUTES.RANKING}/season`, `${ROUTES.RANKING}/season`],
    ])('highlights the entry of %s with %s', (pathname, expected) => {
        expect(getMenuPath(pathname)).toBe(expected);
    });
});
