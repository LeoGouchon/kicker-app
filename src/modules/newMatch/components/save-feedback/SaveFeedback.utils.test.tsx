import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';

import { getSaveFailureCause, type SaveFailureCause } from './SaveFeedback.utils.tsx';

const buildHttpError = (status: number): AxiosError => {
    const config = { headers: new AxiosHeaders() };
    return new AxiosError('Request failed', undefined, config, undefined, {
        status,
        statusText: '',
        data: {},
        headers: {},
        config,
    });
};

describe('getSaveFailureCause', () => {
    it.each<[string, unknown, boolean, SaveFailureCause]>([
        ['400', buildHttpError(400), false, 'rejected'],
        ['401 when anonymous', buildHttpError(401), true, 'code-refused'],
        ['401 when connected', buildHttpError(401), false, 'unknown'],
        ['429', buildHttpError(429), true, 'rate-limited'],
        ['500', buildHttpError(500), true, 'unknown'],
        ['no response', new AxiosError('Network Error', AxiosError.ERR_NETWORK), true, 'no-response'],
        ['an error that is not from axios', new Error('Boom'), true, 'unknown'],
    ])('returns the expected cause for %s', (_, error, isAnonymous, expected) => {
        expect(getSaveFailureCause(error, isAnonymous)).toBe(expected);
    });
});
