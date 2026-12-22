import { describe, expect, it } from 'vitest';

import { getContrastRatio, mixHex } from './contrast.ts';

describe('getContrastRatio', () => {
    it('returns 21 for black on white', () => {
        expect(getContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    });

    it('returns 1 for the same color', () => {
        expect(getContrastRatio('#13251a', '#13251a')).toBe(1);
    });

    it('returns the same value when the colors are swapped', () => {
        expect(getContrastRatio('#e6f2e4', '#13251a')).toBe(getContrastRatio('#13251a', '#e6f2e4'));
    });

    it('returns about 13.9 for the dark ink on the dark container', () => {
        expect(Math.abs(getContrastRatio('#e6f2e4', '#13251a') - 13.9)).toBeLessThanOrEqual(0.1);
    });
});

describe('mixHex', () => {
    it.each<[string, number, string]>([
        ['the ratio is 0', 0, '#000000'],
        ['the ratio is 1', 1, '#ffffff'],
        ['the ratio is 0.5', 0.5, '#808080'],
        ['the ratio is below 0', -1, '#000000'],
        ['the ratio is above 1', 2, '#ffffff'],
    ])('returns the expected color when %s', (_, ratio, expected) => {
        expect(mixHex('#000000', '#ffffff', ratio)).toBe(expected);
    });
});
