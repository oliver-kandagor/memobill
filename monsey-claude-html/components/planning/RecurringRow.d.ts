/** Recurring payment / bill reminder row. AI-detected variant has Xác nhận / Không phải. */
export interface RecurringRowProps {
  name: string;
  category?: string;
  amount: number;
  cadence?: string;
  /** Days until due. ≤3 → emphasised frame. */
  dueIn?: number;
  detected?: boolean;
  paid?: boolean;
  onConfirm?: () => void;
  onDismiss?: () => void;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export function RecurringRow(props: RecurringRowProps): JSX.Element;
