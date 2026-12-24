import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createRetryTimer } from './retryTimer.ts';

describe('createRetryTimer', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('spaces out the attempts', () => {
        const onRetry = vi.fn();
        const timer = createRetryTimer(onRetry);

        timer.schedule();
        vi.advanceTimersByTime(4_999);
        expect(onRetry).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(onRetry).toHaveBeenCalledTimes(1);

        timer.schedule();
        vi.advanceTimersByTime(9_999);
        expect(onRetry).toHaveBeenCalledTimes(1);
        vi.advanceTimersByTime(1);
        expect(onRetry).toHaveBeenCalledTimes(2);
    });

    it('replaces the attempt already scheduled', () => {
        const onRetry = vi.fn();
        const timer = createRetryTimer(onRetry);

        timer.schedule();
        timer.schedule();
        vi.advanceTimersByTime(60_000);

        expect(onRetry).toHaveBeenCalledOnce();
    });

    it('cancels the attempt and keeps the spacing', () => {
        const onRetry = vi.fn();
        const timer = createRetryTimer(onRetry);

        timer.schedule();
        timer.cancel();
        vi.advanceTimersByTime(60_000);
        expect(onRetry).not.toHaveBeenCalled();

        timer.schedule();
        vi.advanceTimersByTime(9_999);
        expect(onRetry).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(onRetry).toHaveBeenCalledOnce();
    });

    it('goes back to the first delay after a reset', () => {
        const onRetry = vi.fn();
        const timer = createRetryTimer(onRetry);

        timer.schedule();
        timer.schedule();
        timer.reset();
        vi.advanceTimersByTime(60_000);
        expect(onRetry).not.toHaveBeenCalled();

        timer.schedule();
        vi.advanceTimersByTime(5_000);
        expect(onRetry).toHaveBeenCalledOnce();
    });

    it('is pending only until the attempt starts', () => {
        const timer = createRetryTimer(vi.fn());
        expect(timer.isPending()).toBe(false);

        timer.schedule();
        expect(timer.isPending()).toBe(true);

        vi.advanceTimersByTime(5_000);
        expect(timer.isPending()).toBe(false);
    });
});
