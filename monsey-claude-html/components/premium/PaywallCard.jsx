import React, { useState } from "react";
import { Icon } from "../core/Icon.jsx";
import { Button } from "../core/Button.jsx";
import { formatMoney } from "../money/Amount.jsx";

const PLANS = [
  { id: "year", name: "Hằng năm", price: 499000, per: "năm", note: "≈ 41.583 ₫/tháng · Tiết kiệm 40%" },
  { id: "month", name: "Hằng tháng", price: 69000, per: "tháng" },
];

/** Monsey Pro paywall: features, plan choice, CTA, renewal terms, restore link. */
export function PaywallCard({ plans = PLANS, features = ["Ghi chi tiêu bằng AI không giới hạn", "Đọc hoá đơn & ảnh chuyển khoản", "Báo cáo nâng cao, xuất CSV", "Nhiều ví & ngoại tệ"], trialDays = 7, onSubscribe, onRestore, onClose, style }) {
  const [sel, setSel] = useState(plans[0].id);
  const p = plans.find((x) => x.id === sel);
  return (
    <div style={{ border: "var(--border-1) solid var(--border-strong)", background: "var(--bg-primary)", color: "var(--text-primary)", display: "flex", flexDirection: "column", ...style }}>
      <div style={{ background: "var(--bg-inverse)", color: "var(--text-inverse)", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 4, position: "relative" }}>
        <span style={{ font: "var(--type-mono-small)" }}>MONSEY PRO</span>
        <span style={{ font: "var(--type-display-m)" }}>Ghi chép không giới hạn</span>
        {onClose && <button type="button" aria-label="Đóng" onClick={onClose} style={{ position: "absolute", top: 4, right: 4, width: 44, height: 44, background: "none", border: "none", color: "inherit", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="close" /></button>}
      </div>
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
        {features.map((f) => <span key={f} style={{ display: "flex", alignItems: "center", gap: 8, font: "var(--type-body)" }}><span style={{ color: "var(--positive-text)", display: "inline-flex" }}><Icon name="check" /></span>{f}</span>)}
      </div>
      <div role="radiogroup" style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 8 }}>
        {plans.map((pl) => {
          const on = pl.id === sel;
          return (
            <button key={pl.id} type="button" role="radio" aria-checked={on} onClick={() => setSel(pl.id)}
              style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 64, padding: on ? "0 15px" : "0 16px", boxSizing: "border-box", textAlign: "left", cursor: "pointer", background: "var(--bg-primary)", color: "var(--text-primary)", border: (on ? "var(--border-2) solid var(--border-strong)" : "var(--border-1) solid var(--border-control)") }}>
              <span style={{ width: 20, height: 20, flex: "none", boxSizing: "border-box", border: "var(--border-2) solid var(--border-strong)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{on && <span style={{ width: 8, height: 8, background: "var(--text-primary)" }} />}</span>
              <span style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <span style={{ font: "var(--type-headline)" }}>{pl.name}</span>
                {pl.note && <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{pl.note}</span>}
              </span>
              <span style={{ font: "var(--type-mono-amount)", fontVariantNumeric: "var(--numeric)" }}>{formatMoney(pl.price)}<span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>/{pl.per}</span></span>
            </button>
          );
        })}
      </div>
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <Button fullWidth size="lg" onClick={() => onSubscribe && onSubscribe(sel)}>Dùng thử {trialDays} ngày miễn phí</Button>
        <p style={{ margin: 0, font: "var(--type-caption)", color: "var(--text-secondary)", textWrap: "pretty" }}>
          Sau {trialDays} ngày dùng thử, gói tự động gia hạn {formatMoney(p.price)}/{p.per} cho đến khi bạn huỷ. Huỷ bất cứ lúc nào trong cài đặt App Store hoặc Google Play, ít nhất 24 giờ trước kỳ gia hạn.
        </p>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <a href="#" onClick={(e) => { e.preventDefault(); onRestore && onRestore(); }} style={{ font: "var(--type-label)" }}>Khôi phục giao dịch mua</a>
          <span style={{ display: "flex", gap: 12, font: "var(--type-caption)" }}><a href="#">Điều khoản</a><a href="#">Quyền riêng tư</a></span>
        </div>
      </div>
    </div>
  );
}
