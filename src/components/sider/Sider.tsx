import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';

import { useAntdTheme } from '../../context/ThemeProvider.tsx';
import { type MenuItem, useGetMenuItemElements } from '../../hooks/useMenuItems.tsx';
import { ROUTES } from '../../routes/constant.ts';
import { Panel } from '../panel/Panel.tsx';
import { SiderAccount } from './components/sider-account/SiderAccount.tsx';
import {
    SiderAccountArea,
    SiderContent,
    SiderMenu,
    SiderMenuArea,
    SiderToggleButton,
    StyledSider,
} from './Sider.style.tsx';

const IS_NAV_LEFT_BAR_OPEN_STORAGE_KEY = 'isNavLeftBarOpen';

export const Sider = () => {
    const [isNavLeftBarOpen, setIsNavLeftBarOpen] = useState(
        () => localStorage.getItem(IS_NAV_LEFT_BAR_OPEN_STORAGE_KEY) === 'true'
    );
    const menuItems: MenuItem[] = useGetMenuItemElements();
    const { isDarkTheme } = useAntdTheme();

    const location = useLocation();

    const selectedKey =
        location.pathname === ROUTES.HOME
            ? ROUTES.HOME
            : location.pathname.startsWith(ROUTES.PUBLIC_NEW_MATCH)
              ? ROUTES.NEW_MATCH
              : menuItems.find((item) => item?.key !== ROUTES.HOME && location.pathname.startsWith(item?.key as string))
                    ?.key;

    const handleToggleNavLeftBar = () => {
        const newIsNavLeftBarOpen = !isNavLeftBarOpen;

        localStorage.setItem(IS_NAV_LEFT_BAR_OPEN_STORAGE_KEY, String(newIsNavLeftBarOpen));
        setIsNavLeftBarOpen(newIsNavLeftBarOpen);
    };

    return (
        <Panel tone="forest">
            <StyledSider
                collapsible
                defaultCollapsed
                collapsedWidth={60}
                trigger={null}
                collapsed={!isNavLeftBarOpen}
                hasBorder={isDarkTheme}
            >
                <SiderToggleButton
                    size="small"
                    shape="circle"
                    icon={<FontAwesomeIcon icon={isNavLeftBarOpen ? faChevronLeft : faChevronRight} size="xs" />}
                    aria-label={isNavLeftBarOpen ? 'Replier le menu' : 'Déplier le menu'}
                    aria-expanded={isNavLeftBarOpen}
                    onClick={handleToggleNavLeftBar}
                />
                <SiderContent>
                    <SiderMenuArea>
                        <SiderMenu
                            selectedKeys={selectedKey ? [selectedKey as string] : []}
                            mode="inline"
                            items={menuItems}
                        />
                    </SiderMenuArea>
                    <SiderAccountArea>
                        <SiderAccount isCollapsed={!isNavLeftBarOpen} />
                    </SiderAccountArea>
                </SiderContent>
            </StyledSider>
        </Panel>
    );
};
