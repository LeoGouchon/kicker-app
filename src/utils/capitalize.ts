export const capitalize = (value?: string | null): string => (value ? value[0].toUpperCase() + value.slice(1) : '');
