import styled from '@emotion/styled';
import { Empty, Tag, TreeSelect } from 'antd';

export const SeasonedEloSeriesTag = styled(Tag)`
    margin-inline-end: var(--ant-margin-xxs);
`;

export const SeasonedEloTreeSelect = styled(TreeSelect<string[]>)`
    width: 100%;
    margin-bottom: var(--ant-margin);
`;

export const SeasonedEloEmpty = styled(Empty)`
    margin-top: var(--ant-margin-lg);
`;

export const SeasonedEloChartWrapper = styled.div`
    height: 320px;
`;
