import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MarqueeText } from './MarqueeText.tsx';

describe('MarqueeText', () => {
    it('hides the second copy of the text from screen readers', () => {
        render(<MarqueeText>Enregistré</MarqueeText>);

        expect(screen.getAllByText('Enregistré')).toHaveLength(2);
        expect(screen.getAllByText('Enregistré', { ignore: '[aria-hidden="true"]' })).toHaveLength(1);
    });
});
