import { ConfigProvider } from 'antd';
import { type ReactNode, useMemo } from 'react';

import { useAntdTheme } from '../../context/ThemeProvider.tsx';
import { getPanelThemeConfig, type PanelTone } from '../../utils/theme.ts';

type PanelProps = {
    tone: PanelTone;
    children: ReactNode;
};

/**
 * Recolours a zone with a nested ConfigProvider. Renders no DOM element: only antd components
 * inside it pick up the new tokens, so the zone's root must be an antd component (Card, Layout.Sider, Drawer…).
 */
export const Panel = ({ tone, children }: PanelProps) => {
    const { mode } = useAntdTheme();
    const themeConfig = useMemo(() => getPanelThemeConfig(tone, mode), [tone, mode]);

    return <ConfigProvider theme={themeConfig}>{children}</ConfigProvider>;
};
