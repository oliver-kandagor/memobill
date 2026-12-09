/** Holding row: sổ tiết kiệm, vàng SJC / nhẫn 9999, cổ phiếu, quỹ, crypto, ví. Gain/loss via sign + weight + trend icon. */
export interface AssetRowProps {
  kind?: "cash" | "bank" | "ewallet" | "savings" | "gold" | "stock" | "fund" | "crypto" | "other";
  name: string;
  /** "5,8%/năm · đáo hạn 12/03/2027" or "2 lượng × 8.420.000 ₫/chỉ" */
  sub?: string;
  value: number;
  change?: number;
  changePct?: number;
  /** Live price feed simulation (ticks + flash). */
  live?: boolean;
  currency?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export function AssetRow(props: AssetRowProps): JSX.Element;
