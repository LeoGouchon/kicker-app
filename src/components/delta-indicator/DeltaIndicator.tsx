import { Typography } from 'antd';

import { GLYPHS } from '../../constants.tsx';
import { Glyph } from '../glyph/Glyph.tsx';
import { DeltaIndicatorChip } from './DeltaIndicator.style.tsx';

type DeltaIndicatorProps = {
    delta: number | null;
};

export const DeltaIndicator = ({ delta }: DeltaIndicatorProps) => {
    if (delta === null) {
        return <Typography.Text type="secondary">–</Typography.Text>;
    }

    if (delta === 0) {
        return (
            <DeltaIndicatorChip tone="neutral">
                <Glyph glyph={GLYPHS.EQUAL} />0
            </DeltaIndicatorChip>
        );
    }

    return delta > 0 ? (
        <DeltaIndicatorChip tone="positive">
            <Glyph glyph={GLYPHS.UP} />
            {delta}
        </DeltaIndicatorChip>
    ) : (
        <DeltaIndicatorChip tone="negative">
            <Glyph glyph={GLYPHS.DOWN} />
            {-delta}
        </DeltaIndicatorChip>
    );
};
