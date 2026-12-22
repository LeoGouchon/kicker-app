import { css, keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { Typography } from 'antd';

import { FlexFullWidth } from '../../../../App.style.tsx';
import {
    getRowEntranceClassName,
    getRowEntranceDelay,
    ROW_ENTRANCE_COUNT,
    ROW_ENTRANCE_DURATION_MS,
} from './SeasonStats.utils.tsx';

export const SeasonStatsNewText = styled(Typography.Text)`
    && {
        color: var(--ant-color-info);
        white-space: nowrap;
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

export const SeasonStatsWrapper = styled(FlexFullWidth, {
    shouldForwardProp: (prop) => prop !== 'isDimmed',
})<{ isDimmed: boolean }>`
    opacity: ${({ isDimmed }) => (isDimmed ? 0.5 : 1)};
`;

const rowEntrance = keyframes`
    from {
        opacity: 0;
        transform: translateX(-24px);
    }
`;

// Heights measured on the real ranked table (41.4px and 54.7px), so the content lands where its skeleton was
const RANKED_ROW_HEIGHT = 41;
const RANKED_HEADER_HEIGHT = 55;

// Holds the ranked table: the rows carrying an entrance class slide in one after the other
export const SeasonStatsCascade = styled.div`
    /* On a table row, a height is a minimum. antd exposes no token for it. Without it, the header shrinks whenever
       "Dernier matches" fits on one line. */
    .ant-table-thead > tr {
        height: ${RANKED_HEADER_HEIGHT}px;
    }

    @media (prefers-reduced-motion: no-preference) {
        ${Array.from(
            { length: ROW_ENTRANCE_COUNT },
            (_, index) => css`
                .${getRowEntranceClassName(index)} {
                    animation: ${rowEntrance} ${ROW_ENTRANCE_DURATION_MS}ms ease-out ${getRowEntranceDelay(index)}ms
                        backwards;
                }
            `
        )}
    }
`;

// Hidden rather than absent before the loading delay: the space stays reserved
export const SeasonStatsSkeletonWrapper = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isVisible',
})<{ isVisible: boolean }>`
    width: 100%;
    visibility: ${({ isVisible }) => (isVisible ? 'visible' : 'hidden')};
`;

export const SeasonStatsSkeletonTitleText = styled.span`
    color: transparent;
    background-color: var(--ant-color-fill-secondary);
    border-radius: var(--ant-border-radius-sm);
    box-decoration-break: clone;
    user-select: none;
`;

export const SeasonStatsSkeletonHeader = styled.div`
    height: ${RANKED_HEADER_HEIGHT}px;
    background-color: var(--ant-color-fill-quaternary);
    border-bottom: var(--ant-line-width) solid var(--ant-color-border-secondary);
`;

export const SeasonStatsSkeletonRow = styled(FlexFullWidth)`
    height: ${RANKED_ROW_HEIGHT}px;
    align-items: center;
    padding: 0 var(--ant-padding-xs);
    border-bottom: var(--ant-line-width) solid var(--ant-color-border-secondary);
`;
