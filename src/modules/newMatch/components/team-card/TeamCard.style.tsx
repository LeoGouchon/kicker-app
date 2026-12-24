import styled from '@emotion/styled';
import { Flex, Form, Typography } from 'antd';

export const TeamCardWrapper = styled(Flex)`
    padding: var(--ant-padding);
    border-radius: var(--ant-border-radius-lg);
    background-color: var(--ant-color-bg-layout);

    // Smallest phones: the names need the width more
    @media (max-width: 359px) {
        padding: var(--ant-padding-sm);
    }

    // The gaps space the fields: antd's own margin would leave more room inside a card than between the two
    && .ant-form-item {
        margin-bottom: 0;
    }

    // antd has no size for the error text alone: small, a score error fits on one line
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
