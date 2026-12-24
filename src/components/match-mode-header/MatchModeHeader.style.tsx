import styled from '@emotion/styled';
import { Tabs, Typography } from 'antd';

const TOUCH_TARGET_SIZE = 44;

export const MatchModeHeaderTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }

    // Only focused by the page, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;

export const MatchModeHeaderTabs = styled(Tabs)`
    && .ant-tabs-nav {
        margin: 0;
    }

    && .ant-tabs-tab {
        min-height: ${TOUCH_TARGET_SIZE}px;
        padding: 0;
    }
`;
