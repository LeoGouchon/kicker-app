import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Grid } from 'antd';

import { ROUTES } from '../../../../routes/constant.ts';
import { formatMatchSummary } from '../../NewMatch.utils.tsx';
import {
    SaveFeedbackAlert,
    SaveFeedbackHistoryLink,
    SaveFeedbackMarquee,
    SaveFeedbackMarqueeText,
    SaveFeedbackMarqueeTrack,
} from './SaveFeedback.style.tsx';
import { SAVE_FAILURE_MESSAGES, type SaveOutcome } from './SaveFeedback.utils.tsx';

const { useBreakpoint } = Grid;

type SaveFeedbackProps = {
    outcome: SaveOutcome;
    labels: Map<string, string>;
    onClose: () => void;
};

export const SaveFeedback = ({ outcome, labels, onClose }: SaveFeedbackProps) => {
    const isMobile = !useBreakpoint().md;
    const isSuccess = outcome.type === 'success';
    const text = isSuccess
        ? `Enregistré - ${formatMatchSummary(outcome.match, labels)}`
        : SAVE_FAILURE_MESSAGES[outcome.cause];
    const hasHistoryLink = isSuccess || outcome.cause === 'no-response';

    return (
        <SaveFeedbackAlert
            banner
            isMobile={isMobile}
            type={outcome.type}
            showIcon={!isMobile}
            title={
                isSuccess && isMobile ? (
                    <SaveFeedbackMarquee>
                        <SaveFeedbackMarqueeTrack>
                            <SaveFeedbackMarqueeText>{text}</SaveFeedbackMarqueeText>
                            <SaveFeedbackMarqueeText aria-hidden="true">{text}</SaveFeedbackMarqueeText>
                        </SaveFeedbackMarqueeTrack>
                    </SaveFeedbackMarquee>
                ) : (
                    text
                )
            }
            action={hasHistoryLink && <SaveFeedbackHistoryLink to={ROUTES.HISTORY}>Historique</SaveFeedbackHistoryLink>}
            closable={{ 'aria-label': 'Fermer', closeIcon: <FontAwesomeIcon icon={faXmark} />, onClose }}
        />
    );
};
