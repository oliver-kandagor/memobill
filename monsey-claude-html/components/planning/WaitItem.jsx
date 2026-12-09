import React, { useEffect, useState } from "react";
import { Icon } from "../core/Icon.jsx";
import { Illustration } from "../feedback/Illustration.jsx";
import { formatMoney } from "../money/Amount.jsx";

const pad = (n) => String(n).padStart(2, "0");
function useCountdown(endsAt) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const ms = Math.max(0, endsAt - now);
  const h = Math.floor(ms / 3.6e6), m = Math.floor((ms % 3.6e6) / 6e4), s = Math.floor((ms % 6e4) / 1000);
  return { done: ms === 0, text: (h >= 24 ? Math.floor(h / 24) + "n " + pad(h % 24) : pad(h)) + ":" + pad(m) + ":" + pad(s) };
}

/** "Hỏi trước khi mua" waitlist item: price, price in work-hours, live countdown. */
export function WaitItem({ name, price = 0, hourlyRate = 105000, endsAt = Date.now() + 18 * 3.6e6, totalHours = 24, image, source, onClick, style }) {
  const cd = useCountdown(endsAt);
  const hours = price / hourlyRate;
  const left = Math.max(0, (endsAt - Date.now()) / 3.6e6);
  const n = 12, filled = Math.round((1 - left / totalHours) * n);
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", gap: 12, width: "100%", padding: 12, boxSizing: "border-box", textAlign: "left", background: "var(--bg-primary)", color: "var(--text-primary)", border: "var(--border-1) solid " + (cd.done ? "var(--border-strong)" : "var(--border-default)"), cursor: onClick ? "pointer" : "default", ...style }}>
      <Illustration src={image} size={64} label="ảnh" />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ font: "var(--type-body)", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
        <span style={{ font: "var(--type-mono-amount)", fontVariantNumeric: "var(--numeric)" }}>{formatMoney(price)}</span>
        <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>= {hours.toFixed(1).replace(".", ",")} giờ làm việc{source ? " · " + source : ""}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
          <span style={{ display: "inline-flex", color: "var(--text-primary)" }}><Icon name={cd.done ? "check" : "hourglass"} /></span>
          <span style={{ font: "var(--type-mono-small)", fontWeight: 600 }}>{cd.done ? "Đến lúc quyết định" : "Còn " + cd.text}</span>
          <span aria-hidden="true" style={{ display: "flex", gap: 2, marginLeft: "auto" }}>{Array.from({ length: n }).map((_, i) => <span key={i} style={{ width: 4, height: 8, background: i < filled ? "var(--chart-ink)" : "var(--chart-track)" }} />)}</span>
        </div>
      </div>
    </button>
  );
}
