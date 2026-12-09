/** AI chat message. User messages invert (black); assistant messages are outlined with a "Monsey AI" byline. */
export interface ChatBubbleProps {
  from?: "user" | "assistant";
  children?: React.ReactNode;
  /** "08:42" */
  time?: string;
  /** Append blinking block cursor (streaming / thinking). */
  typing?: boolean;
  style?: React.CSSProperties;
}
export function ChatBubble(props: ChatBubbleProps): JSX.Element;
