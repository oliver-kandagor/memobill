import React from "react";
import { BlockCursor } from "./BlockCursor.jsx";

/** Square-cornered chat bubble. user → inverted, right. assistant → outlined, left. */
export function ChatBubble({ from = "assistant", children, time, typing, style }) {
  const user = from === "user";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: user ? "flex-end" : "flex-start", gap: 4, ...style }}>
      {!user && <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)", display: "inline-flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, background: "var(--text-primary)" }} />Monsey AI</span>}
      <div style={{
        maxWidth: "82%", padding: "10px 14px", boxSizing: "border-box", font: "var(--type-body)", textWrap: "pretty",
        background: user ? "var(--bg-inverse)" : "var(--bg-primary)", color: user ? "var(--text-inverse)" : "var(--text-primary)",
        border: "var(--border-1) solid " + (user ? "var(--bg-inverse)" : "var(--border-default)"),
      }}>
        {children}{typing && <BlockCursor height={18} style={{ marginLeft: children ? 2 : 0 }} />}
      </div>
      {time && <span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}>{time}</span>}
    </div>
  );
}
