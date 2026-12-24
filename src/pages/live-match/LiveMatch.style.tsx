import styled from '@emotion/styled';
import { Button } from 'antd';

const TOUCH_TARGET_SIZE = 44;

export const LiveMatchAbandonButton = styled(Button)`
    && {
        min-height: ${TOUCH_TARGET_SIZE}px;
    }
`;
