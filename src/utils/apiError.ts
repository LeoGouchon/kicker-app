import axios, { AxiosError } from 'axios';

// Before the backend ships a route, it answers 401 to an anonymous user and 404 to a logged-in one;
// 404 also covers an unknown resource
export const isMissingResourceError = (error: unknown): boolean =>
    axios.isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 404);

export const isTimeoutError = (error: unknown): boolean =>
    axios.isAxiosError(error) && error.code === AxiosError.ECONNABORTED;

export const isUnauthorizedError = (error: unknown): boolean =>
    axios.isAxiosError(error) && error.response?.status === 401;

export const isConflictError = (error: unknown): boolean => axios.isAxiosError(error) && error.response?.status === 409;

// Any other failure leaves a doubt: the match may have been saved
export const isCertainRefusal = (error: unknown): boolean =>
    axios.isAxiosError(error) && (error.response?.status === 400 || error.response?.status === 401);
