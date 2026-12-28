import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useWakeLock } from './useWakeLock.ts';

const buildLock = () => {
    const lock = {
        released: false,
        release: vi.fn(async () => {
            lock.released = true;
        }),
    };

    return lock;
};

const request = vi.fn();

const setWakeLock = (value: unknown) => Object.defineProperty(navigator, 'wakeLock', { configurable: true, value });

const renderWakeLock = async (isActive = true) => {
    const hook = renderHook((props: { isActive: boolean }) => useWakeLock(props.isActive), {
        initialProps: { isActive },
    });
    await act(async () => undefined);

    return hook;
};

const showTab = () => act(async () => document.dispatchEvent(new Event('visibilitychange')));

describe('useWakeLock', () => {
    beforeEach(() => {
        request.mockReset();
        setWakeLock({ request });
    });

    afterEach(() => {
        Reflect.deleteProperty(navigator, 'wakeLock');
        vi.restoreAllMocks();
    });

    it('asks for the screen only while active', async () => {
        const lock = buildLock();
        request.mockResolvedValue(lock);
        const { rerender } = await renderWakeLock(false);
        expect(request).not.toHaveBeenCalled();

        rerender({ isActive: true });
        await act(async () => undefined);
        expect(request).toHaveBeenCalledExactlyOnceWith('screen');
        expect(lock.release).not.toHaveBeenCalled();

        rerender({ isActive: false });
        expect(lock.release).toHaveBeenCalledOnce();
    });

    it('releases the screen on unmount', async () => {
        const lock = buildLock();
        request.mockResolvedValue(lock);
        const { unmount } = await renderWakeLock();

        unmount();
        await showTab();

        expect(lock.release).toHaveBeenCalledOnce();
        expect(request).toHaveBeenCalledOnce();
    });

    it('releases at once a lock obtained after the unmount', async () => {
        const lock = buildLock();
        let resolve: (obtained: typeof lock) => void = () => undefined;
        request.mockReturnValue(new Promise((settle) => (resolve = settle)));
        const { unmount } = await renderWakeLock();

        unmount();
        expect(lock.release).not.toHaveBeenCalled();
        await act(async () => resolve(lock));

        expect(lock.release).toHaveBeenCalledOnce();
    });

    it('asks again when the tab is back', async () => {
        const firstLock = buildLock();
        const secondLock = buildLock();
        request.mockResolvedValueOnce(firstLock).mockResolvedValueOnce(secondLock);
        const { unmount } = await renderWakeLock();

        const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
        // What the browser does by itself
        firstLock.released = true;
        await showTab();
        expect(request).toHaveBeenCalledOnce();

        visibility.mockReturnValue('visible');
        await showTab();
        expect(request).toHaveBeenCalledTimes(2);

        unmount();
        expect(secondLock.release).toHaveBeenCalledOnce();
    });

    it.each([
        ['refused', { request: () => Promise.reject(new Error('refused')) }],
        ['unknown to the browser', undefined],
    ])('ignores a lock %s', async (_, wakeLock) => {
        setWakeLock(wakeLock);

        const { unmount } = await renderWakeLock();

        expect(() => unmount()).not.toThrow();
    });
});
