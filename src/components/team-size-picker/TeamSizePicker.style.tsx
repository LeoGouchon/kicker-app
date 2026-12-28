import styled from '@emotion/styled';
import { Segmented } from 'antd';

import type { TeamSize } from '../../utils/matchEntry.ts';

const TOUCH_TARGET_SIZE = 44;

export const TeamSizePickerSegmented = styled(Segmented<TeamSize>)`
    align-self: flex-start;

    &&.ant-segmented-block {
        align-self: stretch;
    }

    // antd's large size stops at 36px, too small for a finger
    && .ant-segmented-item-label {
        min-height: ${TOUCH_TARGET_SIZE}px;
        line-height: ${TOUCH_TARGET_SIZE}px;
    }

    // antd greys it out as on a plain background: unreadable on the yellow in dark mode
    && .ant-segmented-item-selected.ant-segmented-item-disabled {
        color: var(--ant-segmented-item-selected-color);
    }
`;
