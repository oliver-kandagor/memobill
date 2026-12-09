/**
 * Premium paywall: inverted header, feature list, plan radio cards, trial CTA, full renewal terms and "Khôi phục giao dịch mua".
 * @startingPoint section="Premium" subtitle="Monsey Pro paywall" viewport="420x720"
 */
export interface PaywallCardProps {
  plans?: Array<{ id: string; name: string; price: number; per: string; note?: string }>;
  features?: string[];
  trialDays?: number;
  onSubscribe?: (planId: string) => void;
  onRestore?: () => void;
  onClose?: () => void;
  style?: React.CSSProperties;
}
export function PaywallCard(props: PaywallCardProps): JSX.Element;
