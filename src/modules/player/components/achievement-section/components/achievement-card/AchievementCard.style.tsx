import styled from '@emotion/styled';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Card, Flex, Typography } from 'antd';

type RarityProps = { rarityColor: string | null };

export const AchievementCardWrapper = styled(Card, {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    height: 100%;
    cursor: pointer;

    && {
        position: relative;
        /* Keeps the background icon above the card background and below the text */
        isolation: isolate;
        overflow: hidden;
        ${({ rarityColor }) =>
            rarityColor
                ? `
                    border-color: ${rarityColor};
                    background-color: color-mix(in srgb, ${rarityColor} 8%, var(--ant-color-bg-container));
                `
                : 'background-color: var(--ant-color-fill-quaternary);'}
    }

    &:focus-visible {
        outline: var(--ant-line-width-focus) solid var(--ant-color-primary);
        outline-offset: 1px;
    }
`;

// Background icon in the top-left corner, a quarter of it cut by the card edge, behind the text
export const AchievementCardIcon = styled(FontAwesomeIcon, {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    && {
        position: absolute;
        z-index: -1;
        top: calc(var(--ant-control-height) * -0.5);
        left: calc(var(--ant-control-height) * -0.5);
        height: calc(var(--ant-control-height) * 2);
        font-size: calc(var(--ant-control-height) * 2);
        color: ${({ rarityColor }) => rarityColor ?? 'var(--ant-color-text-quaternary)'};
        opacity: 0.25;
    }
`;

// Name and label read as one heading
export const AchievementCardHeading = styled(Typography.Text)`
    && {
        line-height: 1.3;
    }
`;

export const AchievementCardContent = styled(Flex)`
    min-width: 0;
    overflow-wrap: anywhere;
`;
