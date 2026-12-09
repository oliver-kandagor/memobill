/** Weekly recap on an inverted surface — the only full black card besides the destructive dialog. */
export interface RecapCardProps {
  week?: string;
  total: number;
  days?: Array<{ label: string; value: number }>;
  top?: Array<{ category: string; value: number; pct: number }>;
  note?: string;
  style?: React.CSSProperties;
}
export function RecapCard(props: RecapCardProps): JSX.Element;
