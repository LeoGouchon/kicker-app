import styled from '@emotion/styled';
import { Button, Flex } from 'antd';

const TOUCH_TARGET_SIZE = 44;

export const GameHeaderWrapper = styled(Flex)`
    && .ant-btn {
        min-width: ${TOUCH_TARGET_SIZE}px;
        height: ${TOUCH_TARGET_SIZE}px;
    }
`;

export const GameHeaderQuitButton = styled(Button)`
    margin-inline-end: auto;
`;

export const GameHeaderMenuLabel = styled.span`
    display: flex;
    align-items: center;
    min-height: ${TOUCH_TARGET_SIZE}px;
`;
