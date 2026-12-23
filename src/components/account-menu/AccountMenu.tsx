import { faChevronRight, faEnvelope, faRightFromBracket, faRotate, faUser } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { App, Dropdown, type DropdownProps, type MenuProps } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useLogout } from '../../hooks/useApiEndPoint/useLogout.ts';
import { useResetElo } from '../../hooks/useApiEndPoint/useStats.ts';
import { ROUTES } from '../../routes/constant.ts';
import type { UserType } from '../../types/User.type.ts';
import { isAdmin } from '../../utils/roles.ts';
import {
    AccountMenuAvatar,
    AccountMenuCardButton,
    AccountMenuCompactButton,
    AccountMenuEmail,
    AccountMenuIdentity,
    AccountMenuName,
    AccountMenuRole,
} from './AccountMenu.style.tsx';
import { getAccountInitial, getAccountName, getRoleLabel } from './AccountMenu.utils.tsx';

type AccountMenuProps = {
    user: UserType;
    isCompact?: boolean;
    placement: DropdownProps['placement'];
    /** Distance [x, y] in pixels between the button and the menu, to clear the bar that holds the button */
    offset: [number, number];
};

export const AccountMenu = ({ user, isCompact = false, placement, offset }: AccountMenuProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const navigate = useNavigate();
    const { message, modal } = App.useApp();
    const logoutMutation = useLogout();
    const resetEloMutation = useResetElo();

    const { player } = user;
    const name = getAccountName(user);
    const roleLabel = getRoleLabel(user.role);

    const handleLogout = () => {
        logoutMutation.mutate(undefined, {
            onSuccess: () => {
                window.location.reload();
            },
        });
    };

    const resetElo = async () => {
        try {
            await resetEloMutation.mutateAsync();
            message.success("Recalcul de l'ELO effectué");
        } catch {
            // Fixed text: hubscore error messages are in English (accepted deviation from ui-feedback.md)
            message.error("Impossible de recalculer l'ELO");
        }
    };

    const handleResetElo: NonNullable<MenuProps['onClick']> = ({ domEvent }) => {
        // Otherwise the same Enter press also clicks the button that the dialog focuses, and closes it
        domEvent.preventDefault();
        modal.confirm({
            title: 'Recalculer les ELOs ?',
            content: 'Les ELOs et les succès de tous les joueurs seront réévalués.',
            okText: 'Recalculer',
            okButtonProps: { danger: true },
            cancelText: 'Annuler',
            onOk: resetElo,
        });
    };

    const menuItems: NonNullable<MenuProps['items']> = [
        { key: 'email', type: 'group', label: <AccountMenuEmail>{user.email}</AccountMenuEmail> },
        ...(player
            ? [
                  {
                      key: 'player',
                      icon: <FontAwesomeIcon icon={faUser} />,
                      label: 'Voir ma fiche',
                      onClick: () => navigate(`${ROUTES.PLAYER}/${player.id}`),
                  },
              ]
            : []),
        ...(isAdmin(user)
            ? [
                  {
                      key: 'reset-elo',
                      icon: <FontAwesomeIcon icon={faRotate} />,
                      label: 'Recalculer les ELOs',
                      onClick: handleResetElo,
                  },
                  {
                      key: 'invite',
                      icon: <FontAwesomeIcon icon={faEnvelope} />,
                      label: 'Inviter',
                      onClick: () => navigate(ROUTES.INVITE),
                  },
              ]
            : []),
        { type: 'divider' },
        {
            key: 'logout',
            icon: <FontAwesomeIcon icon={faRightFromBracket} />,
            label: 'Se déconnecter',
            danger: true,
            onClick: handleLogout,
        },
    ];

    const triggerProps = {
        'aria-label': `Compte de ${name}, ${roleLabel}`,
        'aria-haspopup': 'menu',
        'aria-expanded': isOpen,
    } as const;
    const avatar = <AccountMenuAvatar shape="square">{getAccountInitial(name)}</AccountMenuAvatar>;

    return (
        <Dropdown
            menu={{ items: menuItems }}
            placement={placement}
            align={{ offset }}
            trigger={['click']}
            autoFocus
            open={isOpen}
            onOpenChange={setIsOpen}
        >
            {isCompact ? (
                <AccountMenuCompactButton {...triggerProps}>{avatar}</AccountMenuCompactButton>
            ) : (
                <AccountMenuCardButton {...triggerProps}>
                    {avatar}
                    <AccountMenuIdentity vertical>
                        <AccountMenuName>{name}</AccountMenuName>
                        <AccountMenuRole>{roleLabel}</AccountMenuRole>
                    </AccountMenuIdentity>
                    <FontAwesomeIcon icon={faChevronRight} />
                </AccountMenuCardButton>
            )}
        </Dropdown>
    );
};
