/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    build: {
        // Fonts are always served as files, even the small symbol subset (only fetched when its unicode-range is used)
        assetsInlineLimit: (filePath) => (filePath.endsWith('.woff2') ? false : undefined),
    },
    test: {
        environment: 'jsdom',
        include: ['src/**/*.test.{ts,tsx}', 'middleware.test.ts'],
        setupFiles: ['./src/test/setup.ts'],
        // Fixed time zone so date-based tests do not depend on the machine
        env: { TZ: 'UTC' },
        // Rendering a whole page takes up to 3 s, and several times that when the suite keeps the machine busy
        testTimeout: 15_000,
    },
});
