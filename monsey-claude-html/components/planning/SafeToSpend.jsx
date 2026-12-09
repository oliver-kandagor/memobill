import React from "react";
import { Amount, formatMoney } from "../money/Amount.jsx";
import { Icon } from "../core/Icon.jsx";

/** "Hôm nay được tiêu": pixel figure + today's usage as 20 blocks. */
/** size: "l" (pixel hero, default) · "mono-l" when another hero number already owns the screen. */
export function SafeToSpend({ amount = 0, spentToday = 0, daysLeft = 17, pool, onClick, size = "l", style }) {
  const daily = amount + spentToday;
  const n = 20, used = daily ? Math.min(n, Math.round((spentToday / daily) * n)) : 0;
  const over = amount < 0;
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", padding: 16, boxSizing: "border-box", textAlign: "left", background: "var(--bg-primary)", color: "var(--text-primary)", border: (over ? "var(--border-2)" : "var(--border-1)") + " solid " + (over ? "var(--negative-text)" : "var(--border-strong)"), cursor: onClick ? "pointer" : "default", ...style }}>
      <span style={{ font: "var(--type-body-small)", color: over ? "var(--negative-text)" : "var(--text-secondary)", fontWeight: over ? 600 : 400, display: "inline-flex", alignItems: "center", gap: 6 }}>{over && <Icon name="alert" />}{over ? "Hôm nay đã vượt mức" : "Hôm nay được tiêu"}</span>
      <Amount value={Math.abs(amount)} size={size} kind={over ? "expense" : undefined} style={over ? { color: "var(--negative-text)" } : undefined} />
      <div aria-hidden="true" style={{ display: "grid", gridTemplateColumns: "repeat(" + n + ", 1fr)", gap: 2 }}>
        {Array.from({ length: n }).map((_, i) => <span key={i} style={{ height: 8, background: over ? "var(--negative-signal)" : i < used ? "var(--chart-ink)" : "var(--chart-track)" }} />)}
      </div>
      <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>
        Đã tiêu <span style={{ font: "var(--type-mono-small)", color: "var(--text-primary)" }}>{formatMoney(spentToday)}</span> · Còn {daysLeft} ngày{pool != null ? " · quỹ tuỳ ý " + formatMoney(pool) : ""}
      </span>
    </button>
  );
}
