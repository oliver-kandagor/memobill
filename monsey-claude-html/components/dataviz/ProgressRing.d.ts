/** Savings-goal progress as a ring of 4×8 ticks (no smooth arcs). */
export interface ProgressRingProps {
  /** 0–1 */
  value: number;
  size?: number;
  segments?: number;
  /** Center text; defaults to percent. Pixel font at ≥120px. */
  label?: string;
  sublabel?: string;
  style?: React.CSSProperties;
}
export function ProgressRing(props: ProgressRingProps): JSX.Element;
