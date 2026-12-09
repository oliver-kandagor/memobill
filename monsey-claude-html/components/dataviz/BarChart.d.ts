/** Monochrome bar chart. Heights snap to 4px. Series separated by solid / dither / hatch, never color. */
export interface BarChartProps {
  data: Array<{ label: string; value?: number; values?: number[] }>;
  height?: number;
  /** Index drawn solid; others dither-50 (single-series only). */
  highlight?: number;
  /** Legend labels for stacked series. */
  series?: string[];
  showAxis?: boolean;
  onSelect?: (index: number) => void;
  style?: React.CSSProperties;
}
export function BarChart(props: BarChartProps): JSX.Element;
