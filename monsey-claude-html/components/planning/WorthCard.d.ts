/** Home card asking "Có đáng không?" about a recent discretionary purchase. */
export interface WorthCardProps {
  tx: { title: string; note?: string; amount: number; category?: string };
  /** "2 ngày trước" */
  when?: string;
  onRate?: (v: "worth" | "ok" | "waste") => void;
  onSkip?: () => void;
  style?: React.CSSProperties;
}
export function WorthCard(props: WorthCardProps): JSX.Element;
