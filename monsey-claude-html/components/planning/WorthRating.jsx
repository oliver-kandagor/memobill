import React from "react";
import { Icon } from "../core/Icon.jsx";

export const WORTH = [
  { value: "worth", label: "Đáng", icon: "mood-happy" },
  { value: "ok", label: "Ổn", icon: "mood-neutral" },
  { value: "waste", label: "Phí", icon: "mood-sad" },
];

/** Đáng · Ổn · Phí — 3-cell rating. Selected cell inverts; never coloured. */
export function WorthRating({ value, onChange, size = "md", style }) {
  return (
    <div role="radiogroup" aria-label="Có đáng không?" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", border: "var(--border-1) solid var(--border-strong)", ...style }}>
      {WORTH.map((w, i) => {
        const on = w.value === value;
        return (
          <button key={w.value} type="button" role="radio" aria-checked={on} onClick={() => onChange && onChange(w.value)}
            style={{ height: size === "sm" ? 44 : 64, display: "flex", flexDirection: size === "sm" ? "row" : "column", alignItems: "center", justifyContent: "center", gap: size === "sm" ? 6 : 4, border: "none", borderLeft: i ? "var(--border-1) solid var(--border-strong)" : "none", background: on ? (w.value === "worth" ? "var(--positive-fill)" : w.value === "waste" ? "var(--negative-fill)" : "var(--bg-inverse)") : "var(--bg-primary)", color: on ? (w.value === "worth" ? "var(--positive-on)" : w.value === "waste" ? "var(--negative-on)" : "var(--text-inverse)") : "var(--text-primary)", font: "var(--type-label)", cursor: "pointer", borderRadius: 0 }}>
            <Icon name={w.icon} />{w.label}
          </button>
        );
      })}
    </div>
  );
}
