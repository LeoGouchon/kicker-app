import { render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { PageAlertContext } from '../../context/PageAlertContext.ts';
import { PageAlert } from './PageAlert.tsx';

const Layout = () => {
    const [slot, setSlot] = useState<HTMLElement | null>(null);

    return (
        <PageAlertContext.Provider value={slot}>
            <div ref={setSlot} data-testid="slot" />
            <main>
                <PageAlert>Enregistré</PageAlert>
            </main>
        </PageAlertContext.Provider>
    );
};

describe('PageAlert', () => {
    it('shows its content in the slot of the layout, out of the page', () => {
        render(<Layout />);

        expect(screen.getByTestId('slot')).toHaveTextContent('Enregistré');
        expect(screen.getByRole('main')).toBeEmptyDOMElement();
    });

    it('shows its content in place without a slot', () => {
        render(<PageAlert>Enregistré</PageAlert>);

        expect(screen.getByText('Enregistré')).toBeInTheDocument();
    });
});
