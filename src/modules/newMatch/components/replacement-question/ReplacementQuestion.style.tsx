import styled from '@emotion/styled';
import { Typography } from 'antd';

export const ReplacementQuestionWrapper = styled(Typography.Text)`
    // Only focused by the dialog, to place the reader: it is not a control
    &:focus {
        outline: none;
    }
`;
