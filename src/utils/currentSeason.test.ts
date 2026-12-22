import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getCurrentSeason, getSeasonProgress, type Season } from './currentSeason.ts';

const cases: [string, Season][] = [
    ['2026-11-15T12:00:00Z', { year: 2026, quarter: 4 }],
    ['2027-01-01T00:00:00Z', { year: 2027, quarter: 1 }],
    ['2026-12-31T23:59:59.999Z', { year: 2026, quarter: 4 }],
    // Paris is already in the next quarter: the season must still follow UTC
    ['2026-12-31T23:30:00Z', { year: 2026, quarter: 4 }],
    ['2026-06-30T22:30:00Z', { year: 2026, quarter: 2 }],
];

const freezeClock = (instant: string) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(instant));
};

afterEach(() => {
    vi.useRealTimers();
});

describe('getCurrentSeason', () => {
    it.each(cases)('returns the UTC season at %s', (instant, expected) => {
        freezeClock(instant);

        expect(getCurrentSeason()).toEqual(expected);
    });
});

describe('getCurrentSeason under Europe/Paris', () => {
    beforeEach(() => {
        vi.stubEnv('TZ', 'Europe/Paris');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('runs under a time zone other than UTC', () => {
        expect(new Date('2026-12-31T23:30:00Z').getFullYear()).toBe(2027);
    });

    it.each(cases)('returns the UTC season at %s', (instant, expected) => {
        freezeClock(instant);

        expect(getCurrentSeason()).toEqual(expected);
    });
});

describe('getSeasonProgress under Europe/Paris', () => {
    beforeEach(() => {
        vi.stubEnv('TZ', 'Europe/Paris');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it.each<[string, number]>([
        ['2026-10-01T00:00:00Z', 0],
        ['2027-01-01T00:00:00Z', 0],
        // Already April in Paris, still the last moments of Q1 in UTC: the current season is almost over
        ['2026-03-31T22:30:00Z', 0.9993],
        ['2026-11-15T12:00:00Z', 0.4946],
    ])('returns the UTC progress of the current season at %s', (instant, expected) => {
        expect(getSeasonProgress(new Date(instant))).toBeCloseTo(expected, 4);
    });
});
