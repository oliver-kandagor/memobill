/** Voice level meter built from 4×4 blocks; symmetric columns, 100ms stepped refresh. */
export interface PixelWaveformProps {
  bars?: number;
  /** Max blocks per column (each 4px + 2px gap). Default 6. */
  rows?: number;
  active?: boolean;
  /** 0–1 input level. */
  level?: number;
  color?: string;
  style?: React.CSSProperties;
}
export function PixelWaveform(props: PixelWaveformProps): JSX.Element;
