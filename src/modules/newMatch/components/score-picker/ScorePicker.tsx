import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { Radio } from 'antd';
import { type FocusEvent, useLayoutEffect, useRef, useState } from 'react';

import { type TeamSide, WINNING_SCORE } from '../../../../utils/matchEntry.ts';
import { SCORES } from '../../NewMatch.utils.tsx';
import { ScorePickerCheckIcon, ScorePickerRadioGroup, ScorePickerWrapper } from './ScorePicker.style.tsx';

type ScorePickerProps = {
    team: TeamSide;
    id?: string;
    value?: number;
    onChange?: (score: number) => void;
    'aria-describedby'?: string;
    'aria-invalid'?: 'true';
};

export const ScorePicker = ({
    team,
    id,
    value,
    onChange,
    // Named one by one: a rest would pass on the ref of Form.Item, and the form would focus the group, not the radio
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
}: ScorePickerProps) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [hasHiddenScores, setHasHiddenScores] = useState(false);

    const scrollToWinningScore = () => {
        const wrapper = wrapperRef.current;
        if (wrapper) wrapper.scrollLeft = wrapper.scrollWidth;
    };

    useLayoutEffect(scrollToWinningScore, []);

    useLayoutEffect(() => {
        if (value === undefined) scrollToWinningScore();
    }, [value]);

    // Browsers leave a half hidden score as is when the arrow keys reach it; a tap must not move the row
    const handleFocus = ({ target }: FocusEvent) => {
        if (target.matches(':focus-visible')) target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    return (
        <ScorePickerWrapper
            ref={wrapperRef}
            hasHiddenScores={hasHiddenScores}
            onFocus={handleFocus}
            onScroll={(event) => setHasHiddenScores(event.currentTarget.scrollLeft > 0)}
        >
            <ScorePickerRadioGroup
                aria-label={`Score de l'équipe ${team}`}
                aria-describedby={ariaDescribedBy}
                aria-invalid={ariaInvalid}
                buttonStyle="solid"
                value={value}
                onChange={(event) => onChange?.(event.target.value)}
            >
                {SCORES.map((score) => (
                    // The id receives the focus on error: on the group, it would bring the row back to 0
                    <Radio.Button key={score} id={score === WINNING_SCORE ? id : undefined} value={score}>
                        {score}
                        {score === value && <ScorePickerCheckIcon icon={faCheck} />}
                    </Radio.Button>
                ))}
            </ScorePickerRadioGroup>
        </ScorePickerWrapper>
    );
};
