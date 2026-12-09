/** Home hero: period stepper, display-xl pixel balance (ticks on change), Thu/Chi split. */
export interface BalanceHeaderProps {
  label?: string;
  balance: number;
  income?: number;
  expense?: number;
  /** "Tháng 10, 2026" */
  period?: string;
  onPrev?: () => void;
  /** Omit to disable (current period). */
  onNext?: () => void;
  hidden?: boolean;
  onToggleHidden?: () => void;
  animate?: boolean;
  style?: React.CSSProperties;
}
export function BalanceHeader(props: BalanceHeaderProps): JSX.Element;
