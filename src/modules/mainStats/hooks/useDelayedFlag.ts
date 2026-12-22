import { useEffect, useState } from 'react';

export const LOADING_DELAY_MS = 200;

// True once `isActive` has lasted for the delay: a fast response never flashes a loading indicator
export const useDelayedFlag = (isActive: boolean, delayMs = LOADING_DELAY_MS): boolean => {
    const [hasElapsed, setHasElapsed] = useState(false);

    useEffect(() => {
        if (!isActive) return;

        const timer = setTimeout(() => setHasElapsed(true), delayMs);

        return () => {
            clearTimeout(timer);
            setHasElapsed(false);
        };
    }, [isActive, delayMs]);

    return isActive && hasElapsed;
};
