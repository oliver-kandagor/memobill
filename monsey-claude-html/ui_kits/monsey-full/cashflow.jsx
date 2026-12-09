import React from "react";
import { Icon } from "../../components/core/Icon.jsx";
import { formatMoney, formatCompact } from "../../components/money/Amount.jsx";
import { haptic } from "../../components/core/motion.js";
import { CASHFLOW, FX } from "./data.js";

/* Cash flow & wallets shared by Home · Insights · Wealth · Log.
   In = income · Out = expenses (own-wallet transfers excluded) · Net = In − Out · Savings rate = Net ÷ In · Set aside shown separately. */
export const cashflow = (cfg) => {
  const c = CASHFLOW[cfg && cfg.month === "neg" ? "neg" : "pos"];
  const net = c.in - c.out;
  return { ...c, net, rate: c.in ? net / c.in : 0, up: net >= c.prevNet, setTotal: c.setAside.reduce((s, x) => s + x[2], 0) };
};
export const signed = (v, compact) => (v >= 0 ? "+" : "\u2212") + (compact ? formatCompact(Math.abs(v)) : formatMoney(Math.abs(v)));
export const netTone = (v) => (v >= 0 ? "var(--positive-text)" : "var(--negative-text)");
export const walletVND = (w) => (w.currency ? Math.round(w.balance * FX[w.currency]) : w.balance);
const typeIcon = { cash: "wallet", bank: "credit-card", ewallet: "device-phone", credit: "credit-card" };

/** Wallet rows for an inset sheet: balance in Geist Mono, credit-card debt in red with "−". */
export function walletItems(wallets, { all, byName } = {}) {
  const rows = wallets.map((w) => ({
    value: byName ? w.name : w.id, label: w.name, icon: w.icon || typeIcon[w.type] || "wallet",
    meta: w.currency ? w.balance.toLocaleString("en-US", { minimumFractionDigits: 2 }) + " " + w.currency : (w.balance < 0 ? "\u2212" : "") + formatMoney(Math.abs(w.balance)),
    metaTone: w.balance < 0 ? "var(--negative-text)" : undefined,
  }));
  if (all) rows.unshift({ value: "all", label: "Tất cả ví", icon: "wallet", meta: formatMoney(wallets.reduce((s, w) => s + walletVND(w), 0)) });
  return rows;
}
export const ADD_WALLET = { value: "__add", label: "Thêm ví", icon: "plus" };
export const MANAGE = { value: "__manage", label: "Quản lý", icon: "sliders", meta: "→" };

/** Home: one line under the hero — "Tháng này  Thu 15tr · Chi 11,8tr · +3,2tr" (net in signal colour). Tap → Insights. */
export function CashLine({ cfg, onClick }) {
  const c = cashflow(cfg);
  return (
    <button type="button" onClick={() => { haptic("light", "Cash line"); onClick && onClick(); }}
      style={{ display: "flex", alignItems: "baseline", flexWrap: "wrap", gap: "2px 8px", margin: "0 20px", padding: "10px 0", border: "none", borderTop: "1px solid var(--border-subtle)", borderBottom: "1px solid var(--border-subtle)", background: "none", color: "var(--text-secondary)", textAlign: "left", cursor: "pointer", font: "400 15px/20px var(--font-sans)" }}>
      <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>Tháng này</span>
      <span style={{ flex: 1 }} />
      <span style={{ display: "inline-flex", flexWrap: "wrap", alignItems: "baseline", gap: "0 6px", font: "var(--type-mono-small)", fontSize: 13 }}>
        <span style={{ font: "400 14px/20px var(--font-sans)" }}>Thu</span><span>{formatCompact(c.in)}</span><span>·</span>
        <span style={{ font: "400 14px/20px var(--font-sans)" }}>Chi</span><span>{formatCompact(c.out)}</span><span>·</span>
        <b style={{ color: netTone(c.net), fontWeight: 600 }}>{signed(c.net, true)}</b>{c.net < 0 && <span style={{ color: "var(--negative-text)", font: "500 14px/20px var(--font-sans)" }}>vượt chi</span>}
      </span>
    </button>
  );
}

/** Home empty state when no income exists. */
export function IncomeEmpty({ onMic }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "0 20px", padding: 16, borderRadius: 20, background: "var(--bg-secondary)" }}>
      <span style={{ flex: 1, font: "500 16px/22px var(--font-sans)", textWrap: "pretty" }}>Ghi thu nhập để xem bạn để dành được bao nhiêu</span>
      <button type="button" onClick={onMic} aria-label="Ghi thu nhập bằng giọng nói" style={{ width: 48, height: 48, flex: "none", borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Icon name="mic" /></button>
    </div>
  );
}

/** AI salary detection: "Đây có phải lương của bạn?" → Có / Không. Confirming sets payday, which drives the Safe-to-spend cycle. */
export function SalaryCard({ guess, onYes, onNo, style }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: 16, borderRadius: 20, background: "var(--bg-secondary)", ...style }}>
      <span style={{ display: "flex", alignItems: "center", gap: 8, font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)" }}><Icon name="sparkles" size={18} />AI phát hiện</span>
      <span style={{ font: "600 16px/22px var(--font-sans)", textWrap: "pretty" }}>Đây có phải lương của bạn?</span>
      <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)" }}><span style={{ font: "var(--type-mono-amount)", color: "var(--text-primary)" }}>{formatMoney(guess.amount)}</span> từ {guess.from} · {guess.cadence}</span>
      <div style={{ display: "flex", gap: 8, marginTop: 2 }}>
        <button type="button" onClick={onYes} style={{ minHeight: 40, padding: "0 18px", borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 15px/20px var(--font-sans)", cursor: "pointer" }}>Đúng</button>
        <button type="button" onClick={onNo} style={{ minHeight: 40, padding: "0 18px", borderRadius: 9999, border: "none", background: "var(--bg-primary)", color: "var(--text-primary)", font: "500 15px/20px var(--font-sans)", cursor: "pointer" }}>Không</button>
      </div>
    </div>
  );
}

/** Two horizontal In / Out bars on a shared scale. */
export function InOutBars({ c }) {
  const max = Math.max(c.in, c.out);
  const row = (label, v, fill) => (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(48px,auto) 1fr auto", alignItems: "center", gap: 12 }}>
      <span style={{ font: "500 15px/20px var(--font-sans)" }}>{label}</span>
      <span style={{ height: 10, borderRadius: 5, background: "var(--bg-tertiary)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: (v / max) * 100 + "%", background: fill, borderRadius: 5 }} /></span>
      <span style={{ font: "var(--type-mono-amount)", minWidth: 56, textAlign: "right" }}>{formatCompact(v)}</span>
    </div>
  );
  return <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "0 20px" }}>{row("Thu", c.in, "var(--positive-signal)")}{row("Chi", c.out, "var(--text-primary)")}</div>;
}

/** Scrubbable net-by-week bars around a zero axis (pixel-stepped heights). */
export function WeekNet({ weeks }) {
  const [sel, setSel] = React.useState(weeks.length - 1);
  const max = Math.max(...weeks.map((v) => Math.abs(v))) || 1;
  const H = 44;
  const pick = (e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.max(0, Math.min(weeks.length - 1, Math.floor(((e.clientX - r.left) / r.width) * weeks.length))); if (i !== sel) { setSel(i); haptic("selection", "Scrub"); } };
  const v = weeks[sel];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)" }}><span>{"Ròng · tuần " + (sel + 1)}</span><span style={{ font: "var(--type-mono-small)", color: netTone(v) }}>{signed(v)}</span></div>
      <div onPointerMove={pick} onPointerDown={pick} role="img" aria-label="Dòng tiền ròng theo tuần, kéo để xem từng tuần" style={{ position: "relative", display: "flex", gap: 10, height: H * 2, touchAction: "none", cursor: "ew-resize" }}>
        <span style={{ position: "absolute", left: 0, right: 0, top: H, height: 1, background: "var(--border-control)" }} />
        {weeks.map((w, i) => {
          const h = Math.max(4, Math.round((Math.abs(w) / max) * H / 4) * 4);
          const on = i === sel;
          return <span key={i} style={{ flex: 1, position: "relative" }}><span style={{ position: "absolute", left: 0, right: 0, top: w >= 0 ? H - h : H + 1, height: h, background: on ? (w >= 0 ? "var(--positive-signal)" : "var(--negative-signal)") : "var(--bg-tertiary)", transition: "background 80ms steps(2, end)" }} /></span>;
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}>{weeks.map((_, i) => <span key={i} style={{ flex: 1, textAlign: "center" }}>{"Tuần " + (i + 1)}</span>)}</div>
    </div>
  );
}

/** Free: 3 wallets. Over the limit → inset Pro sheet. */
export const addWallet = (app, nav) => (app.cfg.pro || app.db.wallets.length < 3 ? nav.push("walletNew") : app.pro("Bản Free có 3 ví. Pro: không giới hạn ví, thêm ví chung với người thân."));
