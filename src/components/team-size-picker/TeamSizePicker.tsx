import { Grid } from 'antd';

import type { TeamSize } from '../../utils/matchEntry.ts';
import { TeamSizePickerSegmented } from './TeamSizePicker.style.tsx';

const { useBreakpoint } = Grid;

type TeamSizePickerProps = {
    value?: TeamSize;
    onChange?: (value: TeamSize) => void;
    // Segmented ignores the disabled state of the form
    disabled?: boolean;
};

export const TeamSizePicker = ({ value, onChange, disabled }: TeamSizePickerProps) => {
    const isMobile = !useBreakpoint().md;

    return (
        <TeamSizePickerSegmented
            aria-label="Nombre de joueurs"
            value={value}
            onChange={onChange}
            disabled={disabled}
            block={isMobile}
            size="large"
            options={[
                { label: '1 contre 1', value: 1 },
                { label: '2 contre 2', value: 2 },
            ]}
        />
    );
};
