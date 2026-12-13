// Column count of a CSS grid from its computed grid-template-columns, which lists one size per track
// ("220px 220px 220px"); null when the value is not resolved, as in jsdom
export const countGridColumns = (templateColumns: string): number | null => {
    const tracks = templateColumns.trim().split(/\s+/);

    return tracks.every((track) => /^\d+(\.\d+)?px$/.test(track)) ? tracks.length : null;
};
