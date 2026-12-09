/**
 * Tháp tài sản — literal pyramid of 81 pixel blocks in 3 tiers; each tier fills with dither as it grows and turns solid when full.
 * @startingPoint section="Wealth" subtitle="Asset pyramid with 3 pixel tiers" viewport="700x320"
 */
export interface WealthPyramidProps {
  /** Bottom → top: Dự phòng, Tích luỹ, Tăng trưởng. */
  tiers: Array<{ label: string; value: number; target: number }>;
  /** Block edge px (multiple of 2). Default 10. */
  block?: number;
  gap?: number;
  selected?: number;
  onSelect?: (tierIndex: number) => void;
  /** Stepped fill-in on mount (off under Reduce Motion). */
  animate?: boolean;
  showLabels?: boolean;
  style?: React.CSSProperties;
}
export function WealthPyramid(props: WealthPyramidProps): JSX.Element;
