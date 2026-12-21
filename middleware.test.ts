import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { middleware } from './middleware.ts';

const SECRET = 'a secret;&é';
const COOKIE = `kicker_preview=${encodeURIComponent(SECRET)}`;

// A plain object: browsers (and jsdom) may forbid setting the cookie header on a Request
const buildRequest = (path = '/', cookie: string | null = null) =>
    ({
        url: `https://kicker.test${path}`,
        headers: { get: (name: string) => (name === 'cookie' ? cookie : null) },
    }) as unknown as Request;

describe('middleware', () => {
    beforeEach(() => {
        vi.stubEnv('MAINTENANCE_MODE', 'true');
        vi.stubEnv('MAINTENANCE_BYPASS_SECRET', SECRET);
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it.each(['false', '', undefined])('lets the request through when MAINTENANCE_MODE is %s', (mode) => {
        vi.stubEnv('MAINTENANCE_MODE', mode);

        expect(middleware(buildRequest())).toBeUndefined();
    });

    it.each(['/', '/player/1', '/assets/index.js', '/?preview=wrong', '/?preview='])(
        'returns the maintenance page for %s',
        async (path) => {
            const response = middleware(buildRequest(path));

            expect(response?.status).toBe(503);
            expect(response?.headers.get('Cache-Control')).toBe('no-store');
            expect(await response?.text()).toContain('Site en maintenance');
        }
    );

    it('sets the cookie and removes only the secret from the URL when the preview link is valid', () => {
        const response = middleware(buildRequest(`/ranking?season=1&preview=${encodeURIComponent(SECRET)}`));

        expect(response?.status).toBe(302);
        expect(response?.headers.get('Location')).toBe('https://kicker.test/ranking?season=1');
        expect(response?.headers.get('Set-Cookie')).toContain(`${COOKIE}; Path=/;`);
    });

    it('lets the request through when the cookie is valid, even among others', () => {
        expect(middleware(buildRequest('/', `a=b; ${COOKIE}; c=d`))).toBeUndefined();
    });

    it('returns the maintenance page when the cookie is wrong', () => {
        expect(middleware(buildRequest('/', 'kicker_preview=wrong'))?.status).toBe(503);
    });

    it.each(['', undefined])('allows no bypass when the secret is %s', (secret) => {
        vi.stubEnv('MAINTENANCE_BYPASS_SECRET', secret);

        expect(middleware(buildRequest('/?preview=', 'kicker_preview='))?.status).toBe(503);
        expect(middleware(buildRequest('/?preview=undefined', 'kicker_preview=undefined'))?.status).toBe(503);
    });
});
