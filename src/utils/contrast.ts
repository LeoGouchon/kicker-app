const parseHex = (hex: string): [number, number, number] => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
];

const toLinear = (channel: number): number => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const getRelativeLuminance = (hex: string): number => {
    const [r, g, b] = parseHex(hex).map(toLinear);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2.x contrast ratio between two `#rrggbb` colors, from 1 to 21. */
export const getContrastRatio = (foreground: string, background: string): number => {
    const a = getRelativeLuminance(foreground);
    const b = getRelativeLuminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

/** Linear sRGB interpolation, like `color-mix(in srgb, to ratio, from)`. Ratio is clamped to [0, 1]. */
export const mixHex = (from: string, to: string, ratio: number): string => {
    const t = Math.min(1, Math.max(0, ratio));
    const target = parseHex(to);
    return `#${parseHex(from)
        .map((channel, i) => Math.round(channel + (target[i] - channel) * t).toString(16).padStart(2, '0'))
        .join('')}`;
};
