import { getRetryDelayMs } from './renewal.ts';

export type RetryTimer = {
    schedule: () => void;
    cancel: () => void;
    reset: () => void;
    isPending: () => boolean;
};

export const createRetryTimer = (onRetry: () => void): RetryTimer => {
    let attempt = 0;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const cancel = () => {
        clearTimeout(timeoutId);
        timeoutId = undefined;
    };

    return {
        schedule: () => {
            cancel();
            timeoutId = setTimeout(() => {
                timeoutId = undefined;
                onRetry();
            }, getRetryDelayMs(attempt));
            attempt += 1;
        },
        cancel,
        reset: () => {
            cancel();
            attempt = 0;
        },
        isPending: () => timeoutId !== undefined,
    };
};
