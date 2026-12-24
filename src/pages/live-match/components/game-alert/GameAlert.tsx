import { Grid } from 'antd';

import { GameAlertWrapper } from './GameAlert.style.tsx';

const { useBreakpoint } = Grid;

type GameAlertProps = {
    type: 'error' | 'info';
    title: string;
    isSolid?: boolean;
};

export const GameAlert = ({ type, title, isSolid = false }: GameAlertProps) => {
    const isMobile = !useBreakpoint().md;

    return <GameAlertWrapper type={type} showIcon isMobile={isMobile} isSolid={isSolid} title={title} />;
};
