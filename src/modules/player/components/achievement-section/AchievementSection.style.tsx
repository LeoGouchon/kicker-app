import styled from '@emotion/styled';
import { Typography } from 'antd';

type RarityProps = { rarityColor: string | null };

// Square in the colour of a level on the rarity scale, muted at level 0; each use sets its size
export const AchievementSectionRarityBadge = styled('span', {
    shouldForwardProp: (prop) => prop !== 'rarityColor',
})<RarityProps>`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    border-radius: var(--ant-border-radius-sm);
    color: ${({ rarityColor }) => rarityColor ?? 'var(--ant-color-text-quaternary)'};
    background-color: ${({ rarityColor }) =>
        rarityColor
            ? `color-mix(in srgb, ${rarityColor} 15%, var(--ant-color-bg-container))`
            : 'var(--ant-color-fill-tertiary)'};
`;

export const AchievementSectionWrapper = styled.section`
    display: flex;
    flex-direction: column;
    gap: var(--ant-margin-sm);
`;

export const AchievementSectionTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }
`;

type CompactProps = { isCompact: boolean };

// Compact rows on one column under the md breakpoint (768 px); above it, as many cards per row as the width allows
export const AchievementSectionGrid = styled('div', {
    shouldForwardProp: (prop) => prop !== 'isCompact',
})<CompactProps>`
    display: grid;
    grid-template-columns: ${({ isCompact }) => (isCompact ? '1fr' : 'repeat(auto-fill, minmax(220px, 1fr))')};
    gap: var(--ant-margin-sm);
`;
