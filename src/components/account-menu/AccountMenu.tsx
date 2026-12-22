import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { App, Button, Flex, Popover, type PopoverProps } from 'antd';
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
    AccountMenuIdentity,
    AccountMenuName,
    AccountMenuRole,
} from './AccountMenu.style.tsx';
import { getAccountInitial, getAccountName, getRoleLabel } from './AccountMenu.utils.tsx';

type AccountMenuProps = {
    user: UserType;
    isCompact?: boolean;
    placement: PopoverProps['placement'];
};

export const AccountMenu = ({ user, isCompact = false, placement }: AccountMenuProps) => {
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

    const handleOpenPlayer = (playerId: string) => {
        setIsOpen(false);
        void navigate(`${ROUTES.PLAYER}/${playerId}`);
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

    const handleResetElo = () => {
        setIsOpen(false);
        modal.confirm({
            title: 'Recalculer les ELOs ?',
            content: 'Les ELOs et les succès de tous les joueurs seront réévalués.',
            okText: 'Recalculer',
            okButtonProps: { danger: true },
            cancelText: 'Annuler',
            onOk: resetElo,
        });
    };

    const popoverContent = (
        <Flex vertical gap="small">
            {user.email}
            {player && <Button onClick={() => handleOpenPlayer(player.id)}>Voir ma fiche</Button>}
            {isAdmin(user) && (
                <>
                    <Button onClick={handleResetElo}>Recalculer les ELOs</Button>
                    <Button onClick={() => navigate(ROUTES.INVITE)}>Inviter</Button>
                </>
            )}
            <Button onClick={handleLogout} danger>
                Se déconnecter
            </Button>
        </Flex>
    );

    const triggerProps = {
        'aria-label': `Compte de ${name}, ${roleLabel}`,
        'aria-haspopup': 'dialog',
        'aria-expanded': isOpen,
    } as const;
    const avatar = <AccountMenuAvatar shape="square">{getAccountInitial(name)}</AccountMenuAvatar>;

    return (
        <Popover content={popoverContent} placement={placement} trigger="click" open={isOpen} onOpenChange={setIsOpen}>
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
        </Popover>
    );
};
