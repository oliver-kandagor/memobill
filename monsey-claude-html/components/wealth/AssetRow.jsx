import React, { useEffect, useRef, useState } from "react";
import { Icon } from "../core/Icon.jsx";
import { formatMoney } from "../money/Amount.jsx";
import { SignalDot } from "../core/SignalDot.jsx";

const KIND = { cash: "wallet", bank: "credit-card", ewallet: "device-phone", savings: "archive", gold: "coin", stock: "chart", fund: "analytics", crypto: "bitcoin", other: "card-stack" };

/** Asset holding row. live → value re-ticks every 3s and flashes inverted for 250ms (live gold / market prices). */
export function AssetRow({ kind = "other", name, sub, value = 0, change, changePct, live, currency = "VND", onClick, style }) {
  const [v, setV] = useState(value);
  const [flash, setFlash] = useState(false);
  const base = useRef(value);
  useEffect(() => { base.current = value; setV(value); }, [value]);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => {
      setV(Math.round((base.current * (1 + (Math.random() - 0.5) * 0.004)) / 1000) * 1000);
      setFlash(true); setTimeout(() => setFlash(false), 250);
    }, 3000);
    return () => clearInterval(id);
  }, [live]);
  const up = (change || 0) >= 0;
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 64, padding: "10px 16px", boxSizing: "border-box", background: "none", border: "none", borderTop: "var(--border-1) solid var(--border-default)", color: "var(--text-primary)", textAlign: "left", cursor: onClick ? "pointer" : "default", ...style }}>
      <span style={{ width: 40, height: 40, flex: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", border: "var(--border-1) solid var(--border-default)" }}><Icon name={KIND[kind] || KIND.other} /></span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <span style={{ font: "var(--type-body)", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 6 }}>{name}{live && <SignalDot tone="info" pending label="Giá trực tiếp" />}</span>
        {sub && <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</span>}
      </span>
      <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
        <span style={{ font: "var(--type-mono-amount)", fontVariantNumeric: "var(--numeric)", background: flash ? "var(--bg-inverse)" : "transparent", color: flash ? "var(--text-inverse)" : "inherit", padding: "0 2px", margin: "0 -2px" }}>{formatMoney(v, currency)}</span>
        {change != null && <span style={{ font: "var(--type-mono-small)", fontWeight: up ? 600 : 400, color: up ? "var(--positive-text)" : "inherit", display: "inline-flex", alignItems: "center", gap: 2 }}><Icon name={up ? "trending-up" : "trending-down"} size={16} />{(up ? "+" : "\u2212") + formatMoney(Math.abs(change)).replace(/\u00A0₫$/, "")}{changePct != null ? " · " + (up ? "+" : "\u2212") + Math.abs(changePct).toFixed(1).replace(".", ",") + "%" : ""}</span>}
      </span>
    </button>
  );
}
