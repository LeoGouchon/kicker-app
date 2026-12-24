import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';

import type { Match } from '../../types/Match.type.ts';
import {
    getSaveFailureCause,
    getSaveOutcomeText,
    SAVE_FAILURE_MESSAGES,
    type SaveFailureCause,
} from './SaveFeedback.utils.tsx';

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

describe('getSaveOutcomeText', () => {
    it('sums up the saved match', () => {
        const match = {
            id: 'match-1',
            scoreA: 10,
            scoreB: 7,
            player1A: { id: 'lea', firstname: 'Léa', lastname: 'Martin' },
            player1B: { id: 'tom', firstname: 'Tom', lastname: 'Bernard' },
        } as Match;

        expect(getSaveOutcomeText({ type: 'success', match }, new Map())).toBe('Enregistré - Léa M 10-7 Tom B');
    });

    it('says that the match was already saved', () => {
        expect(getSaveOutcomeText({ type: 'info' }, new Map())).toBe('Ce match est déjà enregistré');
    });

    it('explains the cause of a failure', () => {
        expect(getSaveOutcomeText({ type: 'error', cause: 'rate-limited' }, new Map())).toBe(
            SAVE_FAILURE_MESSAGES['rate-limited']
        );
    });
});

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
