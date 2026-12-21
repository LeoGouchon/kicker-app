import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { DeltaIndicator } from './DeltaIndicator.tsx';

describe('DeltaIndicator', () => {
    it.each<[number, string, string]>([
        [5, '▲', '5'],
        [-3, '▼', '3'],
        [0, '=', '0'],
    ])('renders the glyph and the value when the delta is %i', (delta, glyph, value) => {
        const { container } = renderWithProviders(<DeltaIndicator delta={delta} />);

        const glyphElement = container.querySelector('[aria-hidden="true"]');
        expect(glyphElement).toHaveTextContent(glyph);
        // Exact match: a negative delta must show "3", not "-3"
        expect(container).toHaveTextContent(new RegExp(`^${glyph}${value}$`));
    });

    it('renders a dash without glyph when the delta is missing', () => {
        const { container } = renderWithProviders(<DeltaIndicator delta={null} />);

        expect(container).toHaveTextContent(/^–$/);
        expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
    });
});
