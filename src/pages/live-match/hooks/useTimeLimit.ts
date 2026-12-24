import { useEffect, useState } from 'react';

import { getElapsedMs, getTimeLimit, MAX_ELAPSED_MS, NEAR_ELAPSED_MS } from '../../../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch, LimitLevel } from '../../../utils/live-match/liveMatch.type.ts';

const getLevel = (match: KeptLiveMatch): LimitLevel => getTimeLimit(getElapsedMs(match, Date.now()));

export const useTimeLimit = (match: KeptLiveMatch): LimitLevel => {
    const [level, setLevel] = useState(() => getLevel(match));

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;

        const refresh = () => {
            clearTimeout(timer);
            const nextLevel = getLevel(match);
            setLevel(nextLevel);

            if (nextLevel === 'reached') return;

            const nextThreshold = nextLevel === 'near' ? MAX_ELAPSED_MS + 1 : NEAR_ELAPSED_MS;
            const delay = match.startedAt + nextThreshold - Date.now();
            // Capped: with a clock set far back, a delay too long for setTimeout would fire at once, in a loop
            timer = setTimeout(refresh, Math.min(delay, MAX_ELAPSED_MS));
        };

        refresh();
        // A hidden tab may delay its timers
        document.addEventListener('visibilitychange', refresh);

        return () => {
            clearTimeout(timer);
            document.removeEventListener('visibilitychange', refresh);
        };
    }, [match]);

    return level;
};
