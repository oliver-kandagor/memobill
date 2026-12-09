/**
 * "Hoá đơn pixel" share card — thermal-receipt recap of a week, month or year (Wrap). Renders on white paper in both themes.
 * @startingPoint section="Share" subtitle="Pixel receipt share card" viewport="700x620"
 */
export interface PixelReceiptProps {
  title?: string;
  period?: string;
  items?: Array<{ category?: string; label?: string; value: number }>;
  total?: number;
  /** Percent split from "Có đáng không?" */
  worth?: { worth: number; ok: number; waste: number };
  footer?: string;
  user?: string;
  width?: number;
  style?: React.CSSProperties;
}
export function PixelReceipt(props: PixelReceiptProps): JSX.Element;
