import { faRightToBracket } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, theme, Tooltip } from 'antd';

import { login } from '../../../../auth/client.ts';
import { useAntdTheme } from '../../../../context/ThemeProvider.tsx';
import { useUser } from '../../../../context/UserContext.tsx';
import { AccountMenuSkeleton } from '../../../account-menu/AccountMenu.skeleton.tsx';
import { AccountMenu } from '../../../account-menu/AccountMenu.tsx';

type SiderAccountProps = {
    isCollapsed: boolean;
};

export const SiderAccount = ({ isCollapsed }: SiderAccountProps) => {
    const { user, authState } = useUser();
    const { isDarkTheme } = useAntdTheme();
    const { token } = theme.useToken();

    // From the button to the sider's edges: the account area's padding, plus the border the sider has in dark mode
    const siderInset = token.paddingXS + (isDarkTheme ? token.lineWidth : 0);

    if (authState === 'initializing') return <AccountMenuSkeleton isCompact={isCollapsed} />;
    if (user)
        return (
            <AccountMenu
                user={user}
                isCompact={isCollapsed}
                placement="rightBottom"
                offset={[siderInset + token.marginXS, siderInset]}
            />
        );

    return (
        <Tooltip title={isCollapsed && 'Se connecter'} placement="right">
            <Button
                block
                icon={<FontAwesomeIcon icon={faRightToBracket} />}
                aria-label="Se connecter"
                onClick={() => void login()}
            >
                {!isCollapsed && 'Se connecter'}
            </Button>
        </Tooltip>
    );
};
