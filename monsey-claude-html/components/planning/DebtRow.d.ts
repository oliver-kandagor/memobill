/** Loan/debt row with repayment progress. Outlined avatar = you owe; filled = owed to you. */
export interface DebtRowProps {
  person: string;
  direction?: "lend" | "borrow";
  total: number;
  paid?: number;
  /** "30/11" */
  due?: string;
  note?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export function DebtRow(props: DebtRowProps): JSX.Element;
