/**
 * Single transaction: category tile, title + "note · wallet", signed mono amount, time. Optional swipe actions (Sửa / Xoá).
 * @startingPoint section="Money" subtitle="Transaction rows: income, expense, transfer, swipe" viewport="700x560"
 */
export interface TransactionRowProps {
  category?: "food" | "shopping" | "housing" | "transport" | "entertainment" | "health" | "education" | "bills" | "income" | "transfer" | "savings" | "other";
  /** Defaults to the category's Vietnamese label. */
  title?: string;
  note?: string;
  wallet?: string;
  /** "08:42" — Geist Mono. */
  time?: string;
  amount: number;
  kind?: "income" | "expense" | "transfer";
  /** Non-VND shows a code chip. */
  currency?: string;
  /** Shows paperclip (receipt / screenshot attached). */
  attachment?: boolean;
  swipeable?: boolean;
  /** Docs: render with swipe actions open. */
  revealed?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onClick?: () => void;
  /** Docs: pressed wash. */
  pressed?: boolean;
  style?: React.CSSProperties;
}
export function TransactionRow(props: TransactionRowProps): JSX.Element;
