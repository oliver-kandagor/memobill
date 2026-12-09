import React from "react";

/** Segmented goal ring — 40 square ticks, filled clockwise. */
export function ProgressRing({ value = 0, size = 120, segments = 40, label, sublabel, style }) {
  const pct = Math.max(0, Math.min(1, value));
  const on = Math.round(pct * segments);
  const r = size / 2 - 8, c = size / 2;
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none", ...style }}>
      <svg width={size} height={size} viewBox={"0 0 " + size + " " + size} style={{ display: "block", shapeRendering: "crispEdges" }} role="img" aria-label={Math.round(pct * 100) + "%"}>
        {Array.from({ length: segments }).map((_, i) => {
          const a = (i / segments) * 360;
          return <rect key={i} x={c - 2} y={c - r - 4} width="4" height="8" fill={i < on ? (pct >= 1 ? "var(--positive-signal)" : "var(--chart-ink)") : "var(--chart-track)"} transform={"rotate(" + a + " " + c + " " + c + ")"} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text-primary)" }}>
        <span style={{ font: size >= 120 ? "var(--type-display-s)" : "var(--type-mono-amount)" }}>{label != null ? label : pct >= 1 ? "✓ 100%" : Math.round(pct * 100) + "%"}</span>
        {sublabel && <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{sublabel}</span>}
      </div>
    </div>
  );
}
