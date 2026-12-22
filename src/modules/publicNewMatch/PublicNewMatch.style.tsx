import styled from '@emotion/styled';
import { Form } from 'antd';

// Lines of the day's matches, split by a hairline like the history card of the dashboard
export const PublicNewMatchMatchList = styled.div`
    display: flex;
    flex-direction: column;

    > * {
        padding-block: var(--ant-padding-xs);
    }

    > * + * {
        border-top: var(--ant-line-width) solid var(--ant-color-border-secondary);
    }
`;

export const PublicNewMatchCodeFormItem = styled(Form.Item)`
    flex: 1;
`;
