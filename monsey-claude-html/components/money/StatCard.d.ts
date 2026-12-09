/** Compact metric tile (Chi trung bình/ngày, Tiết kiệm được…). */
export interface StatCardProps {
  label: string;
  /** Pre-formatted value or <Amount/>. */
  value: React.ReactNode;
  /** "+12% so với T9" */
  delta?: string;
  trend?: "up" | "down";
  /** Inverted black tile — max one per group. */
  inverse?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export function StatCard(props: StatCardProps): JSX.Element;
