import React from "react";
import { Amount, formatCompact } from "../money/Amount.jsx";
import { CATEGORIES } from "../core/CategoryIcon.jsx";

/** Inverted weekly recap: pixel total, 7-day block chart, top categories. */
export function RecapCard({ week = "Tuần 41 · 06–12/10", total = 0, days = [], top = [], note, style }) {
  const max = Math.max(1, ...days.map((d) => d.value));
  const ROWS = 10;
  return (
    <div style={{ background: "var(--bg-inverse)", color: "var(--text-inverse)", padding: 16, display: "flex", flexDirection: "column", gap: 16, ...style }}>
      <div style={{ display: "flex", justifyContent: "space-between", font: "var(--type-mono-small)" }}><span>TỔNG KẾT TUẦN</span><span>{week}</span></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ font: "var(--type-body-small)" }}>Bạn đã chi</span>
        <Amount value={total} size="m" />
        {note && <span style={{ font: "var(--type-body-small)", textWrap: "pretty" }}>{note}</span>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(" + (days.length || 7) + ", 1fr)", gap: 8, alignItems: "end" }}>
        {days.map((d, i) => {
          const n = Math.max(1, Math.round((d.value / max) * ROWS));
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{ display: "flex", flexDirection: "column-reverse", gap: 2, width: "100%" }}>
                {Array.from({ length: n }).map((_, j) => <span key={j} style={{ height: 4, background: "var(--text-inverse)" }} />)}
              </div>
              <span style={{ font: "var(--type-mono-small)" }}>{d.label}</span>
            </div>
          );
        })}
      </div>
      {top.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", borderTop: "var(--border-1) solid var(--text-inverse)" }}>
          {top.map((t, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 32, font: "var(--type-body-small)" }}>
              <span>{(CATEGORIES[t.category] || CATEGORIES.other).label}</span>
              <span style={{ font: "var(--type-mono-small)", fontVariantNumeric: "var(--numeric)" }}>{formatCompact(t.value)} · {t.pct}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
