import styled from '@emotion/styled';
import { Card, Flex, Tag } from 'antd';

import type { AchievementMedal } from '../../AchievementSection.utils.tsx';

type AchievementCardWrapperProps = { isObtained: boolean };

export const AchievementCardWrapper = styled(Card, {
    shouldForwardProp: (prop) => prop !== 'isObtained',
})<AchievementCardWrapperProps>`
    height: 100%;
    cursor: pointer;
    ${({ isObtained }) => (isObtained ? '' : 'background-color: var(--ant-color-fill-quaternary);')}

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

export const AchievementCardContent = styled(Flex)`
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
`;
