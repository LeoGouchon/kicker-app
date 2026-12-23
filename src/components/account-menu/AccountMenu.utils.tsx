import type { UserRole, UserType } from '../../types/User.type.ts';
import { capitalize } from '../../utils/capitalize.ts';

const ROLE_LABELS: Record<UserRole, string> = {
    ADMIN: 'Admin',
    MODERATOR: 'Modérateur',
    USER: 'Utilisateur',
};

export const getAccountName = ({ email, player }: Pick<UserType, 'email' | 'player'>): string =>
    player ? `${capitalize(player.firstname)} ${capitalize(player.lastname)}`.trim() : email;

export const getAccountInitial = (name: string): string => name.slice(0, 1).toUpperCase();

export const getRoleLabel = (role: UserRole): string => ROLE_LABELS[role];
