import styled from '@emotion/styled';
import { Button } from 'antd';

const SLOT_HEIGHT = 44;

export const PlayerSlotWrapper = styled.div`
    position: relative;
`;

type PlayerSlotMainButtonProps = {
    hasPlayer: boolean;
};

export const PlayerSlotMainButton = styled(Button, {
    shouldForwardProp: (prop) => prop !== 'hasPlayer',
})<PlayerSlotMainButtonProps>`
    && {
        width: 100%;
        height: ${SLOT_HEIGHT}px;
        justify-content: flex-start;
        // The name stops where the remove button starts
        padding: 0 ${({ hasPlayer }) => (hasPlayer ? `${SLOT_HEIGHT}px` : 'var(--ant-padding-xs)')} 0
            var(--ant-padding-xs);
    }
`;

export const PlayerSlotName = styled.span`
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

export const PlayerSlotRemoveButton = styled(Button)`
    && {
        position: absolute;
        top: 0;
        right: 0;
        width: ${SLOT_HEIGHT}px;
        height: ${SLOT_HEIGHT}px;
    }

    &&:not(:disabled) {
        color: var(--ant-color-text-secondary);
    }
`;
