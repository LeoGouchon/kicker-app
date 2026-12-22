import styled from '@emotion/styled';
import { Flex, Radio } from 'antd';

import { FlexFullWidth } from '../../App.style.tsx';

export const NewMatchTeamPanel = styled(FlexFullWidth)`
    background-color: var(--ant-color-bg-layout);
    border-radius: var(--ant-border-radius-lg);
    padding: 8px;
    flex: 1;
`;

export const NewMatchScoreRadioGroup = styled(Radio.Group)`
    display: flex;
    overflow-x: auto;

    /* Doubled selector outranks antd's own font rules on each score button (.ant-radio-button-wrapper). */
    && .ant-radio-button-wrapper {
        font-family: var(--kicker-font-display);
        font-weight: 700;
        font-variant-numeric: tabular-nums;
    }
`;

export const NewMatchScoreRow = styled(Flex)`
    gap: 8px;
    flex-wrap: wrap;
`;
