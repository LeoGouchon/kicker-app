import { useEffect, useRef } from 'react';

import { ReplacementQuestionWrapper } from './ReplacementQuestion.style.tsx';

/** Takes the focus when the dialog opens. On the cross, where antd puts it, a second Enter would close the question. */
export const ReplacementQuestion = () => {
    const textRef = useRef<HTMLElement>(null);

    useEffect(() => {
        // In a timer: the dialog must first record which element had the focus, to give it back once closed
        const timer = setTimeout(() => textRef.current?.focus());

        return () => clearTimeout(timer);
    }, []);

    return (
        <ReplacementQuestionWrapper ref={textRef} tabIndex={-1}>
            Les joueurs ne sont plus ceux de la partie. Si ce match la remplace, elle sera effacée une fois le match
            enregistré. Sinon, elle reste gardée sur cet appareil.
        </ReplacementQuestionWrapper>
    );
};
