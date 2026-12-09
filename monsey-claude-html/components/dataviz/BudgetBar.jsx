import React from "react";
import { Icon } from "../core/Icon.jsx";
import { formatMoney } from "../money/Amount.jsx";

/** Budget usage. Spent = solid, projected = dither-50, over-budget = hatch + alert text. */
export function BudgetBar({ label, spent = 0, limit = 1, projected, compact, style }) {
  const over = spent > limit;
  const p = Math.min(1, spent / limit);
  const pj = projected ? Math.min(1, projected / limit) : 0;
  const left = limit - spent;
  const warn = !over && spent / limit >= 0.8;
  const fill = over ? "var(--negative-signal)" : warn ? "var(--warning-fill)" : "var(--chart-ink)";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, ...style }}>
      {!compact && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
          <span style={{ font: "var(--type-body)", fontWeight: 500 }}>{label}</span>
          <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>{formatMoney(spent)} / {formatMoney(limit)}</span>
        </div>
      )}
      <div style={{ position: "relative", height: 12, border: "var(--border-1) solid var(--border-strong)", boxSizing: "border-box", background: "var(--bg-primary)" }}>
        {pj > p && <span style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: pj * 100 + "%", background: "var(--pattern-dither-50)" }} />}
        <span style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: p * 100 + "%", background: fill }} />
        {[0.25, 0.5, 0.75].map((t) => <span key={t} style={{ position: "absolute", top: -1, bottom: -1, left: t * 100 + "%", width: 1, background: "var(--bg-primary)", opacity: 1 }} />)}
      </div>
      {!compact && (over ? (
        <span role="alert" style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "var(--type-body-small)", fontWeight: 600, color: "var(--negative-text)" }}><Icon name="alert" />Vượt ngân sách {formatMoney(-left)}</span>
      ) : warn ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start", font: "var(--type-body-small)", fontWeight: 500, background: "var(--warning-fill)", color: "var(--warning-on)", padding: "2px 8px 2px 4px" }}><Icon name="warning-box" />Đã dùng {Math.round(p * 100)}% · còn {formatMoney(left)}</span>
      ) : (
        <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>Còn lại <span style={{ font: "var(--type-mono-small)", color: "var(--text-primary)" }}>{formatMoney(left)}</span>{projected ? " · Dự kiến " + formatMoney(projected) : ""}</span>
      ))}
    </div>
  );
}
