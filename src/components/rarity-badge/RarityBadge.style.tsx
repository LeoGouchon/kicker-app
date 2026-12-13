import styled from '@emotion/styled';

type RarityProps = { rarityColor: string | null };

// Square in the colour of a level on the rarity scale, muted at level 0; each use sets its size
export const RarityBadge = styled('span', {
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
