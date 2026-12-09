/** Waitlist item for "Hỏi trước khi mua" — live mono countdown + cost in hours of work. */
export interface WaitItemProps {
  name: string;
  price: number;
  /** Net hourly income used for the "giờ làm việc" conversion. */
  hourlyRate?: number;
  /** Epoch ms when the cooling-off ends. */
  endsAt?: number;
  /** Cooling-off length (24 · 48 · 168). */
  totalHours?: number;
  image?: string;
  /** "Shopee", "Tiki"… */
  source?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export function WaitItem(props: WaitItemProps): JSX.Element;
