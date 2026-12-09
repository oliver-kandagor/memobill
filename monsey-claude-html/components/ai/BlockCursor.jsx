import React from "react";

/** Blinking block cursor — the AI typing / waiting signature. steps(1) blink; static under Reduce Motion. */
export function BlockCursor({ width = 8, height = 20, color = "currentColor", blink = true, style }) {
  return <span aria-hidden="true" style={{ display: "inline-block", width, height, background: color, verticalAlign: "text-bottom", animation: blink ? "mn-blink var(--cursor-blink) steps(1, end) infinite" : "none", ...style }} />;
}
