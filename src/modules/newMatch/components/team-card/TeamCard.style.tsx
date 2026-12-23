import styled from '@emotion/styled';
import { Flex, Form, Typography } from 'antd';

export const TeamCardWrapper = styled(Flex)`
    padding: var(--ant-padding-sm);
    border-radius: var(--ant-border-radius-lg);
    background-color: var(--ant-color-bg-layout);

    // antd has no size for the error text alone: small, a score error fits the line its field already reserves
    .ant-form-item-explain {
        // Keeps the text clear of the scrollbar of the score row
        padding-top: var(--ant-padding-xxs);
        font-size: var(--ant-font-size-sm);
    }
`;

export const TeamCardTitle = styled(Typography.Title)`
    && {
        margin: 0;
    }
`;

export const TeamCardPlayerFormItem = styled(Form.Item)`
    flex: 1;
    min-width: 0;
`;
