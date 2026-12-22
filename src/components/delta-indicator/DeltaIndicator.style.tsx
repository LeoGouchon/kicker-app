import styled from '@emotion/styled';

type DeltaIndicatorChipProps = {
    tone: 'positive' | 'negative' | 'neutral';
};

export type DeltaTone = DeltaIndicatorChipProps['tone'];

const CHIP_COLORS: Record<DeltaTone, { background: string; color: string }> = {
    positive: { background: 'var(--kicker-positive-bg)', color: 'var(--kicker-positive-on)' },
    negative: { background: 'var(--kicker-negative)', color: 'var(--kicker-negative-on)' },
    neutral: { background: 'transparent', color: 'var(--ant-color-text-secondary)' },
};

// Same paddings for every tone so the first digit lines up from one row to the next
export const DeltaIndicatorChip = styled('span', {
    shouldForwardProp: (prop) => prop !== 'tone',
})<DeltaIndicatorChipProps>`
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 0 6px 0 2px;
    border-radius: var(--ant-border-radius-sm);
    line-height: 1.6;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    background-color: ${({ tone }) => CHIP_COLORS[tone].background};
    color: ${({ tone }) => CHIP_COLORS[tone].color};
`;
