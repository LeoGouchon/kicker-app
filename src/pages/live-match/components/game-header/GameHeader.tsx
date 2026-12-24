import { faEllipsis } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Dropdown, type MenuProps } from 'antd';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAbandonLiveMatch } from '../../../../hooks/useAbandonLiveMatch.tsx';
import { ROUTES } from '../../../../routes/constant.ts';
import { canFinishWithScoreOnly } from '../../../../utils/live-match/liveMatch.ts';
import type { KeptLiveMatch } from '../../../../utils/live-match/liveMatch.type.ts';
import { useFinishWithScoreOnly } from '../../hooks/useFinishWithScoreOnly.tsx';
import { GameHeaderMenuLabel, GameHeaderQuitButton, GameHeaderWrapper } from './GameHeader.style.tsx';

type GameHeaderProps = {
    match: KeptLiveMatch;
    isMenuDisabled?: boolean;
    children?: ReactNode;
};

const openDialog =
    (open: () => void): MenuProps['onClick'] =>
    ({ domEvent }) => {
        // Otherwise the same Enter press also clicks the button that the dialog focuses, and closes it
        domEvent.preventDefault();
        open();
    };

export const GameHeader = ({ match, isMenuDisabled = false, children }: GameHeaderProps) => {
    const navigate = useNavigate();
    const abandon = useAbandonLiveMatch();
    const finishWithScoreOnly = useFinishWithScoreOnly();

    const menuItems: MenuProps['items'] = [
        ...(canFinishWithScoreOnly(match)
            ? [
                  {
                      key: 'score-only',
                      label: <GameHeaderMenuLabel>Enregistrer uniquement le score final</GameHeaderMenuLabel>,
                      onClick: openDialog(() => finishWithScoreOnly(match)),
                  },
              ]
            : []),
        {
            key: 'abandon',
            danger: true,
            label: <GameHeaderMenuLabel>Abandonner la partie</GameHeaderMenuLabel>,
            onClick: openDialog(() => abandon(match)),
        },
    ];

    return (
        <GameHeaderWrapper align="center" gap="small">
            <GameHeaderQuitButton onClick={() => void navigate(ROUTES.HOME)}>Quitter</GameHeaderQuitButton>
            {children}
            <Dropdown
                disabled={isMenuDisabled}
                menu={{ items: menuItems }}
                trigger={['click']}
                placement="bottomRight"
                autoFocus
            >
                <Button icon={<FontAwesomeIcon icon={faEllipsis} />} aria-label="Autres actions" aria-haspopup="menu" />
            </Dropdown>
        </GameHeaderWrapper>
    );
};
