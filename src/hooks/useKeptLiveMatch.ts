import { useSyncExternalStore } from 'react';

import { type KeptLiveMatchSnapshot, keptLiveMatchStore } from './keptLiveMatchStore.ts';

export const useKeptLiveMatch = (): KeptLiveMatchSnapshot =>
    useSyncExternalStore(keptLiveMatchStore.subscribe, keptLiveMatchStore.get);
