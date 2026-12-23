import { describe, expect, it } from 'vitest';

import { capitalize } from './capitalize.ts';

describe('capitalize', () => {
    it.each<[string | null | undefined, string]>([
        ['léo', 'Léo'],
        ['Léo', 'Léo'],
        ['', ''],
        [null, ''],
        [undefined, ''],
    ])('returns the expected value for %s', (value, expected) => {
        expect(capitalize(value)).toBe(expected);
    });
});
