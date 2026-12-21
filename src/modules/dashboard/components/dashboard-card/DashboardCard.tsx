import { theme } from 'antd';
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';

import { Panel } from '../../../../components/panel/Panel.tsx';
import type { PanelTone } from '../../../../utils/theme.ts';
import { DashboardCardRoot } from './DashboardCard.style.tsx';

type DashboardCardProps = {
    tone?: PanelTone;
    disabled?: boolean;
    flex?: number;
    onActivate?: () => void;
    children: ReactNode;
};

// Links and buttons inside the card keep their own action instead of activating the card.
const isFromNestedControl = (event: MouseEvent<HTMLDivElement>) =>
    event.target instanceof Element && event.target.closest('a, button') !== null;

/**
 * Dashboard tile. With `onActivate` it behaves as a button (click, Enter, Space); without it, it is a plain card.
 * With `tone`, the card is the root of a recoloured Panel.
 */
export const DashboardCard = ({ tone, disabled = false, flex = 1, onActivate, children }: DashboardCardProps) => {
    // Read outside the Panel: the surrounding theme's primary stays visible against the page around the card.
    const { token } = theme.useToken();
    const isInteractive = onActivate !== undefined;

    const activate = () => {
        if (!disabled) {
            onActivate?.();
        }
    };

    const handleClick = (event: MouseEvent<HTMLDivElement>) => {
        if (!isFromNestedControl(event)) {
            activate();
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) {
            return;
        }
        if (event.key === 'Enter') {
            activate();
        } else if (event.key === ' ') {
            event.preventDefault();
            activate();
        }
    };

    const interactiveProps = isInteractive
        ? {
              role: 'button',
              tabIndex: disabled ? -1 : 0,
              'aria-disabled': disabled,
              onClick: handleClick,
              onKeyDown: handleKeyDown,
          }
        : {};

    const card = (
        <DashboardCardRoot
            flex={flex}
            isDisabled={disabled}
            isInteractive={isInteractive}
            focusColor={token.colorPrimary}
            {...interactiveProps}
        >
            {children}
        </DashboardCardRoot>
    );

    return tone ? <Panel tone={tone}>{card}</Panel> : card;
};
