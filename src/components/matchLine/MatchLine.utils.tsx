const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

// Short enough to fit one narrow column: « À l'instant », « Il y a 5 min », « Il y a 3 h », « Il y a 2 j »
export const formatTimeSince = (createdAt: string, now: Date): string => {
    const elapsed = now.getTime() - new Date(createdAt).getTime();

    if (elapsed >= DAY_MS) return `Il y a ${Math.floor(elapsed / DAY_MS)} j`;
    if (elapsed >= HOUR_MS) return `Il y a ${Math.floor(elapsed / HOUR_MS)} h`;
    if (elapsed >= MINUTE_MS) return `Il y a ${Math.floor(elapsed / MINUTE_MS)} min`;
    return "À l'instant";
};
