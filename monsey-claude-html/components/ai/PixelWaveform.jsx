import React, { useEffect, useState } from "react";

/** Live voice level as columns of 4px blocks, re-sampled every 100ms (stepped, never smooth). */
export function PixelWaveform({ bars = 28, rows = 6, active = true, level = 0.7, color = "var(--text-primary)", style }) {
  const gen = () => Array.from({ length: bars }, (_, i) => {
    const env = 0.35 + 0.65 * Math.sin((i / (bars - 1)) * Math.PI);
    return Math.max(1, Math.round(rows * env * level * (0.35 + Math.random() * 0.65)));
  });
  const [h, setH] = useState(gen);
  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!active || reduce) return;
    const id = setInterval(() => setH(gen()), 100);
    return () => clearInterval(id);
  }, [active, bars, rows, level]);
  return (
    <div aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 2, height: rows * 6 - 2, ...style }}>
      {h.map((n, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {Array.from({ length: active ? n : 1 }).map((_, j) => <span key={j} style={{ width: 4, height: 4, background: color }} />)}
        </div>
      ))}
    </div>
  );
}
