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
    /* minmax(0, 1fr) and not 1fr: the uncut lines of a compact row would otherwise widen the column past the screen */
    /* At most three cards per row: a column is never narrower than a third of the row (minus the two gaps) */
    grid-template-columns: ${({ isCompact }) =>
        isCompact
            ? 'minmax(0, 1fr)'
            : 'repeat(auto-fill, minmax(max(220px, calc((100% - 2 * var(--ant-margin-sm)) / 3)), 1fr))'};
    gap: var(--ant-margin-sm);
`;
