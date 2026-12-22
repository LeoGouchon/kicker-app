import { useEffect, useState } from 'react';

// The entrance lasts 600ms, but a busy page may paint its first frame late: the margin keeps the last rows from being cut
const CASCADE_DURATION_MS = 1500;

type RowCascade = {
    isCascading: boolean;
    stopCascade: () => void;
};

// Tells whether the rows of the displayed ranking are still entering. `rankingKey` is null when no ranking is on screen.
export const useRowCascade = (rankingKey: string | null): RowCascade => {
    const [settledKey, setSettledKey] = useState<string | null>(null);

    useEffect(() => {
        if (rankingKey === null) return;

        const timer = setTimeout(() => setSettledKey(rankingKey), CASCADE_DURATION_MS);

        return () => {
            clearTimeout(timer);
            // Forgotten on the way out, so coming back to this ranking cascades again
            setSettledKey(null);
        };
    }, [rankingKey]);

    return {
        isCascading: rankingKey !== null && rankingKey !== settledKey,
        stopCascade: () => setSettledKey(rankingKey),
    };
};
