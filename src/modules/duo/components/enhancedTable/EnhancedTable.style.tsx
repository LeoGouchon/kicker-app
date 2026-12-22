import styled from '@emotion/styled';

export const EnhancedTableCard = styled.div`
    width: 100%;

    .ant-table-cell.kicker-stat-column-even {
        background-color: color-mix(in srgb, var(--ant-color-bg-container), var(--ant-color-text) 1.5%);
    }

    .ant-table-tbody > tr.ant-table-row:hover > .ant-table-cell.kicker-stat-column-even {
        background-color: var(--ant-color-fill-alter);
    }
`;
