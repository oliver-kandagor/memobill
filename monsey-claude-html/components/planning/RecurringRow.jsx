import React from "react";
import { CategoryIcon } from "../core/CategoryIcon.jsx";
import { Button } from "../core/Button.jsx";
import { Icon } from "../core/Icon.jsx";
import { formatMoney } from "../money/Amount.jsx";
import { SignalDot } from "../core/SignalDot.jsx";

/** Định kỳ & hoá đơn. detected → AI-suggested, needs confirm. dueIn ≤ 3 → strong frame. */
export function RecurringRow({ name, category = "bills", amount = 0, cadence = "Hằng tháng · ngày 5", dueIn, detected, paid, onConfirm, onDismiss, onClick, style }) {
  const soon = dueIn != null && dueIn <= 3 && !paid;
  return (
    <div style={{ border: "var(--border-1) solid " + (soon ? "var(--warning-signal)" : detected ? "var(--border-strong)" : "var(--border-default)"), background: "var(--bg-primary)", color: "var(--text-primary)", ...style }}>
      <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 64, padding: "10px 12px", background: "none", border: "none", color: "inherit", textAlign: "left", cursor: onClick ? "pointer" : "default" }}>
        <CategoryIcon category={category} />
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <span style={{ font: "var(--type-body)", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 6 }}>{name}{detected && <Icon name="zap" />}</span>
          <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)", display: "inline-flex", alignItems: "center", gap: 4 }}><Icon name="repeat" size={16} />{cadence}</span>
        </span>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          <span style={{ font: "var(--type-mono-amount)", fontWeight: 400 }}>{"\u2212" + formatMoney(amount)}</span>
          {dueIn != null && (soon ? <span style={{ font: "var(--type-mono-small)", fontWeight: 600, background: "var(--warning-fill)", color: "var(--warning-on)", padding: "0 4px", marginTop: 2, display: "inline-flex", alignItems: "center", gap: 4 }}>▲ {dueIn === 0 ? "Hôm nay" : "Còn " + dueIn + " ngày"}</span> : <span style={{ font: "var(--type-mono-small)", color: paid ? "var(--positive-text)" : "var(--text-tertiary)", display: "inline-flex", alignItems: "center", gap: 4 }}>{paid ? "✓ Đã trả" : "Còn " + dueIn + " ngày"}</span>)}
        </span>
      </button>
      {detected && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 12px 12px" }}>
          <span style={{ flex: 1, font: "var(--type-caption)", color: "var(--text-secondary)" }}>AI thấy khoản này lặp lại 3 tháng liền.</span>
          <Button size="sm" variant="tertiary" onClick={onDismiss}>Không phải</Button>
          <Button size="sm" onClick={onConfirm}>Xác nhận</Button>
        </div>
      )}
    </div>
  );
}
