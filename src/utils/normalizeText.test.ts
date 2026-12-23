import { describe, expect, it } from 'vitest';

import { normalizeText } from './normalizeText.ts';

describe('normalizeText', () => {
    it.each(['Léo', 'LÉO', 'leo'])('returns « leo » for « %s »', (value) => {
        expect(normalizeText(value)).toBe('leo');
    });
});
