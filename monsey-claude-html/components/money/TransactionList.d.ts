/** Day-grouped transaction list; headers stick while scrolling. */
export interface TransactionListProps {
  groups: Array<{ label: string; total?: number; items: Array<Record<string, any>> }>;
  swipeable?: boolean;
  /** Enables internal scroll (sticky headers need a scroll container). */
  maxHeight?: number | string;
  onSelect?: (tx: Record<string, any>) => void;
  style?: React.CSSProperties;
}
export function TransactionList(props: TransactionListProps): JSX.Element;
