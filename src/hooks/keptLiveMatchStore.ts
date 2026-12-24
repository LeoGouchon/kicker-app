import { parseKeptLiveMatch } from '../utils/live-match/keptLiveMatch.ts';
import type { KeptLiveMatch } from '../utils/live-match/liveMatch.type.ts';

export type KeptLiveMatchSnapshot =
    { status: 'none' } | { status: 'unreadable' } | { status: 'kept'; match: KeptLiveMatch; isVolatile: boolean };

type KeptText = { text: string | null; isVolatile: boolean };

const STORAGE_KEY = 'kicker.liveMatch';

const listeners = new Set<() => void>();

// What the storage refused to write (null: to erase); it wins over the older content left there
let memory: { text: string | null } | undefined;

let lastRead: (KeptText & { snapshot: KeptLiveMatchSnapshot }) | undefined;

const read = (): KeptText => {
    if (memory) return { text: memory.text, isVolatile: true };

    try {
        return { text: globalThis.localStorage.getItem(STORAGE_KEY), isVolatile: false };
    } catch {
        return { text: null, isVolatile: true };
    }
};

const write = (text: string | null): void => {
    try {
        if (text === null) globalThis.localStorage.removeItem(STORAGE_KEY);
        else globalThis.localStorage.setItem(STORAGE_KEY, text);

        memory = undefined;
    } catch {
        memory = { text };
    }

    listeners.forEach((listener) => listener());
};

const toSnapshot = ({ text, isVolatile }: KeptText): KeptLiveMatchSnapshot => {
    if (text === null) return { status: 'none' };

    const match = parseKeptLiveMatch(text);

    return match ? { status: 'kept', match, isVolatile } : { status: 'unreadable' };
};

const get = (): KeptLiveMatchSnapshot => {
    const kept = read();

    // useSyncExternalStore needs the same reference as long as nothing changes
    if (lastRead?.text !== kept.text || lastRead.isVolatile !== kept.isVolatile) {
        lastRead = { ...kept, snapshot: toSnapshot(kept) };
    }

    return lastRead.snapshot;
};

const getMatch = (id: string): KeptLiveMatch | undefined => {
    const snapshot = get();

    return snapshot.status === 'kept' && snapshot.match.id === id ? snapshot.match : undefined;
};

const subscribe = (listener: () => void): (() => void) => {
    const handleStorage = ({ key }: StorageEvent) => {
        // The key is null when the other tab clears the whole storage
        if (key === STORAGE_KEY || key === null) listener();
    };

    listeners.add(listener);
    globalThis.addEventListener('storage', handleStorage);

    return () => {
        listeners.delete(listener);
        globalThis.removeEventListener('storage', handleStorage);
    };
};

const start = (match: KeptLiveMatch): boolean => {
    if (get().status !== 'none') return false;

    write(JSON.stringify(match));

    return true;
};

const update = (id: string, change: (match: KeptLiveMatch) => KeptLiveMatch | undefined): KeptLiveMatch | undefined => {
    const match = getMatch(id);
    const changed = match && change(match);

    if (changed) write(JSON.stringify(changed));

    return changed;
};

const clear = (id?: string): void => {
    if (id === undefined || getMatch(id)) write(null);
};

export const keptLiveMatchStore = { get, subscribe, start, update, clear };
