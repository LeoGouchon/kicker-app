import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getAccessToken, logout, refreshSession, SessionRefusedError } from './client.ts';
import { api } from './http.ts';

vi.mock('./client.ts', () => ({
    getAccessToken: vi.fn(),
    logout: vi.fn(),
    refreshSession: vi.fn(),
    SessionRefusedError: class extends Error {},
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

type RenewedUser = Awaited<ReturnType<typeof refreshSession>>;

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

    it('retries the request once with the renewed token', async () => {
        const bearers: unknown[] = [];
        const adapter = (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
            bearers.push(config.headers.Authorization);
            return bearers.length === 1 ? answerUnauthorized(config) : Promise.resolve(buildResponse(config, 200));
        };
        vi.mocked(refreshSession).mockImplementation(async () => {
            vi.mocked(getAccessToken).mockResolvedValue('new-token');
            return { access_token: 'new-token' } as RenewedUser;
        });

        await expect(api.get('/players', { adapter })).resolves.toMatchObject({ status: 200 });

        expect(bearers).toEqual(['Bearer old-token', 'Bearer new-token']);
    });

    it('does not retry twice', async () => {
        const adapter = vi.fn(answerUnauthorized);
        vi.mocked(refreshSession).mockResolvedValue({ access_token: 'new-token' } as RenewedUser);

        await expect(api.get('/players', { adapter })).rejects.toMatchObject({ response: { status: 401 } });

        expect(adapter).toHaveBeenCalledTimes(2);
        expect(refreshSession).toHaveBeenCalledOnce();
    });

    it('rejects with the original 401 when the session is refused', async () => {
        vi.mocked(refreshSession).mockRejectedValue(new SessionRefusedError());

        await expect(api.get('/players', { adapter: answerUnauthorized })).rejects.toMatchObject({
            response: { status: 401 },
        });

        expect(logout).not.toHaveBeenCalled();
    });
});
