import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Grid } from 'antd';

import { ROUTES } from '../../routes/constant.ts';
import { MarqueeText } from '../marquee-text/MarqueeText.tsx';
import { SaveFeedbackAlert, SaveFeedbackHistoryLink } from './SaveFeedback.style.tsx';
import { getSaveOutcomeText, type SaveNotice } from './SaveFeedback.utils.tsx';

const { useBreakpoint } = Grid;

type SaveFeedbackProps = {
    outcome: SaveNotice;
    labels: Map<string, string>;
    onClose: () => void;
};

export const SaveFeedback = ({ outcome, labels, onClose }: SaveFeedbackProps) => {
    const isMobile = !useBreakpoint().md;
    const isSuccess = outcome.type === 'success';
    const text = getSaveOutcomeText(outcome, labels);
    const hasHistoryLink = outcome.type !== 'error' || outcome.cause === 'no-response';

    return (
        <SaveFeedbackAlert
            banner
            isMobile={isMobile}
            type={outcome.type}
            showIcon={!isMobile}
            title={isSuccess && isMobile ? <MarqueeText>{text}</MarqueeText> : text}
            action={hasHistoryLink && <SaveFeedbackHistoryLink to={ROUTES.HISTORY}>Historique</SaveFeedbackHistoryLink>}
            closable={{ 'aria-label': 'Fermer', closeIcon: <FontAwesomeIcon icon={faXmark} />, onClose }}
        />
    );
};
