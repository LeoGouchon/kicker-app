import type { GlyphChar } from '../../constants.tsx';
import { GlyphWrapper } from './Glyph.style.tsx';

type GlyphProps = {
    glyph: GlyphChar;
};

// Decorative symbol: the meaning is always carried by a text next to it
export const Glyph = ({ glyph }: GlyphProps) => <GlyphWrapper aria-hidden="true">{glyph}</GlyphWrapper>;
