import { type Ref, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import { useMatchDraft } from '../../hooks/useMatchDraft.ts';
import { useOpenLiveMatch } from '../../hooks/useOpenLiveMatch.tsx';
import { ROUTES } from '../../routes/constant.ts';
import type { MatchDraft } from '../../utils/matchEntry.ts';
import { MatchModeHeaderTabs, MatchModeHeaderTitle } from './MatchModeHeader.style.tsx';

const MODES = [
    { key: 'score', label: 'Score final' },
    { key: 'live', label: 'En direct' },
];

type MatchModeHeaderProps = {
    mode: 'score' | 'live';
    // Read when the mode changes, so that the players already chosen follow
    getDraft: () => MatchDraft | undefined;
    titleRef?: Ref<HTMLHeadingElement>;
};

export const MatchModeHeader = ({ mode, getDraft, titleRef }: MatchModeHeaderProps) => {
    const navigate = useNavigate();
    const openLiveMatch = useOpenLiveMatch();
    const isAfterSwitch = !!useMatchDraft();
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // The pressed tab left with the other page and took the focus with it
        if (isAfterSwitch && document.activeElement === document.body) {
            wrapperRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
        }
    }, [isAfterSwitch]);

    const handleChange = (key: string) => {
        const draft = getDraft();
        if (key === 'live') openLiveMatch(draft);
        else void navigate(ROUTES.NEW_MATCH, { state: { draft } });
    };

    return (
        <div ref={wrapperRef}>
            <MatchModeHeaderTitle ref={titleRef} tabIndex={-1} level={2}>
                Nouveau match
            </MatchModeHeaderTitle>
            <MatchModeHeaderTabs activeKey={mode} items={MODES} onChange={handleChange} />
        </div>
    );
};
