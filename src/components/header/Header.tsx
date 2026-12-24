import { faBars } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Drawer, Tag, theme } from 'antd';
import useBreakpoint from 'antd/es/grid/hooks/useBreakpoint';
import { useState } from 'react';

import { FlexFullWidth } from '../../App.style.tsx';
import { login } from '../../auth/client.ts';
import { useUser } from '../../context/UserContext.tsx';
import { type MenuItem, useGetMenuItemElements } from '../../hooks/useMenuItems.tsx';
import { isDev } from '../../utils/envChoice.ts';
import { getMenuPath } from '../../utils/menuPath.ts';
import { AccountMenuSkeleton } from '../account-menu/AccountMenu.skeleton.tsx';
import { AccountMenu } from '../account-menu/AccountMenu.tsx';
import { Panel } from '../panel/Panel.tsx';
import { ThemeSwitcher } from './components/themeSwitcher/ThemeSwitcher.tsx';
import { StyledHeader, StyledMenu } from './Header.style.tsx';

export const Header = () => {
    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const menuItems: MenuItem[] = useGetMenuItemElements();

    const { user, authState } = useUser();
    const { token } = theme.useToken();

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const headerBar = (
        <StyledHeader ismobile={isMobile}>
            {!isMobile && <Tag>{isDev ? 'Dev mode' : 'Current live!'}</Tag>}
            <FlexFullWidth gap={'middle'} align="center" justify={'space-between'}>
                <ThemeSwitcher />
                {isMobile && authState === 'initializing' && <AccountMenuSkeleton isCompact />}
                {isMobile && user && (
                    <AccountMenu user={user} isCompact placement="bottom" offset={[0, token.margin]} />
                )}
                {!user && authState !== 'initializing' && (
                    <Button type="link" size={'small'} onClick={() => void login()}>
                        Se connecter
                    </Button>
                )}
                {isMobile && (
                    <Button
                        type="text"
                        icon={<FontAwesomeIcon icon={faBars} />}
                        onClick={() => setIsDrawerOpen(true)}
                    />
                )}
            </FlexFullWidth>
        </StyledHeader>
    );

    if (!isMobile) return headerBar;

    // Without the side menu, the header takes over its forest surface.
    return (
        <Panel tone="forest">
            {headerBar}
            <Drawer open={isDrawerOpen} onClose={() => setIsDrawerOpen(false)}>
                <StyledMenu
                    selectedKeys={[getMenuPath(location.pathname)]}
                    mode="inline"
                    items={menuItems}
                    onClick={() => setIsDrawerOpen(false)}
                />
            </Drawer>
        </Panel>
    );
};
