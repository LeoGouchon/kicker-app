import { faBars } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Drawer, Tag } from 'antd';
import useBreakpoint from 'antd/es/grid/hooks/useBreakpoint';
import { useContext, useState } from 'react';

import { FlexFullWidth } from '../../App.style.tsx';
import { login } from '../../auth/client.ts';
import { UserContext } from '../../context/UserContext.tsx';
import { type MenuItem, useGetMenuItemElements } from '../../hooks/useMenuItems.tsx';
import { isDev } from '../../utils/envChoice.ts';
import { Panel } from '../panel/Panel.tsx';
import { Logged } from './components/logged/Logged.tsx';
import { ThemeSwitcher } from './components/themeSwitcher/ThemeSwitcher.tsx';
import { StyledHeader, StyledMenu } from './Header.style.tsx';

export const Header = () => {
    const screens = useBreakpoint();
    const isMobile = !screens.md;

    const menuItems: MenuItem[] = useGetMenuItemElements();

    const { user } = useContext(UserContext);

    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    return (
        <>
            <StyledHeader ismobile={isMobile}>
                {!isMobile && <Tag>{isDev ? 'Dev mode' : 'Current live!'}</Tag>}
                <FlexFullWidth gap={'middle'} justify={'space-between'}>
                    <ThemeSwitcher />
                    {user ? (
                        <Logged />
                    ) : (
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
            {isMobile && (
                <Panel tone="forest">
                    <Drawer open={isDrawerOpen} onClose={() => setIsDrawerOpen(false)}>
                        <StyledMenu
                            selectedKeys={[location.pathname]}
                            mode="inline"
                            items={menuItems}
                            onClick={() => setIsDrawerOpen(false)}
                        />
                    </Drawer>
                </Panel>
            )}
        </>
    );
};
