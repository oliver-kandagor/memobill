/**
 * Confirmation of what the AI parsed. Tap the amount to edit inline; tap a field row to open its picker.
 * @startingPoint section="AI" subtitle="AI confirmation card — single, multi, uncertain" viewport="700x620"
 */
export interface ParsedTx {
  amount: number;
  kind?: "income" | "expense" | "transfer";
  category?: string;
  title?: string;
  wallet?: string;
  currency?: string;
  /** "14/10/2026" */
  date?: string;
  note?: string;
}
export interface AIConfirmCardProps {
  transactions: ParsedTx[];
  source?: "text" | "voice" | "receipt" | "screenshot";
  /** Present → "AI không chắc chắn" variant; Lưu disabled until an option is picked. */
  question?: string;
  options?: string[];
  onAnswer?: (option: string) => void;
  onSave?: (items: ParsedTx[]) => void;
  onEdit?: () => void;
  /** Field row tapped → open the matching bottom-sheet picker. */
  onField?: (field: "category" | "wallet" | "date" | "note" | "item", index: number) => void;
  saving?: boolean;
  style?: React.CSSProperties;
}
export function AIConfirmCard(props: AIConfirmCardProps): JSX.Element;
