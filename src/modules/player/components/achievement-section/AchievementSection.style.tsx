import styled from '@emotion/styled';
import { Typography } from 'antd';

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
