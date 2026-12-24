import styled from '@emotion/styled';
import { Flex } from 'antd';

export const PlayScreenWrapper = styled.div`
    display: grid;
    flex: 1;
    // The teams get the lower half, unless the warnings need more than the upper one
    grid-template-rows: 1fr 1fr;
    gap: var(--ant-margin-xs);
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding-bottom: env(safe-area-inset-bottom);
    // Two quick taps are two goals, not a zoom
    touch-action: manipulation;
`;

export const PlayScreenResult = styled(Flex)`
    margin: auto 0;
    text-align: center;
`;

export const PlayScreenQuestion = styled.strong`
    // Only focused by the page, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;
