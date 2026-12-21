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
};

export const SeasonStatsResultChip = styled('span', {
    shouldForwardProp: (prop) => prop !== 'isWin',
})<SeasonStatsResultChipProps>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 2px;
    border-radius: var(--ant-border-radius-sm);
    line-height: 1.6;
    background-color: ${({ isWin }) => (isWin ? 'var(--kicker-positive-bg)' : 'var(--kicker-negative)')};
    color: ${({ isWin }) => (isWin ? 'var(--kicker-positive-on)' : 'var(--kicker-negative-on)')};
`;

export const SeasonStatsEloText = styled.span`
    font-family: var(--kicker-font-display);
    font-variant-numeric: tabular-nums;
`;
