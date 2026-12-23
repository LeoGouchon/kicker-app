import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test/renderWithProviders.tsx';
import { Sider } from './Sider.tsx';

vi.mock('../../auth/client.ts', () => ({ login: vi.fn(), logout: vi.fn() }));
vi.mock('../../utils/api.ts', () => ({ api: {} }));

describe('Sider', () => {
    it('is open by default', () => {
        renderWithProviders(<Sider />);

        expect(screen.getByRole('button', { name: 'Replier le menu' })).toBeInTheDocument();
    });

    it('stays collapsed once the user has collapsed it', async () => {
        const { user, unmount } = renderWithProviders(<Sider />);

        await user.click(screen.getByRole('button', { name: 'Replier le menu' }));
        unmount();
        renderWithProviders(<Sider />);

        expect(screen.getByRole('button', { name: 'Déplier le menu' })).toBeInTheDocument();
    });
});
