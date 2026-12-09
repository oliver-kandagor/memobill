/**
 * The AI entry bar: type, speak or snap. Pinned above the tab bar on Home.
 * @startingPoint section="AI" subtitle="AI input bar — idle, listening, processing, error" viewport="700x420"
 */
export interface AIInputBarProps {
  state?: "idle" | "focused" | "listening" | "processing" | "error";
  value?: string;
  onChange?: (v: string) => void;
  onSubmit?: (v: string) => void;
  onMic?: () => void;
  onCamera?: () => void;
  /** Finish listening / cancel processing. */
  onStop?: () => void;
  onRetry?: () => void;
  placeholder?: string;
  /** Shown while processing (speech transcript or OCR summary). */
  transcript?: string;
  error?: string;
  style?: React.CSSProperties;
}
export function AIInputBar(props: AIInputBarProps): JSX.Element;
