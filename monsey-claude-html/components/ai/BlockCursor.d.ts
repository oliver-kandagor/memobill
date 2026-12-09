/** Solid blinking block (not a thin caret). Use for AI listening/typing and focused AI input. */
export interface BlockCursorProps {
  width?: number;
  height?: number;
  color?: string;
  blink?: boolean;
  style?: React.CSSProperties;
}
export function BlockCursor(props: BlockCursorProps): JSX.Element;
