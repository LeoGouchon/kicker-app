import { Global } from '@emotion/react';
import { App as AntdApp, ConfigProvider } from 'antd';
import { createContext, type ReactNode, useContext, useMemo, useState } from 'react';

import {
    getKickerCssVariables,
    getThemeConfig,
    parseThemeMode,
    SEMANTIC_COMPONENT_CONFIG,
    THEME_MODES,
    type ThemeMode,
} from '../utils/theme.ts';

type ThemeContextType = {
    isDarkTheme: boolean;
    mode: ThemeMode;
    toggleTheme: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextType>({
    isDarkTheme: true,
    mode: THEME_MODES.DARK,
    toggleTheme: () => {},
});

// eslint-disable-next-line react-refresh/only-export-components
export const useAntdTheme = () => useContext(ThemeContext);

type ThemeProviderProps = {
    children: ReactNode;
};

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
    const [mode, setMode] = useState<ThemeMode>(() => parseThemeMode(localStorage.theme));

    const contextValue = useMemo(
        () => ({
            isDarkTheme: mode === THEME_MODES.DARK,
            mode,
            toggleTheme: (newMode: ThemeMode) => {
                setMode(newMode);
                localStorage.theme = newMode;
            },
        }),
        [mode]
    );

    const themeConfig = useMemo(() => getThemeConfig(mode), [mode]);
    // Variables live on :root so that portals (drawer, modal, popover) inherit them too.
    const globalStyles = useMemo(() => ({ ':root': getKickerCssVariables(mode) }), [mode]);

    return (
        <ThemeContext.Provider value={contextValue}>
            <Global styles={globalStyles} />
            <ConfigProvider theme={themeConfig} {...SEMANTIC_COMPONENT_CONFIG}>
                <AntdApp>{children}</AntdApp>
            </ConfigProvider>
        </ThemeContext.Provider>
    );
};
