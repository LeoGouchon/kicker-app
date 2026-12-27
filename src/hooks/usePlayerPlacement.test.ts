import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { MatchDraft } from '../utils/matchEntry.ts';
import { usePlayerPlacement } from './usePlayerPlacement.ts';

const buildForm = (initialValues: MatchDraft) => {
    let values = initialValues;

    return {
        getFieldsValue: () => values,
        setFieldValue: (name: keyof MatchDraft, value: unknown) => {
            values = { ...values, [name]: value };
        },
    };
};

describe('usePlayerPlacement', () => {
    it('moves to the other team when the form has just switched to 1 vs 1', () => {
        const form = buildForm({ teamSize: 2 });
        const { result } = renderHook(() => usePlayerPlacement(form));
        act(() => result.current.openSlot('playerA1'));

        // Without a new render, as when the watched values are late
        form.setFieldValue('teamSize', 1);
        act(() => result.current.selectPlayer('lea'));

        expect(result.current.activeSlot).toBe('playerB1');
        expect(result.current.isPanelOpen).toBe(true);
    });

    it('closes the panel after the second player of a 1 vs 1', () => {
        const form = buildForm({ teamSize: 2 });
        const { result } = renderHook(() => usePlayerPlacement(form));
        act(() => result.current.openSlot('playerA1'));

        form.setFieldValue('teamSize', 1);
        act(() => result.current.selectPlayer('lea'));
        act(() => result.current.selectPlayer('tom'));

        expect(form.getFieldsValue()).toEqual({ teamSize: 1, playerA1: 'lea', playerB1: 'tom' });
        expect(result.current.isPanelOpen).toBe(false);
    });
});
