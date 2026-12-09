/** Category budget bar with quarter ticks; over-budget switches to hatch + explicit message. */
export interface BudgetBarProps {
  label?: string;
  spent: number;
  limit: number;
  /** End-of-period forecast, drawn as dither. */
  projected?: number;
  /** Bar only. */
  compact?: boolean;
  style?: React.CSSProperties;
}
export function BudgetBar(props: BudgetBarProps): JSX.Element;
