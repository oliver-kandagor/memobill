/** Cumulative / trend line chart. Stepped by default to match the pixel motif. */
export interface LineChartProps {
  series: number[][];
  labels?: string[];
  height?: number;
  /** viewBox width — chart scales to container. */
  width?: number;
  stepped?: boolean;
  /** Legend names per series. */
  names?: string[];
  style?: React.CSSProperties;
}
export function LineChart(props: LineChartProps): JSX.Element;
