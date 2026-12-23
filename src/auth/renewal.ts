import { ErrorResponse, type User } from 'oidc-client-ts';

export const RENEWAL_LEAD_SECONDS = 60;

// The library hides the HTTP status, but the identity server puts its label in `error`: "Bad Request" is its 400
const REFUSAL_ERRORS = ['Bad Request', 'invalid_grant'];

const RETRY_DELAYS_MS = [5_000, 10_000, 20_000, 40_000, 60_000];

export const isRenewalRefusal = (error: unknown): boolean =>
    error instanceof ErrorResponse && error.error !== null && REFUSAL_ERRORS.includes(error.error);

export const isRenewalDue = ({ expires_in }: Pick<User, 'expires_in'>): boolean =>
    expires_in !== undefined && expires_in <= RENEWAL_LEAD_SECONDS;

export const getRetryDelayMs = (attempt: number): number =>
    RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)];
