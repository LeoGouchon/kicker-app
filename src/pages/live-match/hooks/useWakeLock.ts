import { useEffect } from 'react';

export const useWakeLock = (isActive: boolean): void => {
    useEffect(() => {
        if (!isActive) return;

        let isStopped = false;
        let lock: WakeLockSentinel | undefined;

        const request = async () => {
            if (document.visibilityState !== 'visible') return;

            try {
                const newLock = await navigator.wakeLock.request('screen');

                if (isStopped || (lock && !lock.released)) await newLock.release();
                else lock = newLock;
            } catch {
                // Unknown to the browser or refused by the device: the match goes on without it
            }
        };
        // The browser releases the lock of a hidden tab
        const handleVisibilityChange = () => void request();

        void request();
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            isStopped = true;
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            lock?.release().catch(() => undefined);
        };
    }, [isActive]);
};
