import styled from '@emotion/styled';
import { Divider, type DividerProps, Flex, type FlexProps, Select, Skeleton } from 'antd';
import type { ReactNode } from 'react';

import { FlexFullWidth } from '../../../../App.style.tsx';

export const SeasonCardWrapper = styled(Flex)<FlexProps>`
    height: 100%;
    width: fit-content;
    text-wrap: nowrap;

    max-width: 300px;

    h4 {
        margin: 0;
    }
`;

export const StyledDivider = styled(Divider)<DividerProps>`
    margin: 0;
    height: 20px;
`;

// Widths measured on the real picker from the `md` breakpoint up, so it wraps exactly like its skeleton
const ALL_MATCHES_WIDTH = 321;
const CURRENT_SEASON_WIDTH = 327;
const PREVIOUS_SEASONS_WIDTH = 241;

type PreviousSeasonOption = { value: string; label: ReactNode };

// Same box whether a season is chosen or not: its title is taller and wider than the placeholder
export const SeasonChoicePreviousSelect = styled(Select<string, PreviousSeasonOption>)`
    && {
        height: var(--ant-control-height);
        align-items: center;
    }

    @media (min-width: 768px) {
        min-width: ${PREVIOUS_SEASONS_WIDTH}px;
    }
`;

export const SeasonChoiceAllMatchesSkeleton = styled(Skeleton.Button)`
    @media (min-width: 768px) {
        && {
            width: ${ALL_MATCHES_WIDTH}px;
        }
    }
`;

export const SeasonChoiceCurrentSeasonSkeleton = styled(Skeleton.Button)`
    @media (min-width: 768px) {
        && {
            width: ${CURRENT_SEASON_WIDTH}px;
        }
    }
`;

export const SeasonChoicePreviousSkeleton = styled(Skeleton.Input)`
    @media (min-width: 768px) {
        && {
            width: ${PREVIOUS_SEASONS_WIDTH}px;
        }
    }
`;

// Hidden rather than absent before the loading delay: the space stays reserved
export const SeasonChoiceSkeletonWrapper = styled(FlexFullWidth, {
    shouldForwardProp: (prop) => prop !== 'isVisible',
})<{ isVisible: boolean }>`
    visibility: ${({ isVisible }) => (isVisible ? 'visible' : 'hidden')};
`;
