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

// Width of a chosen season, shared with the skeleton: the picker wraps the same way in every state
const PREVIOUS_SEASONS_WIDTH = 241;

type PreviousSeasonOption = { value: string; label: ReactNode };

// Same box whether a season is chosen or not: its title is taller and wider than the placeholder
export const SeasonChoicePreviousSelect = styled(Select<string, PreviousSeasonOption>, {
    shouldForwardProp: (prop) => prop !== 'isMobile' && prop !== 'isSelected',
})<{ isMobile: boolean; isSelected: boolean }>`
    && {
        height: var(--ant-control-height);
        align-items: center;
        ${({ isMobile }) => !isMobile && `min-width: ${PREVIOUS_SEASONS_WIDTH}px;`}
        ${({ isSelected }) => isSelected && 'border-color: var(--ant-color-primary);'}
    }
`;

export const SeasonChoiceCardSkeleton = styled(Skeleton.Button, {
    shouldForwardProp: (prop) => prop !== 'isMobile' && prop !== 'desktopWidth',
})<{ isMobile: boolean; desktopWidth: number }>`
    && {
        ${({ isMobile, desktopWidth }) => !isMobile && `width: ${desktopWidth}px;`}
    }
`;

export const SeasonChoicePreviousSkeleton = styled(Skeleton.Input, {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<{ isMobile: boolean }>`
    && {
        ${({ isMobile }) => !isMobile && `width: ${PREVIOUS_SEASONS_WIDTH}px;`}
    }
`;

// Hidden rather than absent before the loading delay: the space stays reserved
export const SeasonChoiceSkeletonWrapper = styled(FlexFullWidth, {
    shouldForwardProp: (prop) => prop !== 'isVisible',
})<{ isVisible: boolean }>`
    visibility: ${({ isVisible }) => (isVisible ? 'visible' : 'hidden')};
`;
