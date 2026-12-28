import { AxiosError, type AxiosResponse } from 'axios';
import { describe, expect, it } from 'vitest';

import { getLiveSaveFailure, type LiveSaveFailure } from './LiveMatch.utils.tsx';

const buildHttpError = (status: number) =>
    new AxiosError(`Status ${status}`, undefined, undefined, undefined, { status } as AxiosResponse);

describe('getLiveSaveFailure', () => {
    it.each<[string, unknown, LiveSaveFailure]>([
        ['409', buildHttpError(409), 'already-saved'],
        ['400', buildHttpError(400), 'refused'],
        ['401', buildHttpError(401), 'unauthorized'],
        ['403', buildHttpError(403), 'unknown'],
        ['429', buildHttpError(429), 'unknown'],
        ['500', buildHttpError(500), 'unknown'],
        ['a network failure', new AxiosError('Network Error', AxiosError.ERR_NETWORK), 'unknown'],
        ['a timeout', new AxiosError('timeout', AxiosError.ECONNABORTED), 'unknown'],
        ['an unexpected error', new TypeError('Unexpected'), 'unknown'],
        ['a look-alike that is not an API error', { response: { status: 400 } }, 'unknown'],
    ])('reads %s', (_, error, expected) => {
        expect(getLiveSaveFailure(error)).toBe(expected);
    });
});
