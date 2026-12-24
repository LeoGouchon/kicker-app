import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

import { keptLiveMatchStore } from '../hooks/keptLiveMatchStore.ts';

// jsdom has no matchMedia, which antd's responsive hooks (useBreakpoint) rely on
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    }),
});

// jsdom has no ResizeObserver, which antd's Avatar relies on
vi.stubGlobal(
    'ResizeObserver',
    class {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
);

// jsdom has no scrollIntoView, which ScorePicker relies on
Element.prototype.scrollIntoView = () => {};

// Without vitest globals, Testing Library does not clean up automatically
afterEach(() => {
    cleanup();
    // Also drops the copy the store keeps in memory when a test makes the storage fail
    keptLiveMatchStore.clear();
    localStorage.clear();
});
