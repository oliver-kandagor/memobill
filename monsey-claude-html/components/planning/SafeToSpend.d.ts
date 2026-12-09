/** Daily discretionary allowance = (income − fixed − goals − spent) / days left. */
export interface SafeToSpendProps {
  /** Remaining for today; negative → over. */
  amount: number;
  spentToday?: number;
  daysLeft?: number;
  /** Remaining discretionary pool this period. */
  pool?: number;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export function SafeToSpend(props: SafeToSpendProps): JSX.Element;
