import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDelayedFlag } from './useDelayedFlag.ts';

const renderFlag = () =>
    renderHook(({ isActive }: { isActive: boolean }) => useDelayedFlag(isActive), { initialProps: { isActive: true } });

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('useDelayedFlag', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('stays false before the delay', () => {
        const { result } = renderFlag();

        advance(199);

        expect(result.current).toBe(false);
    });

    it('turns true once the delay has elapsed', () => {
        const { result } = renderFlag();

        advance(200);

        expect(result.current).toBe(true);
    });

    it('never turns true when the wait ends in time', () => {
        const { result, rerender } = renderFlag();

        advance(150);
        rerender({ isActive: false });
        advance(850);

        expect(result.current).toBe(false);
    });

    it('restarts from zero on a new wait', () => {
        const { result, rerender } = renderFlag();

        advance(200);
        rerender({ isActive: false });
        expect(result.current).toBe(false);

        rerender({ isActive: true });
        advance(199);
        expect(result.current).toBe(false);

        advance(1);
        expect(result.current).toBe(true);
    });
});
