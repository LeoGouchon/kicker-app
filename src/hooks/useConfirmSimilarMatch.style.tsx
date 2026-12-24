import styled from '@emotion/styled';
import { Flex } from 'antd';

export const SimilarMatchDialogFooter = styled(Flex)`
    // antd's large size stops at 40px, too small for a finger; the margin it sets between them is lost when they wrap
    && .ant-btn {
        min-height: 44px;
        margin: 0;
    }
`;
