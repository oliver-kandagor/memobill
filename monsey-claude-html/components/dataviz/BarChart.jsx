import React from "react";
import { formatCompact } from "../money/Amount.jsx";
import { SERIES_FILLS } from "./patterns.js";

/** Vertical bars. Single series: highlighted bar solid, others dither-50. Multi: stacked by pattern. */
export function BarChart({ data = [], height = 160, highlight, series, showAxis = true, onSelect, style }) {
  const totals = data.map((d) => (Array.isArray(d.values) ? d.values.reduce((a, b) => a + b, 0) : d.value));
  const max = Math.max(1, ...totals);
  const ticks = [max, max / 2];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, ...style }}>
      <div style={{ position: "relative", height, display: "flex", alignItems: "flex-end", gap: 8, paddingRight: showAxis ? 36 : 0, borderBottom: "var(--border-1) solid var(--border-strong)" }}>
        {showAxis && ticks.map((t, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, bottom: (t / max) * height - 1, borderTop: "var(--border-1) dashed var(--border-default)", display: "flex", justifyContent: "flex-end" }}>
            <span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)", marginTop: -8, background: "var(--bg-primary)", paddingLeft: 4 }}>{formatCompact(t)}</span>
          </div>
        ))}
        {data.map((d, i) => {
          const vals = Array.isArray(d.values) ? d.values : [d.value];
          const multi = vals.length > 1;
          return (
            <button key={i} type="button" onClick={() => onSelect && onSelect(i)} aria-label={d.label + ": " + formatCompact(totals[i])}
              style={{ flex: 1, minWidth: 0, height: "100%", display: "flex", flexDirection: "column-reverse", padding: 0, background: "none", border: "none", cursor: onSelect ? "pointer" : "default", position: "relative", zIndex: 1 }}>
              {vals.map((v, j) => (
                <span key={j} style={{ height: Math.round(((v / max) * height) / 4) * 4, background: multi ? SERIES_FILLS[j % 4] : highlight == null || highlight === i ? "var(--chart-ink)" : "var(--pattern-dither-50)", boxShadow: multi && j ? "inset 0 1px 0 var(--chart-ink)" : undefined, border: multi && j ? "none" : undefined }} />
              ))}
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, paddingRight: showAxis ? 36 : 0 }}>
        {data.map((d, i) => <span key={i} style={{ flex: 1, textAlign: "center", font: "var(--type-mono-small)", color: highlight === i ? "var(--text-primary)" : "var(--text-secondary)", fontWeight: highlight === i ? 600 : 400 }}>{d.label}</span>)}
      </div>
      {series && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          {series.map((s, j) => <span key={j} style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "var(--type-caption)", color: "var(--text-secondary)" }}><span style={{ width: 12, height: 12, background: SERIES_FILLS[j % 4], border: "var(--border-1) solid var(--chart-ink)", boxSizing: "border-box" }} />{s}</span>)}
        </div>
      )}
    </div>
  );
}
