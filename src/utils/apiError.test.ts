import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it } from 'vitest';

import {
    isCertainRefusal,
    isConflictError,
    isMissingResourceError,
    isTimeoutError,
    isUnauthorizedError,
} from './apiError.ts';

const config: InternalAxiosRequestConfig = { headers: new AxiosHeaders() };

const buildHttpError = (status: number) =>
    new AxiosError(`Request failed with status code ${status}`, undefined, config, undefined, {
        status,
        statusText: '',
        headers: {},
        config,
        data: null,
    });

const networkError = new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);

describe('isMissingResourceError', () => {
    it.each<[string, unknown, boolean]>([
        ['a 401 response', buildHttpError(401), true],
        ['a 404 response', buildHttpError(404), true],
        ['a 400 response', buildHttpError(400), false],
        ['a 500 response', buildHttpError(500), false],
        ['a 503 response', buildHttpError(503), false],
        ['a network error without response', networkError, false],
        ['a plain error', new Error('boom'), false],
        ['null', null, false],
    ])('returns the expected value for %s', (_, error, expected) => {
        expect(isMissingResourceError(error)).toBe(expected);
    });
});

describe('isTimeoutError', () => {
    it.each<[string, unknown, boolean]>([
        ['a timeout', new AxiosError('timeout of 10000ms exceeded', AxiosError.ECONNABORTED, config), true],
        ['a network error without response', networkError, false],
        ['a 500 response', buildHttpError(500), false],
        ['a plain error', new Error('boom'), false],
        ['null', null, false],
    ])('returns the expected value for %s', (_, error, expected) => {
        expect(isTimeoutError(error)).toBe(expected);
    });
});

describe('isUnauthorizedError', () => {
    it.each<[string, unknown, boolean]>([
        ['a 401 response', buildHttpError(401), true],
        ['a 404 response', buildHttpError(404), false],
        ['a 500 response', buildHttpError(500), false],
        ['a network error without response', networkError, false],
        ['null', null, false],
    ])('returns the expected value for %s', (_, error, expected) => {
        expect(isUnauthorizedError(error)).toBe(expected);
    });
});

describe('isConflictError', () => {
    it.each<[string, unknown, boolean]>([
        ['a 400 response', buildHttpError(400), false],
        ['a 401 response', buildHttpError(401), false],
        ['a 404 response', buildHttpError(404), false],
        ['a 409 response', buildHttpError(409), true],
        ['a 429 response', buildHttpError(429), false],
        ['a 500 response', buildHttpError(500), false],
        ['a timeout', new AxiosError('timeout of 30000ms exceeded', AxiosError.ECONNABORTED, config), false],
        ['a network error without response', networkError, false],
        ['a plain error', new Error('boom'), false],
        ['null', null, false],
    ])('returns the expected value for %s', (_, error, expected) => {
        expect(isConflictError(error)).toBe(expected);
    });
});

describe('isCertainRefusal', () => {
    it.each<[string, unknown, boolean]>([
        ['a 400 response', buildHttpError(400), true],
        ['a 401 response', buildHttpError(401), true],
        ['a 404 response', buildHttpError(404), false],
        ['a 409 response', buildHttpError(409), false],
        ['a 429 response', buildHttpError(429), false],
        ['a 500 response', buildHttpError(500), false],
        ['a timeout', new AxiosError('timeout of 30000ms exceeded', AxiosError.ECONNABORTED, config), false],
        ['a network error without response', networkError, false],
        ['a plain error', new Error('boom'), false],
        ['null', null, false],
    ])('returns the expected value for %s', (_, error, expected) => {
        expect(isCertainRefusal(error)).toBe(expected);
    });
});
