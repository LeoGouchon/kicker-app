import { ErrorResponse, ErrorTimeout } from 'oidc-client-ts';
import { describe, expect, it } from 'vitest';

import { getRetryDelayMs, isRenewalDue, isRenewalRefusal } from './renewal.ts';

describe('isRenewalRefusal', () => {
    it.each<[string, unknown, boolean]>([
        ['a "Bad Request" answer', new ErrorResponse({ error: 'Bad Request' }), true],
        ['an "invalid_grant" answer', new ErrorResponse({ error: 'invalid_grant' }), true],
        ['an "Internal Server Error" answer', new ErrorResponse({ error: 'Internal Server Error' }), false],
        ['a "Service Unavailable" answer', new ErrorResponse({ error: 'Service Unavailable' }), false],
        ['a timeout', new ErrorTimeout('Network timed out'), false],
        ['a network failure', new TypeError('Failed to fetch'), false],
        ['an unreadable answer', new SyntaxError('Unexpected token'), false],
        ['null', null, false],
    ])('returns the expected value for %s', (_, error, expected) => {
        expect(isRenewalRefusal(error)).toBe(expected);
    });
});

describe('isRenewalDue', () => {
    it.each<[number | undefined, boolean]>([
        [61, false],
        [60, true],
        [0, true],
        [-5, true],
        [undefined, false],
    ])('returns the expected value when the token expires in %s seconds', (expiresIn, expected) => {
        expect(isRenewalDue({ expires_in: expiresIn })).toBe(expected);
    });
});

describe('getRetryDelayMs', () => {
    it.each([
        [0, 5_000],
        [1, 10_000],
        [2, 20_000],
        [3, 40_000],
        [4, 60_000],
        [5, 60_000],
    ])('spaces out attempt %i by %i ms', (attempt, expected) => {
        expect(getRetryDelayMs(attempt)).toBe(expected);
    });
});
