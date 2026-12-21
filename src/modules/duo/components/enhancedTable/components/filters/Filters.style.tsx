import styled from '@emotion/styled';
import { Flex, Select } from 'antd';

import type { MetricKey } from '../../EnhancedTable.types.ts';

export const FiltersWrapper = styled(Flex)`
    background-color: var(--ant-color-bg-layout);
    padding: 8px;
    border-radius: var(--ant-border-radius-lg);
`;

type FiltersSelectProps = {
    isMobile: boolean;
};

const shouldForwardProp = (prop: string) => prop !== 'isMobile';

export const FiltersPlayerSelect = styled(Select<string>, { shouldForwardProp })<FiltersSelectProps>`
    width: ${({ isMobile }) => (isMobile ? '100%' : '280px')};
`;

export const FiltersMetricSelect = styled(Select<MetricKey[], { label: string; value: MetricKey }>, {
    shouldForwardProp,
})<FiltersSelectProps>`
    width: ${({ isMobile }) => (isMobile ? '100%' : '360px')};
`;
