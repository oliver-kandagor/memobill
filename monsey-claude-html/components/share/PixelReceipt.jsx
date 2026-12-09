import React from "react";
import { formatMoney } from "../money/Amount.jsx";
import { CATEGORIES } from "../core/CategoryIcon.jsx";

function Teeth({ flip }) {
  return <div aria-hidden="true" style={{ height: 8, background: "linear-gradient(var(--receipt-bg), var(--receipt-bg)) 0 4px / 100% 4px no-repeat, linear-gradient(90deg, var(--receipt-bg) 0 4px, transparent 4px) 0 0 / 8px 4px repeat-x", transform: flip ? "scaleY(-1)" : undefined }} />;
}
const Dash = () => <div aria-hidden="true" style={{ height: 2, background: "linear-gradient(90deg, var(--receipt-ink) 0 4px, transparent 4px) 0 0 / 8px 2px", margin: "8px 0" }} />;
function Barcode({ seed = "monsey" }) {
  let h = 7; const bars = [];
  for (let i = 0; i < 44; i++) { h = (h * 31 + seed.charCodeAt(i % seed.length)) % 997; bars.push(1 + (h % 3)); }
  return <div aria-hidden="true" style={{ display: "flex", gap: 2, height: 36, justifyContent: "center" }}>{bars.map((w, i) => <span key={i} style={{ width: w, background: i % 2 ? "transparent" : "var(--receipt-ink)" }} />)}</div>;
}

/** "Hoá đơn pixel" — shareable receipt-style recap (story 9:16 friendly). Always light paper, black ink. */
export function PixelReceipt({ title = "HOÁ ĐƠN THÁNG 10", period = "01/10–31/10/2026", items = [], total = 0, worth, footer = "Ghi bằng lời với Monsey", user = "MINH ANH", width = 300, style }) {
  return (
    <div data-theme="light" style={{ width, flex: "none", "--receipt-bg": "var(--white)", "--receipt-ink": "var(--black)", color: "var(--black)", filter: "none", ...style }}>
      <Teeth />
      <div style={{ background: "var(--white)", padding: "8px 20px 12px", font: "var(--type-mono-small)", fontVariantNumeric: "var(--numeric)" }}>
        <div style={{ textAlign: "center", font: "400 32px/36px var(--font-pixel)", marginTop: 4 }}>monsey</div>
        <div style={{ textAlign: "center", marginTop: 4 }}>{title}</div>
        <div style={{ textAlign: "center", color: "var(--gray-600)" }}>{period} · {user}</div>
        <Dash />
        {items.map((it, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 8, padding: "2px 0" }}>
            <span>{String(i + 1).padStart(2, "0")} {(it.label || (CATEGORIES[it.category] || CATEGORIES.other).label).toUpperCase()}</span>
            <span>{formatMoney(it.value)}</span>
          </div>
        ))}
        <Dash />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontWeight: 600 }}>TỔNG CHI</span><span style={{ font: "400 24px/28px var(--font-pixel)" }}>{formatMoney(total)}</span></div>
        {worth && <>
          <Dash />
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>ĐÁNG</span><span>{worth.worth}%</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>ỔN</span><span>{worth.ok}%</span></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>PHÍ</span><span>{worth.waste}%</span></div>
        </>}
        <Dash />
        <Barcode seed={title + total} />
        <div style={{ textAlign: "center", marginTop: 8 }}>CẢM ƠN BẠN ĐÃ GHI CHÉP</div>
        <div style={{ textAlign: "center", color: "var(--gray-600)" }}>{footer}</div>
      </div>
      <Teeth flip />
    </div>
  );
}
