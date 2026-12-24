import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { mockApi } from '../utils/mockApi.ts';
import { getAccessToken, refreshSession } from './client.ts';
import { identityConfig } from './config.ts';

declare module 'axios' {
    export interface AxiosRequestConfig {
        skipAuthRefresh?: boolean;
        skipAuth?: boolean;
        _authRetry?: boolean;
    }
}

const realApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

realApi.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
    if (!config.skipAuth && !config.url?.startsWith(identityConfig.issuer)) {
        const token = await getAccessToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }

    return config;
});

realApi.interceptors.response.use(undefined, async (error: AxiosError) => {
    const request = error.config;
    if (!request || error.response?.status !== 401 || request.skipAuthRefresh || request._authRetry) {
        throw error;
    }

    request._authRetry = true;
    // Refused or not, the renewal deals with the session itself: the caller only sees its own 401
    const renewed = await refreshSession().catch(() => undefined);
    if (!renewed) throw error;

    request.headers.Authorization = `Bearer ${renewed.access_token}`;
    return realApi(request);
});

export const api = import.meta.env.VITE_MOCK_API === 'true' ? mockApi : realApi;
