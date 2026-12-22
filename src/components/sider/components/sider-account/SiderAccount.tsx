import { faRightToBracket } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Tooltip } from 'antd';

import { login } from '../../../../auth/client.ts';
import { useUser } from '../../../../context/UserContext.tsx';
import { AccountMenuSkeleton } from '../../../account-menu/AccountMenu.skeleton.tsx';
import { AccountMenu } from '../../../account-menu/AccountMenu.tsx';

type SiderAccountProps = {
    isCollapsed: boolean;
};

export const SiderAccount = ({ isCollapsed }: SiderAccountProps) => {
    const { user, authState } = useUser();

    if (authState === 'initializing') return <AccountMenuSkeleton isCompact={isCollapsed} />;
    if (user) return <AccountMenu user={user} isCompact={isCollapsed} placement="rightBottom" />;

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
