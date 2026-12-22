import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button } from 'antd';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '../../routes/constant.ts';
import { Footer } from '../footer/Footer.tsx';
import { ThemeSwitcher } from '../header/components/themeSwitcher/ThemeSwitcher.tsx';
import { Panel } from '../panel/Panel.tsx';
import {
    FullscreenPageBackdrop,
    FullscreenPageBackdropIllustration,
    FullscreenPageContent,
    FullscreenPageFooter,
    FullscreenPageForm,
    FullscreenPageHeader,
    FullscreenPageWrapper,
} from './FullscreenPage.style.tsx';

type FullscreenPageProps = {
    children: ReactNode;
};

export const FullscreenPage = ({ children }: FullscreenPageProps) => {
    const navigate = useNavigate();

    return (
        <FullscreenPageWrapper>
            <Panel tone="forest">
                <FullscreenPageBackdrop variant="borderless">
                    {/* Foosball table seen from above: outline, halfway line, centre circle and the two goals */}
                    <FullscreenPageBackdropIllustration
                        viewBox="0 0 80 120"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1}
                        aria-hidden="true"
                        focusable="false"
                    >
                        <rect x="4" y="10" width="72" height="100" rx="3" vectorEffect="non-scaling-stroke" />
                        <line x1="4" y1="60" x2="76" y2="60" vectorEffect="non-scaling-stroke" />
                        <circle cx="40" cy="60" r="10" vectorEffect="non-scaling-stroke" />
                        <rect x="28" y="6" width="24" height="4" vectorEffect="non-scaling-stroke" />
                        <rect x="28" y="110" width="24" height="4" vectorEffect="non-scaling-stroke" />
                    </FullscreenPageBackdropIllustration>
                </FullscreenPageBackdrop>
            </Panel>
            <FullscreenPageContent align="center" justify="center" vertical>
                <FullscreenPageHeader align="end" justify="space-between">
                    <Button
                        type="link"
                        variant="link"
                        color="default"
                        icon={<FontAwesomeIcon icon={faArrowLeft} />}
                        onClick={() => navigate(ROUTES.HOME)}
                    >
                        Retour
                    </Button>
                    <ThemeSwitcher />
                </FullscreenPageHeader>
                <FullscreenPageForm>{children}</FullscreenPageForm>
                <FullscreenPageFooter align="end">
                    <Footer />
                </FullscreenPageFooter>
            </FullscreenPageContent>
        </FullscreenPageWrapper>
    );
};
