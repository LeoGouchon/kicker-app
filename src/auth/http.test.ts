import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAccessToken, logout, refreshSession } from './client.ts';
import { api } from './http.ts';

vi.mock('./client.ts', () => ({
    getAccessToken: vi.fn(),
    logout: vi.fn(),
    refreshSession: vi.fn(),
}));

vi.mock('./config.ts', () => ({ identityConfig: { issuer: 'https://identity.test' } }));

const buildResponse = (config: InternalAxiosRequestConfig, status: number): AxiosResponse => ({
    status,
    statusText: '',
    headers: {},
    config,
    data: null,
});

const answerUnauthorized = (config: InternalAxiosRequestConfig): Promise<AxiosResponse> =>
    Promise.reject(
        new AxiosError('Unauthorized', AxiosError.ERR_BAD_REQUEST, config, undefined, buildResponse(config, 401))
    );

describe('api', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        vi.mocked(getAccessToken).mockResolvedValue('old-token');
        vi.mocked(logout).mockResolvedValue(undefined);
    });

    it('keeps the session when the renewal after a 401 hits a network failure', async () => {
        vi.mocked(refreshSession).mockRejectedValue(new TypeError('Failed to fetch'));

        await expect(api.get('/players', { adapter: answerUnauthorized })).rejects.toMatchObject({
            response: { status: 401 },
        });

        expect(refreshSession).toHaveBeenCalledOnce();
        expect(logout).not.toHaveBeenCalled();
    });
});
