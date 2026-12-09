export function formatMoney(value: number, currency?: string, opts?: { sign?: boolean; locale?: string }): string;
export function formatCompact(value: number): string;
/** Money figure with Monsey rules: VND "12.864.000 ₫", explicit +/− signs, income bold / expense regular. Display sizes use Geist Pixel; mono sizes use tabular Geist Mono. */
export interface AmountProps {
  value: number;
  /** ISO code. Default "VND". */
  currency?: string;
  /** income → "+" & bold · expense → "−" & regular · transfer/neutral → no forced sign. */
  kind?: "income" | "expense" | "transfer" | "neutral";
  /** Display (pixel): xl 56 · l 40 · m 32 · s 24. Lists: mono-l 20 · mono 16 · mono-small 12. Default mono. */
  size?: "xl" | "l" | "m" | "s" | "mono-l" | "mono" | "mono-small";
  /** 12,9tr / 350k — charts and tight spaces only. */
  compact?: boolean;
  /** Privacy mask (•••). */
  hidden?: boolean;
  /** Tick from previous value in 8 steps (250ms). Off under Reduce Motion. */
  animate?: boolean;
  align?: "left" | "right";
  style?: React.CSSProperties;
}
export function Amount(props: AmountProps): JSX.Element;
