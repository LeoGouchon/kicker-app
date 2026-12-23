import { type ReactNode, useContext } from 'react';
import { createPortal } from 'react-dom';

import { PageAlertContext } from '../../context/PageAlertContext.ts';

type PageAlertProps = {
    children: ReactNode;
};

/** Shows its content between the header and the content of the page, or in place on a page without that layout. */
export const PageAlert = ({ children }: PageAlertProps) => {
    const slot = useContext(PageAlertContext);

    return slot ? createPortal(children, slot) : children;
};
