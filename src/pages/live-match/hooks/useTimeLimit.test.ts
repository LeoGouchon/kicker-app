import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { buildLiveMatch } from '../../../test/buildLiveMatch.ts';
import { useTimeLimit } from './useTimeLimit.ts';

const NEAR_MS = 110 * 60_000;
const MAX_MS = 120 * 60_000;

const match = buildLiveMatch();

const renderLimit = (kept = match) => {
    const onRender = vi.fn();
    const { result, unmount } = renderHook(() => {
        onRender();
        return useTimeLimit(kept);
    });

    return { result, unmount, onRender };
};

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('useTimeLimit', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(match.startedAt);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('changes at 1 h 50 and past 2 hours, without any action', () => {
        const { result } = renderLimit();

        advance(NEAR_MS - 1);
        expect(result.current).toBe('none');
        advance(1);
        expect(result.current).toBe('near');

        advance(MAX_MS - NEAR_MS);
        expect(result.current).toBe('near');
        advance(1);
        expect(result.current).toBe('reached');
    });

    it('does not render between two thresholds', () => {
        const { onRender } = renderLimit();
        onRender.mockClear();

        advance(NEAR_MS - 1);

        expect(onRender).not.toHaveBeenCalled();
        expect(vi.getTimerCount()).toBe(1);
    });

    it('catches up when the tab is back', () => {
        const { result } = renderLimit();

        // The clock moves on without the timers, as in a frozen tab
        vi.setSystemTime(match.startedAt + MAX_MS + 1);
        expect(result.current).toBe('none');
        act(() => document.dispatchEvent(new Event('visibilitychange')));

        expect(result.current).toBe('reached');
    });

    it('does not loop when the clock is set far back', () => {
        renderLimit(buildLiveMatch({ startedAt: match.startedAt + 365 * 24 * 60 * 60_000 }));
        const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');

        advance(60_000);

        expect(setTimeoutSpy).not.toHaveBeenCalled();
        setTimeoutSpy.mockRestore();
    });

    it('leaves no timer behind', () => {
        const { unmount } = renderLimit();

        unmount();

        expect(vi.getTimerCount()).toBe(0);
    });
});
