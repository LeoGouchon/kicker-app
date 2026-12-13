import { useLayoutEffect, useState } from 'react';

import { countGridColumns } from '../../../utils/gridColumns.ts';

// Column count of a CSS grid, measured before paint and again on each resize; null until measured or when the
// browser does not resolve the tracks
export const useGridColumnCount = (grid: HTMLElement | null): number | null => {
    const [columnCount, setColumnCount] = useState<number | null>(null);

    useLayoutEffect(() => {
        if (!grid) return undefined;

        const measure = () => setColumnCount(countGridColumns(getComputedStyle(grid).gridTemplateColumns));
        measure();
        if (typeof ResizeObserver === 'undefined') return undefined;

        const observer = new ResizeObserver(measure);
        observer.observe(grid);

        return () => observer.disconnect();
    }, [grid]);

    return columnCount;
};
