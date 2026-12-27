import { useUser } from '../context/UserContext.tsx';
import { useDelayedFlag } from './useDelayedFlag.ts';

const UNREACHABLE_DELAY_MS = 5000;

// The session check only lasts that long when the server does not answer
export const useServerUnreachable = (): boolean => {
    const { authState } = useUser();

    return useDelayedFlag(authState === 'initializing', UNREACHABLE_DELAY_MS);
};
