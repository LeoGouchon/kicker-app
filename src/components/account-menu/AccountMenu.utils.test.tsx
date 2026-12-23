import { describe, expect, it } from 'vitest';

import { UserRole, type UserType } from '../../types/User.type.ts';
import { getAccountInitial, getAccountName, getRoleLabel } from './AccountMenu.utils.tsx';

const EMAIL = 'user@example.com';

const buildPlayer = (lastname?: string): UserType['player'] => ({
    id: 'player-1',
    firstname: 'léo',
    lastname,
    playerTeams: [],
});

describe('getAccountName', () => {
    it.each<[string, UserType['player'], string]>([
        ['a player with a last name', buildPlayer('gouchon'), 'Léo Gouchon'],
        ['a player without a last name', buildPlayer(), 'Léo'],
        ['no linked player', undefined, EMAIL],
    ])('returns the expected name for %s', (_, player, expected) => {
        expect(getAccountName({ email: EMAIL, player })).toBe(expected);
    });
});

describe('getAccountInitial', () => {
    it.each([
        ['Léo Gouchon', 'L'],
        [EMAIL, 'U'],
    ])('returns the uppercase first letter of %s', (name, expected) => {
        expect(getAccountInitial(name)).toBe(expected);
    });
});

describe('getRoleLabel', () => {
    it.each<[UserRole, string]>([
        [UserRole.Admin, 'Admin'],
        [UserRole.Moderator, 'Modérateur'],
        [UserRole.User, 'Utilisateur'],
    ])('returns the French label of %s', (role, expected) => {
        expect(getRoleLabel(role)).toBe(expected);
    });
});
