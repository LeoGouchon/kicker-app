import styled from '@emotion/styled';
import { Modal, Typography } from 'antd';

import { AchievementSectionRarityBadge } from '../../AchievementSection.style.tsx';

type RarityProps = { rarityColor: string | null };

export const AchievementDetailBadge = styled(AchievementSectionRarityBadge)`
    width: calc(var(--ant-control-height-lg) * 1.5);
    height: calc(var(--ant-control-height-lg) * 1.5);
    border-radius: var(--ant-border-radius);
    font-size: var(--ant-font-size-heading-3);
`;

// The dialog title is bold: the label under the name is not
export const AchievementDetailLabel = styled(Typography.Text)`
    && {
        font-size: var(--ant-font-size);
        font-weight: normal;
    }
`;

// Same tint as the card, so that the dialog keeps its rarity
export const AchievementDetailPanel = styled('div', {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    display: flex;
    flex-direction: column;
    gap: var(--ant-margin-xs);
    padding: var(--ant-padding-sm) var(--ant-padding);
    border: var(--ant-line-width) solid ${({ rarityColor }) => rarityColor ?? 'var(--ant-color-border-secondary)'};
    border-radius: var(--ant-border-radius-lg);
    background-color: ${({ rarityColor }) =>
        rarityColor
            ? `color-mix(in srgb, ${rarityColor} 8%, var(--ant-color-bg-container))`
            : 'var(--ant-color-fill-quaternary)'};
`;

export const AchievementDetailValue = styled(Typography.Text)`
    && {
        font-size: var(--ant-font-size-heading-3);
        line-height: 1.2;
    }
`;

export const AchievementDetailSubtitle = styled(Typography.Title)`
    && {
        margin: 0;
    }
`;

export const AchievementDetailLevels = styled.ol`
    display: flex;
    flex-direction: column;
    gap: var(--ant-margin-xs);
    margin: 0;
    padding: 0;
    list-style: none;
`;

export const AchievementDetailLevel = styled.li`
    display: flex;
    align-items: center;
    gap: var(--ant-margin-sm);
`;

export const AchievementDetailMarker = styled(AchievementSectionRarityBadge)`
    width: var(--ant-control-height-sm);
    height: var(--ant-control-height-sm);
    font-size: var(--ant-font-size-sm);
`;

type CompactProps = { isCompact: boolean };

// On mobile the dialog already takes almost the whole width: less room around its content. The padding is on the
// container inside the dialog, which antd only reaches through an internal token: hence the .ant-modal-container
// selector
export const AchievementDetailModal = styled(Modal, {
    shouldForwardProp: (prop) => prop !== 'isCompact',
})<CompactProps>`
    ${({ isCompact }) =>
        isCompact &&
        `
            && .ant-modal-container {
                padding: var(--ant-padding);
            }
        `}
`;
