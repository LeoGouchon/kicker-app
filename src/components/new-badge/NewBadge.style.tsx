import styled from '@emotion/styled';
import { Badge } from 'antd';

// Straddles the top edge of its card, on the left
export const NewBadge = styled(Badge)`
    && {
        position: absolute;
        z-index: 1;
        top: 0;
        left: var(--ant-padding-sm);
        transform: translateY(-50%);
    }

    // antd fills the count with colorError (terracotta = negative only) and has no token for it; the inverted ink
    // fill is kept for the 1st place, so the badge is an ink outline on the container.
    && .ant-badge-count {
        background: var(--ant-color-bg-container);
        color: var(--ant-color-text);
        box-shadow: 0 0 0 var(--ant-line-width) var(--ant-color-text);
    }
`;
