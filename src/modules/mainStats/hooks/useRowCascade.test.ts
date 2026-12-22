import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useRowCascade } from './useRowCascade.ts';

const renderCascade = (rankingKey: string | null) =>
    renderHook((props: { rankingKey: string | null }) => useRowCascade(props.rankingKey), {
        initialProps: { rankingKey },
    });

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe('useRowCascade', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('cascades until the last row has settled', () => {
        const { result } = renderCascade('A');

        expect(result.current.isCascading).toBe(true);
        advance(1499);
        expect(result.current.isCascading).toBe(true);
        advance(1);
        expect(result.current.isCascading).toBe(false);
    });

    it('does not cascade without a ranking', () => {
        const { result } = renderCascade(null);

        expect(result.current.isCascading).toBe(false);
    });

    it('does not cascade again for the same ranking', () => {
        const { result, rerender } = renderCascade('A');

        advance(1500);
        rerender({ rankingKey: 'A' });

        expect(result.current.isCascading).toBe(false);
    });

    it('stops on demand', () => {
        const { result } = renderCascade('A');

        act(() => result.current.stopCascade());

        expect(result.current.isCascading).toBe(false);
    });

    it('cascades again when coming back to a ranking', () => {
        const { result, rerender } = renderCascade('A');

        advance(1500);
        rerender({ rankingKey: 'B' });
        advance(100);
        rerender({ rankingKey: 'A' });

        expect(result.current.isCascading).toBe(true);
    });
});
