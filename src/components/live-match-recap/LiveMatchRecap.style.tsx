import styled from '@emotion/styled';

export const LiveMatchRecapWrapper = styled.div`
    display: grid;
    // Equal sides, so that the score stays in the middle whatever the names
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: var(--ant-margin-sm);
    padding: var(--ant-padding-sm);
    border-radius: var(--ant-border-radius-lg);
    background-color: var(--ant-color-bg-layout);
    text-align: center;
`;

export const LiveMatchRecapTeam = styled.div`
    display: flex;
    flex-direction: column;
    overflow-wrap: anywhere;
`;

export const LiveMatchRecapScore = styled.strong`
    font-family: var(--kicker-font-display);
    font-size: var(--ant-font-size-heading-4);
    white-space: nowrap;
`;
