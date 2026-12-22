import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { GLYPHS } from '../../constants.tsx';
import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { Glyph } from './Glyph.tsx';

describe('Glyph', () => {
    it.each(Object.values(GLYPHS))('renders %s hidden from assistive technologies', (glyph) => {
        renderWithProviders(<Glyph glyph={glyph} />);

        expect(screen.getByText(glyph)).toHaveAttribute('aria-hidden', 'true');
    });
});
