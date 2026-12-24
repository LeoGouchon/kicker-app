import { afterEach, describe, expect, it, vi } from 'vitest';

import { buildLiveMatch } from '../test/buildLiveMatch.ts';
import type { LiveMatchEvent } from '../types/Match.type.ts';
import { recordAction } from '../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch } from '../utils/live-match/liveMatch.type.ts';
import { keptLiveMatchStore } from './keptLiveMatchStore.ts';

const STORAGE_KEY = 'kicker.liveMatch';
const GOAL: LiveMatchEvent = { type: 'GOAL', team: 'B', playerId: 'b1', elapsedMs: 1000 };

const match = buildLiveMatch();
const matchWithGoal = buildLiveMatch({ events: [GOAL] });
const otherMatch = buildLiveMatch({ id: 'other-match' });

const store = (kept: KeptLiveMatch) => localStorage.setItem(STORAGE_KEY, JSON.stringify(kept));

const readStored = (): unknown => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');

const addGoal = (kept: KeptLiveMatch) =>
    recordAction(kept, { type: 'goal', team: 'A', playerId: 'a1' }, kept.startedAt + 2000);

const refuse = (method: 'getItem' | 'setItem' | 'removeItem') =>
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new DOMException('refused', 'QuotaExceededError');
    });

afterEach(() => {
    vi.restoreAllMocks();
});

describe('get', () => {
    it('returns none when nothing is kept', () => {
        expect(keptLiveMatchStore.get()).toEqual({ status: 'none' });
    });

    it('returns the kept match', () => {
        store(match);

        expect(keptLiveMatchStore.get()).toEqual({ status: 'kept', match, isVolatile: false });
    });

    it('tells an unreadable match', () => {
        localStorage.setItem(STORAGE_KEY, '{');

        expect(keptLiveMatchStore.get()).toEqual({ status: 'unreadable' });
    });

    it('returns the same reference as long as the kept text does not change', () => {
        store(match);
        const snapshot = keptLiveMatchStore.get();

        store(match);
        expect(keptLiveMatchStore.get()).toBe(snapshot);

        store(matchWithGoal);
        expect(keptLiveMatchStore.get()).not.toBe(snapshot);
    });
});

describe('start', () => {
    it('keeps the match on the device', () => {
        expect(keptLiveMatchStore.start(match)).toBe(true);
        expect(readStored()).toEqual(match);
    });

    it('does not start over a kept match', () => {
        store(match);

        expect(keptLiveMatchStore.start(otherMatch)).toBe(false);
        expect(readStored()).toEqual(match);
    });

    it('does not start over an unreadable match', () => {
        localStorage.setItem(STORAGE_KEY, '{');

        expect(keptLiveMatchStore.start(match)).toBe(false);
        expect(localStorage.getItem(STORAGE_KEY)).toBe('{');
    });
});

describe('update', () => {
    it('applies an action to what the other tab has written', () => {
        keptLiveMatchStore.start(match);
        store(matchWithGoal);

        const updated = keptLiveMatchStore.update(match.id, addGoal);

        expect(updated?.events).toEqual([GOAL, { ...GOAL, team: 'A', playerId: 'a1', elapsedMs: 2000 }]);
        expect(readStored()).toEqual(updated);
    });

    it('ignores a change meant for another match', () => {
        store(otherMatch);
        const change = vi.fn(addGoal);

        expect(keptLiveMatchStore.update(match.id, change)).toBeUndefined();
        expect(change).not.toHaveBeenCalled();
        expect(readStored()).toEqual(otherMatch);
    });

    it('writes nothing when the change is refused', () => {
        store(match);
        const listener = vi.fn();
        const unsubscribe = keptLiveMatchStore.subscribe(listener);

        expect(keptLiveMatchStore.update(match.id, () => undefined)).toBeUndefined();
        expect(listener).not.toHaveBeenCalled();
        expect(readStored()).toEqual(match);

        unsubscribe();
    });

    it('does nothing when no readable match is kept', () => {
        expect(keptLiveMatchStore.update(match.id, addGoal)).toBeUndefined();

        localStorage.setItem(STORAGE_KEY, '{');

        expect(keptLiveMatchStore.update(match.id, addGoal)).toBeUndefined();
        expect(localStorage.getItem(STORAGE_KEY)).toBe('{');
    });
});

describe('clear', () => {
    it('erases the match with this id', () => {
        store(match);
        keptLiveMatchStore.clear(match.id);

        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(keptLiveMatchStore.get()).toEqual({ status: 'none' });
    });

    it('leaves another match', () => {
        store(otherMatch);
        keptLiveMatchStore.clear(match.id);

        expect(readStored()).toEqual(otherMatch);
    });

    it('erases an unreadable match only without id', () => {
        localStorage.setItem(STORAGE_KEY, '{');

        keptLiveMatchStore.clear(match.id);
        expect(localStorage.getItem(STORAGE_KEY)).toBe('{');

        keptLiveMatchStore.clear();
        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
});

describe('subscribe', () => {
    it('tells the writes of this tab until unsubscribed', () => {
        const listener = vi.fn();
        const unsubscribe = keptLiveMatchStore.subscribe(listener);

        keptLiveMatchStore.start(match);
        expect(listener).toHaveBeenCalledTimes(1);

        unsubscribe();
        keptLiveMatchStore.clear();
        globalThis.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
        expect(listener).toHaveBeenCalledTimes(1);
    });

    it.each([
        [STORAGE_KEY, 1],
        [null, 1],
        ['theme', 0],
    ])('for a storage event with the key %s, calls the listener %i time(s)', (key, count) => {
        const listener = vi.fn();
        const unsubscribe = keptLiveMatchStore.subscribe(listener);

        globalThis.dispatchEvent(new StorageEvent('storage', { key }));
        expect(listener).toHaveBeenCalledTimes(count);

        unsubscribe();
    });
});

describe('when the storage fails', () => {
    it('keeps the match in memory when the storage refuses', () => {
        const setItem = refuse('setItem');

        expect(keptLiveMatchStore.start(match)).toBe(true);
        expect(keptLiveMatchStore.get()).toEqual({ status: 'kept', match, isVolatile: true });
        expect(keptLiveMatchStore.start(otherMatch)).toBe(false);

        setItem.mockRestore();
        const updated = keptLiveMatchStore.update(match.id, addGoal);

        expect(updated?.events).toHaveLength(1);
        expect(keptLiveMatchStore.get()).toEqual({ status: 'kept', match: updated, isVolatile: false });
        expect(readStored()).toEqual(updated);

        // The storage is the reference again
        store(matchWithGoal);
        expect(keptLiveMatchStore.get()).toEqual({ status: 'kept', match: matchWithGoal, isVolatile: false });
    });

    it('prefers the memory to the older match left in the storage', () => {
        keptLiveMatchStore.start(match);
        refuse('setItem');

        keptLiveMatchStore.update(match.id, addGoal);
        const updated = keptLiveMatchStore.update(match.id, addGoal);

        expect(updated?.events).toHaveLength(2);
        expect(readStored()).toEqual(match);
        expect(keptLiveMatchStore.get()).toEqual({ status: 'kept', match: updated, isVolatile: true });
    });

    it('also erases the older match left in the storage', () => {
        keptLiveMatchStore.start(match);
        refuse('setItem');
        keptLiveMatchStore.update(match.id, addGoal);

        keptLiveMatchStore.clear(match.id);

        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
        expect(keptLiveMatchStore.get()).toEqual({ status: 'none' });
    });

    it('does not bring back a match that the storage refuses to erase', () => {
        keptLiveMatchStore.start(match);
        refuse('removeItem');

        keptLiveMatchStore.clear(match.id);

        expect(keptLiveMatchStore.get()).toEqual({ status: 'none' });
        expect(keptLiveMatchStore.start(otherMatch)).toBe(true);
        expect(readStored()).toEqual(otherMatch);
    });

    it('works in memory when the access to the storage itself throws', () => {
        vi.spyOn(globalThis, 'localStorage', 'get').mockImplementation(() => {
            throw new DOMException('denied', 'SecurityError');
        });

        expect(keptLiveMatchStore.get()).toEqual({ status: 'none' });
        expect(keptLiveMatchStore.start(match)).toBe(true);
        expect(keptLiveMatchStore.update(match.id, addGoal)?.events).toHaveLength(1);
        expect(keptLiveMatchStore.get()).toMatchObject({ status: 'kept', isVolatile: true });

        keptLiveMatchStore.clear(match.id);
        expect(keptLiveMatchStore.get()).toEqual({ status: 'none' });
    });

    it('does not leak the memory of the previous test', () => {
        store(match);

        expect(keptLiveMatchStore.get()).toEqual({ status: 'kept', match, isVolatile: false });
    });
});
