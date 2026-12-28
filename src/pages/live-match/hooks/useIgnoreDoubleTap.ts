import { type MouseEvent, useEffect, useRef } from 'react';

const DOUBLE_TAP_MS = 500;

// The second tap of a double tap that opened this screen lands on its buttons, before anyone could read them
export const useIgnoreDoubleTap = (): ((event: MouseEvent) => void) => {
    const shownAtRef = useRef(0);

    useEffect(() => {
        shownAtRef.current = performance.now();
    }, []);

    return (event) => {
        if (performance.now() - shownAtRef.current >= DOUBLE_TAP_MS) return;

        event.preventDefault();
        event.stopPropagation();
    };
};
