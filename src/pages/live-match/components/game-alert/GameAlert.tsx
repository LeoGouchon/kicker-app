import { Grid } from 'antd';
import type { ReactNode } from 'react';

import { GameAlertWrapper } from './GameAlert.style.tsx';

const { useBreakpoint } = Grid;

type GameAlertProps = {
    type: 'error' | 'info';
    title: string;
    isSolid?: boolean;
    action?: ReactNode;
};

export const GameAlert = ({ type, title, isSolid = false, action }: GameAlertProps) => {
    const isMobile = !useBreakpoint().md;

    return (
        <GameAlertWrapper type={type} showIcon isMobile={isMobile} isSolid={isSolid} title={title} action={action} />
    );
};
