import React, { useEffect, useState } from "react";
import { formatCompact } from "../money/Amount.jsx";

const ROWS = 9;
const TIER_ROWS = [[6, 7, 8], [3, 4, 5], [0, 1, 2]]; // bottom → top

/** Tháp tài sản: 81 pixel blocks in 3 tiers (Dự phòng · Tích luỹ · Tăng trưởng).
 * Empty = track; filling = dither-50; full tier = solid. Fills bottom-up, left→right. */
export function WealthPyramid({ tiers = [], block = 10, gap = 2, selected, onSelect, animate = true, showLabels = true, style }) {
  const [t, setT] = useState(animate ? 0 : 1);
  useEffect(() => {
    if (!animate) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setT(1); return; }
    let i = 0; const id = setInterval(() => { i++; setT(i / 8); if (i >= 8) clearInterval(id); }, 40);
    return () => clearInterval(id);
  }, [animate]);
  const unit = block + gap;
  const tierOf = (r) => TIER_ROWS.findIndex((rows) => rows.includes(r));
  const fills = TIER_ROWS.map((rows, ti) => {
    const tier = tiers[ti] || {};
    const total = rows.reduce((s, r) => s + 2 * r + 1, 0);
    const p = tier.target ? Math.min(1, (tier.value || 0) / tier.target) : 0;
    return { total, on: Math.round(p * total * t), full: p >= 1, p };
  });
  const order = TIER_ROWS.map((rows) => { const m = {}; let k = 0; [...rows].reverse().forEach((r) => { for (let c = 0; c < 2 * r + 1; c++) m[r + ":" + c] = k++; }); return m; });
  return (
    <div data-tower="" style={{ display: "flex", alignItems: "flex-end", gap: 16, ...style }}>
      <div role="img" aria-label={"Tháp tài sản: " + tiers.map((x, i) => x.label + " " + Math.round(fills[i].p * 100) + "%").join(", ")} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap, flex: "none" }}>
        {Array.from({ length: ROWS }).map((_, r) => {
          const ti = tierOf(r);
          const f = fills[ti];
          const dim = selected != null && selected !== ti;
          return (
            <div key={r} onClick={() => onSelect && onSelect(ti)} style={{ display: "flex", gap, cursor: onSelect ? "pointer" : "default", marginTop: r && TIER_ROWS.some((rows) => rows[0] === r) ? gap * 2 : 0 }}>
              {Array.from({ length: 2 * r + 1 }).map((_, c) => {
                const idx = order[ti][r + ":" + c];
                const on = idx < f.on;
                return <span key={c} style={{ width: block, height: block, boxSizing: "border-box", background: on ? (f.full && t >= 1 ? "var(--positive-signal)" : "var(--pattern-dither-50)") : "var(--chart-track)", boxShadow: on && f.full && t >= 1 ? "0 0 var(--led-glow) var(--positive-signal)" : "none", outline: on && !f.full ? "1px solid var(--chart-ink)" : "none", outlineOffset: -1, opacity: dim ? 0.35 : 1 }} />;
              })}
            </div>
          );
        })}
      </div>
      {showLabels && (
        <div style={{ display: "flex", flexDirection: "column-reverse", gap: gap * 3, flex: 1, minWidth: 0 }}>
          {tiers.map((tier, ti) => (
            <button key={ti} type="button" onClick={() => onSelect && onSelect(ti)} style={{ height: unit * 3 - gap, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 8px", background: "none", border: "none", borderLeft: (selected === ti ? "var(--border-2)" : "var(--border-1)") + " solid " + (selected === ti ? "var(--border-strong)" : "var(--border-default)"), textAlign: "left", color: "var(--text-primary)", cursor: onSelect ? "pointer" : "default", minWidth: 0 }}>
              <span style={{ font: "var(--type-label)", whiteSpace: "nowrap" }}>{tier.label}{fills[ti].full ? <span style={{ color: "var(--positive-text)" }}> ✓ Đầy</span> : ""}</span>
              <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>{formatCompact(tier.value || 0)} / {formatCompact(tier.target || 0)} · {Math.round(fills[ti].p * 100)}%</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
