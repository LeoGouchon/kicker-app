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

// One column under the md breakpoint (768 px), more as the width allows
export const AchievementSectionGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--ant-margin-sm);
`;
