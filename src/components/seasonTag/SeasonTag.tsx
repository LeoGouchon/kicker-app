import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '../../routes/constant.ts';
import { SeasonTagTag } from './SeasonTag.style.tsx';

type SeasonTagProps = {
    date: string;
};

export const SeasonTag = ({ date }: SeasonTagProps) => {
    const navigate = useNavigate();

    const d = new Date(date);
    const year = d.getFullYear();
    const quarter = Math.ceil((d.getMonth() + 1) / 3);

    return (
        <SeasonTagTag
            variant={'outlined'}
            onClick={() => navigate(`${ROUTES.RANKING}/${year}/${quarter}`)}
            icon={<FontAwesomeIcon icon={faArrowUpRightFromSquare} />}
        >
            {` ${year}-${quarter}`}
        </SeasonTagTag>
    );
};
