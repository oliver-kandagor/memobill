import React from "react";
import { Amount } from "./Amount.jsx";
import { IconButton } from "../core/IconButton.jsx";
import { PeriodStepper } from "../navigation/LargeTitle.jsx";

/** Hero balance in Geist Pixel with period stepper, privacy toggle and in/out summary.
    Motion: balance changes roll (odometer); decode → pixel decode on first open of the day.
    collapse (0–1, scroll-linked): the big figure shrinks toward the nav bar (pair with AppHeader docked) and secondary metrics fade out. */
export function BalanceHeader({ label = "Số dư tháng này", balance = 0, income, expense, period = "Tháng 10", periodType = "Tháng", onPrev, onNext, onPeriodType, showPeriod = true, hidden, onToggleHidden, animate = true, decode, collapse = 0, style }) {
  const c = Math.max(0, Math.min(1, collapse));
  const fade = { opacity: Math.max(0, 1 - c * 1.25) };
  return (
    <div style={{ padding: "4px 16px 8px", display: "flex", flexDirection: "column", gap: 12, ...style }}>
      {showPeriod && <div style={{ display: "flex", ...fade }}><PeriodStepper label={period} type={periodType} onPrev={onPrev} onNext={onNext} onType={onPeriodType} /></div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", ...fade }}>
          <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{label}</span>
          <IconButton icon={hidden ? "eye-closed" : "eye"} label={hidden ? "Hiện số dư" : "Ẩn số dư"} onClick={onToggleHidden} style={{ margin: "-10px -10px -10px 0" }} />
        </div>
        <div style={{ transformOrigin: "0 100%", transform: c ? "translateY(" + -8 * c + "px) scale(" + (1 - 0.5 * c) + ")" : undefined, opacity: c > 0.85 ? Math.max(0, 1 - (c - 0.85) / 0.15) : 1 }}><Amount value={balance} size="xl" animate={animate} decode={decode} hidden={hidden} /></div>
      </div>
      {(income != null || expense != null) && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: "var(--border-1) solid var(--border-default)", paddingTop: 12, marginTop: 4, ...fade }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Thu</span>
            <Amount value={income} kind="income" hidden={hidden} animate={animate} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", borderLeft: "var(--border-1) solid var(--border-default)", paddingLeft: 12 }}>
            <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Chi</span>
            <Amount value={expense} kind="expense" hidden={hidden} animate={animate} />
          </div>
        </div>
      )}
    </div>
  );
}
