import React from "react";
import { formatCompact } from "../money/Amount.jsx";

/** Stepped line chart (digital readout). Series 0 solid 2px with dither area; series 1 dashed 4/4. */
export function LineChart({ series = [], labels = [], height = 160, width = 343, stepped = true, names, style }) {
  const all = series.flat();
  const max = Math.max(1, ...all);
  const pad = 8;
  const W = width, H = height;
  const x = (i, n) => Math.round(pad + (i * (W - pad * 2)) / Math.max(1, n - 1));
  const y = (v) => Math.round(H - pad - (v / max) * (H - pad * 2));
  const path = (s) => s.map((v, i) => {
    const X = x(i, s.length), Y = y(v);
    if (!i) return "M" + X + " " + Y;
    return stepped ? "H" + X + " V" + Y : "L" + X + " " + Y;
  }).join(" ");
  const s0 = series[0] || [];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, color: "var(--chart-ink)", ...style }}>
      <svg viewBox={"0 0 " + W + " " + H} width="100%" height={H} preserveAspectRatio="none" style={{ display: "block", shapeRendering: "crispEdges", overflow: "visible" }}>
        <defs>
          <pattern id="mn-dither" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="currentColor" /><rect x="1" y="1" width="1" height="1" fill="currentColor" /></pattern>
        </defs>
        <line x1="0" x2={W} y1={H - pad} y2={H - pad} stroke="currentColor" strokeWidth="1" />
        <line x1="0" x2={W} y1={y(max / 2)} y2={y(max / 2)} stroke="var(--border-default)" strokeDasharray="2 2" />
        {s0.length > 1 && <path d={path(s0) + " V" + (H - pad) + " H" + x(0, s0.length) + " Z"} fill="url(#mn-dither)" opacity="0.5" />}
        {series.map((s, j) => <path key={j} d={path(s)} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray={j ? "4 4" : undefined} />)}
        {s0.length > 0 && <rect x={x(s0.length - 1, s0.length) - 3} y={y(s0[s0.length - 1]) - 3} width="6" height="6" fill="currentColor" />}
        <text x={W} y={y(max / 2) - 4} textAnchor="end" style={{ font: "var(--type-mono-small)", fill: "var(--text-tertiary)" }}>{formatCompact(max / 2)}</text>
      </svg>
      {labels.length > 0 && <div style={{ display: "flex", justifyContent: "space-between", font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>{labels.map((l, i) => <span key={i}>{l}</span>)}</div>}
      {names && <div style={{ display: "flex", gap: 16, font: "var(--type-caption)", color: "var(--text-secondary)" }}>{names.map((n, j) => <span key={j} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 16, borderTop: "2px " + (j ? "dashed" : "solid") + " var(--chart-ink)" }} />{n}</span>)}</div>}
    </div>
  );
}
