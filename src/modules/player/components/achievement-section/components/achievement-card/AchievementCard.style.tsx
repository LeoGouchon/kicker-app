import styled from '@emotion/styled';
import { Card, Flex, Tag, Typography } from 'antd';

import type { AchievementMedal } from '../../AchievementSection.utils.tsx';

type AchievementCardWrapperProps = { levelRatio: number };

// Share of the primary colour, from the first level to the maximum level
const getPrimaryShare = (levelRatio: number, first: number, max: number) =>
    Math.round(first + (max - first) * levelRatio);

const getLevelColors = ({ levelRatio }: AchievementCardWrapperProps) =>
    levelRatio === 0
        ? 'background-color: var(--ant-color-fill-quaternary);'
        : `
            border-color: color-mix(in srgb, var(--ant-color-primary) ${getPrimaryShare(levelRatio, 25, 100)}%, var(--ant-color-border-secondary));
            background-color: color-mix(in srgb, var(--ant-color-primary) ${getPrimaryShare(levelRatio, 4, 20)}%, var(--ant-color-bg-container));
        `;

export const AchievementCardWrapper = styled(Card, {
    shouldForwardProp: (prop) => prop !== 'levelRatio',
})<AchievementCardWrapperProps>`
    height: 100%;
    cursor: pointer;

    && {
        ${getLevelColors}
    }

    &:focus-visible {
        outline: var(--ant-line-width-focus) solid var(--ant-color-primary);
        outline-offset: 1px;
    }
`;

type AchievementCardIconTagProps = { medal: AchievementMedal | null; isObtained: boolean };

const getIconBackground = ({ medal, isObtained }: AchievementCardIconTagProps) => {
    if (!isObtained) return 'var(--ant-color-fill-tertiary)';
    return medal ? `var(--kicker-tag-${medal}-bg)` : 'var(--ant-color-primary-bg)';
};

const getIconColor = ({ medal, isObtained }: AchievementCardIconTagProps) => {
    if (!isObtained) return 'var(--ant-color-text-quaternary)';
    return medal ? `var(--kicker-tag-${medal}-color)` : 'var(--ant-color-primary)';
};

// A Tag, because the --kicker-tag-* medal colours are only defined on Tag elements
export const AchievementCardIconTag = styled(Tag, {
    shouldForwardProp: (prop) => prop !== 'medal' && prop !== 'isObtained',
})<AchievementCardIconTagProps>`
    && {
        display: flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        width: var(--ant-control-height);
        height: var(--ant-control-height);
        margin: 0;
        border: none;
        font-size: var(--ant-font-size-lg);
        background-color: ${getIconBackground};
        color: ${getIconColor};
    }
`;

// Name and label read as one heading
export const AchievementCardHeading = styled(Typography.Text)`
    && {
        line-height: 1.3;
    }
`;

export const AchievementCardContent = styled(Flex)`
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
`;
