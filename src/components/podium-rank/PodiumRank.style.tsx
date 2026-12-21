import styled from '@emotion/styled';

import { PODIUM_TONES, type PodiumTone } from '../../constants.tsx';

export type PodiumBoundary = 'top' | 'bottom';

type PodiumRankBoxProps = {
    tone: PodiumTone;
    boundary?: PodiumBoundary;
};

const INK = 'var(--ant-color-text)';

const BOUNDARY_COLORS: Record<PodiumBoundary, string> = {
    top: 'var(--kicker-positive)',
    bottom: 'var(--kicker-negative)',
};

// Dashed rather than dotted: at 1px, dots blur into a thin solid line and the 3rd place looks like the 2nd
const getToneStyle = ({ tone, boundary }: PodiumRankBoxProps) => {
    switch (tone) {
        case PODIUM_TONES.FIRST:
            return `background-color: ${INK}; border-color: ${INK}; color: var(--ant-color-bg-container);`;
        case PODIUM_TONES.SECOND:
            return `border-color: ${INK};`;
        case PODIUM_TONES.THIRD:
            return `border-style: dashed; border-color: ${INK};`;
        default:
            return boundary ? `border-color: ${BOUNDARY_COLORS[boundary]};` : '';
    }
};

// Same box for every tone (transparent border included) so the digits line up from one row to the next
export const PodiumRankBox = styled('span', {
    shouldForwardProp: (prop) => prop !== 'tone' && prop !== 'boundary',
})<PodiumRankBoxProps>`
    display: inline-block;
    box-sizing: border-box;
    min-width: 3.4em;
    padding: 0 4px;
    border: 1px solid transparent;
    border-radius: var(--ant-border-radius-sm);
    font-family: var(--kicker-font-display);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1.6;
    text-align: center;
    white-space: nowrap;
    color: var(--ant-color-text);
    ${getToneStyle}
`;

export const PodiumRankBoundaryLabel = styled.span`
    margin-left: 6px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ant-color-text-secondary);
`;
