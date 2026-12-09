import React, { useState } from "react";
import { WorthRating, WORTH } from "./WorthRating.jsx";
import { CategoryIcon } from "../core/CategoryIcon.jsx";
import { Amount } from "../money/Amount.jsx";
import { Icon } from "../core/Icon.jsx";

/** Home prompt: rate a discretionary spend from 1–3 days ago. */
export function WorthCard({ tx = {}, when = "2 ngày trước", onRate, onSkip, style }) {
  const [v, setV] = useState(null);
  const pick = (x) => { setV(x); onRate && onRate(x); };
  return (
    <div style={{ border: "var(--border-1) solid var(--border-strong)", background: "var(--bg-primary)", color: "var(--text-primary)", ...style }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px 0" }}>
        <span style={{ font: "var(--type-headline)" }}>Có đáng không?</span>
        <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>{when}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px" }}>
        <CategoryIcon category={tx.category} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <span style={{ font: "var(--type-body)", fontWeight: 500 }}>{tx.title}</span>
          <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{tx.note}</span>
        </div>
        <Amount value={tx.amount || 0} kind="expense" />
      </div>
      {v ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", borderTop: "var(--border-1) solid var(--border-default)", font: "var(--type-body-small)" }}>
          <span style={{ color: v === "worth" ? "var(--positive-text)" : v === "waste" ? "var(--negative-text)" : "inherit", display: "inline-flex" }}><Icon name={v === "worth" ? "mood-happy" : v === "waste" ? "mood-sad" : "check"} /></span>Đã ghi “{WORTH.find((w) => w.value === v).label}”. Xem tổng hợp trong Phân tích.
        </div>
      ) : (
        <div style={{ padding: "0 16px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
          <WorthRating value={v} onChange={pick} size="sm" />
          {onSkip && <button type="button" onClick={onSkip} style={{ alignSelf: "center", background: "none", border: "none", font: "var(--type-label)", color: "var(--text-secondary)", minHeight: 36, cursor: "pointer", textDecoration: "underline", textUnderlineOffset: 4 }}>Bỏ qua</button>}
        </div>
      )}
    </div>
  );
}
