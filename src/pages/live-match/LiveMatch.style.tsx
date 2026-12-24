import styled from '@emotion/styled';
import { Button, Flex } from 'antd';

const TOUCH_TARGET_SIZE = 44;

export const LiveMatchAbandonButton = styled(Button)`
    && {
        min-height: ${TOUCH_TARGET_SIZE}px;
    }
`;

export const LiveMatchDialogFooter = styled(Flex)`
    // antd's large size stops at 40px, too small for a finger; the margin it sets between them is lost when they wrap
    && .ant-btn {
        min-height: ${TOUCH_TARGET_SIZE}px;
        margin: 0;
    }
`;
