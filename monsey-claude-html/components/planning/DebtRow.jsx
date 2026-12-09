import React from "react";
import { Avatar } from "../core/Avatar.jsx";
import { formatMoney } from "../money/Amount.jsx";

/** Sổ vay nợ row. lend = "Cho vay" (they owe you, +) · borrow = "Đi vay" (you owe, −). */
export function DebtRow({ person, direction = "lend", total = 0, paid = 0, due, note, onClick, style }) {
  const left = total - paid;
  const n = 10, f = total ? Math.round((paid / total) * n) : 0;
  const lend = direction === "lend";
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 72, padding: "10px 16px", boxSizing: "border-box", background: "none", border: "none", borderTop: "var(--border-1) solid var(--border-default)", color: "var(--text-primary)", textAlign: "left", cursor: onClick ? "pointer" : "default", ...style }}>
      <Avatar name={person} size={40} style={lend ? undefined : { background: "var(--bg-primary)", color: "var(--text-primary)", border: "var(--border-1) solid var(--border-strong)", boxSizing: "border-box" }} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ font: "var(--type-body)", fontWeight: 500 }}>{person}</span>
        <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{lend ? "Cho vay" : "Đi vay"}{note ? " · " + note : ""}{due ? " · hạn " + due : ""}</span>
        <span aria-hidden="true" style={{ display: "flex", gap: 2 }}>{Array.from({ length: n }).map((_, i) => <span key={i} style={{ width: 8, height: 4, background: i < f ? "var(--chart-ink)" : "var(--chart-track)" }} />)}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
        <span style={{ font: "var(--type-mono-amount)", fontWeight: lend ? 600 : 400, color: lend ? "var(--positive-text)" : "inherit", fontVariantNumeric: "var(--numeric)" }}>{(lend ? "+" : "\u2212") + formatMoney(left)}</span>
        <span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}>đã trả {formatMoney(paid)}</span>
      </div>
    </button>
  );
}
