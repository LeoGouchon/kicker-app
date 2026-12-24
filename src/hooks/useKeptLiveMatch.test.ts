import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { buildLiveMatch } from '../test/buildLiveMatch.ts';
import { keptLiveMatchStore } from './keptLiveMatchStore.ts';
import { useKeptLiveMatch } from './useKeptLiveMatch.ts';

const STORAGE_KEY = 'kicker.liveMatch';

describe('useKeptLiveMatch', () => {
    it('follows the writes of this tab', () => {
        const match = buildLiveMatch();
        const { result } = renderHook(() => useKeptLiveMatch());

        expect(result.current).toEqual({ status: 'none' });

        act(() => void keptLiveMatchStore.start(match));
        expect(result.current).toEqual({ status: 'kept', match, isVolatile: false });

        act(() => keptLiveMatchStore.clear(match.id));
        expect(result.current).toEqual({ status: 'none' });
    });

    it('rerenders when another tab writes', () => {
        const match = buildLiveMatch();
        const { result } = renderHook(() => useKeptLiveMatch());

        act(() => {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(match));
            globalThis.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
        });

        expect(result.current).toEqual({ status: 'kept', match, isVolatile: false });
    });
});
