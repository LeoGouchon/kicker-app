import { describe, expect, it } from 'vitest';

import { countGridColumns } from './gridColumns.ts';

describe('countGridColumns', () => {
    it.each<[string, number | null]>([
        ['220px 220px 220px', 3],
        ['412.5px', 1],
        ['  230px   230px ', 2],
        ['', null],
        ['none', null],
        ['repeat(auto-fill, minmax(220px, 1fr))', null],
    ])('counts the columns of "%s"', (templateColumns, expected) => {
        expect(countGridColumns(templateColumns)).toBe(expected);
    });
});
