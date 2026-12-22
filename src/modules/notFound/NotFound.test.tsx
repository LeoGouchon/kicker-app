import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { FONT_DISPLAY } from '../../utils/theme.ts';
import { NotFound } from './NotFound.tsx';

describe('NotFound', () => {
    it('shows the 404 without the default antd illustration and its blue', () => {
        const { container } = renderWithProviders(<NotFound />);

        expect(screen.getByText('404')).toBeInTheDocument();
        expect(container.querySelector('.ant-result-image')).not.toBeInTheDocument();
        expect(container.querySelector('[fill="#1677ff"]')).not.toBeInTheDocument();
    });

    it('writes its title in the display font, like the other headings', () => {
        renderWithProviders(<NotFound />);

        expect(screen.getByText('404')).toHaveStyle({ fontFamily: FONT_DISPLAY });
    });
});
