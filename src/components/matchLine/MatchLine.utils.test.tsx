import { describe, expect, it } from 'vitest';

import { formatTimeSince } from './MatchLine.utils.tsx';

const NOW = new Date('2026-11-20T12:00:00Z');

describe('formatTimeSince', () => {
    it.each([
        ['2026-11-20T11:59:30Z', "À l'instant"],
        ['2026-11-20T12:00:30Z', "À l'instant"],
        ['2026-11-20T11:59:00Z', 'Il y a 1 min'],
        ['2026-11-20T11:01:00Z', 'Il y a 59 min'],
        ['2026-11-20T11:00:00Z', 'Il y a 1 h'],
        ['2026-11-20T10:00:00Z', 'Il y a 2 h'],
        ['2026-11-19T12:00:00Z', 'Il y a 1 j'],
        ['2026-11-17T09:00:00Z', 'Il y a 3 j'],
    ])('describes a match created at %s as « %s »', (createdAt, expected) => {
        expect(formatTimeSince(createdAt, NOW)).toBe(expected);
    });
});
