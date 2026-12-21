import styled from '@emotion/styled';
import { Card, Flex, Statistic } from 'antd';

type PlayerColumnProps = {
    isMobile: boolean;
};

export const SmallCardStat = styled(Card)`
    flex: 1;
    min-width: 200px;
`;

export const VerticalCardStats = styled(Card)`
    min-width: 200px;
    width: 100%;
`;

export const PlayerMainColumn = styled(Flex, {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<PlayerColumnProps>`
    flex: ${({ isMobile }) => (isMobile ? 1 : 3)};
    min-width: ${({ isMobile }) => (isMobile ? 0 : 'auto')};
`;

export const PlayerSideColumn = styled(Flex, {
    shouldForwardProp: (prop) => prop !== 'isMobile',
})<PlayerColumnProps>`
    flex: 1;
    min-width: ${({ isMobile }) => (isMobile ? 0 : 'auto')};
`;

export const PlayerStatColumn = styled(Statistic)`
    flex: 1;
`;
