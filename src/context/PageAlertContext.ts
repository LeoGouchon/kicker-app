import { createContext } from 'react';

// Element of the layout, between the header and the content, that receives the alerts of the page
export const PageAlertContext = createContext<HTMLElement | null>(null);
