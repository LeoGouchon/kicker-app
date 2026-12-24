import { useLocation } from 'react-router-dom';

import type { MatchDraft } from '../utils/matchEntry.ts';

/** Players chosen in the other way of entering a match, when the page was opened by its tab. */
export const useMatchDraft = (): MatchDraft | undefined =>
    (useLocation().state as { draft?: MatchDraft } | null)?.draft;
