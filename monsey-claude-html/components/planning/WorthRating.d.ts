export const WORTH: Array<{ value: "worth" | "ok" | "waste"; label: string; icon: string }>;
/** "Có đáng không?" rating control — Đáng / Ổn / Phí. */
export interface WorthRatingProps {
  value?: "worth" | "ok" | "waste";
  onChange?: (v: "worth" | "ok" | "waste") => void;
  /** sm = 44px single-line (transaction detail); md = 64px stacked (cards). */
  size?: "sm" | "md";
  style?: React.CSSProperties;
}
export function WorthRating(props: WorthRatingProps): JSX.Element;
