import styled from '@emotion/styled';
import { Typography } from 'antd';

export const SeasonStatsNewText = styled(Typography.Text)`
    && {
        color: var(--ant-color-info);
    }
`;

export const SeasonStatsBlurredEloText = styled(Typography.Text)`
    && {
        font-family: var(--kicker-font-display);
        font-variant-numeric: tabular-nums;
    }

    filter: blur(3px);
    pointer-events: none;
    user-select: none;
`;

type SeasonStatsResultChipProps = {
    isWin: boolean;
    /** 0 for the latest match, 1 for the one before… */
    age: number;
};

// Opacity lost per older match, down to a floor: older results melt into the row background. Accepted below 4.5:1 for
// the letters of old results (user request); the latest stays opaque and each chip keeps its accessible label.
const OPACITY_STEP = 0.15;
const OPACITY_FLOOR = 0.4;

export const SeasonStatsResultChip = styled('span', {
    shouldForwardProp: (prop) => prop !== 'isWin' && prop !== 'age',
})<SeasonStatsResultChipProps>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    border-radius: var(--ant-border-radius-sm);
    font-family: var(--kicker-font-display);
    font-size: 12px;
    font-weight: 700;
    line-height: 18px;
    background-color: ${({ isWin }) => (isWin ? 'var(--kicker-positive-bg)' : 'var(--kicker-negative)')};
    color: ${({ isWin }) => (isWin ? 'var(--kicker-positive-on)' : 'var(--kicker-negative-on)')};
    opacity: ${({ age }) => Math.max(OPACITY_FLOOR, 1 - OPACITY_STEP * age)};
    /* The latest match is ringed in ink, with a container-coloured gap */
    box-shadow: ${({ age }) =>
        age === 0
            ? '0 0 0 var(--ant-line-width) var(--ant-color-bg-container), 0 0 0 calc(2 * var(--ant-line-width)) var(--ant-color-text)'
            : 'none'};
`;

export const SeasonStatsEloText = styled.span`
    font-family: var(--kicker-font-display);
    font-variant-numeric: tabular-nums;
`;
