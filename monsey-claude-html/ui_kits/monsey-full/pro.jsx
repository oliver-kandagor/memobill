import React, { useEffect, useState } from "react";
import { Icon } from "../../components/core/Icon.jsx";
import { Mon } from "../../components/ai/Mon.jsx";
import { haptic } from "../../components/core/motion.js";
import { FloatSheet } from "./compact.jsx";
import { L } from "./i18n/i18n.js";

/* Free vs Pro + ads. Free limits are enforced at the call site via FREE; Pro removes every limit and every ad.
   Locked features are never hidden: dithered preview + pixel lock + one value line → inset Pro sheet (never a full-screen wall). */
export const FREE = { ai: 30, aiBonus: 5, ask: 5, askBonus: 3, wallets: 3, budgets: 2, goals: 1, wishlist: 3, historyMonths: 2 };
export const isPro = () => !!(typeof window !== "undefined" && window.__mnPro);

const LOCK = [".###.", "#...#", "#...#", "#####", "##.##", "##.##", "#####"];
export function PixelLock({ px = 3, color = "currentColor" }) {
  return <svg viewBox="0 0 5 7" width={5 * px} height={7 * px} style={{ display: "block", shapeRendering: "crispEdges" }} aria-hidden="true">{LOCK.flatMap((r, y) => [...r].map((c, x) => (c === "#" ? <rect key={x + "-" + y} x={x} y={y} width="1" height="1" fill={color} /> : null)))}</svg>;
}
/** Small pixel "PRO" chip (avatar, rows). */
export const ProChip = ({ style }) => <span style={{ display: "inline-flex", alignItems: "center", height: 16, padding: "0 4px", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "400 11px/1 var(--font-pixel)", letterSpacing: "0.04em", flex: "none", ...style }}>PRO</span>;

/** Locked preview: children render dithered + blurred under a lock and one value line. */
export function Locked({ value, children, onUnlock, minHeight = 88, style }) {
  return (
    <button type="button" onClick={() => { haptic("light", "Locked"); onUnlock && onUnlock(); }} aria-label={value + " · Pro"}
      style={{ position: "relative", display: "block", width: "100%", minHeight, padding: 0, border: "none", borderRadius: 16, background: "none", overflow: "hidden", cursor: "pointer", textAlign: "left", color: "var(--text-primary)", ...style }}>
      <div aria-hidden="true" style={{ filter: "blur(3px)", opacity: 0.55, pointerEvents: "none" }}>{children}</div>
      <div style={{ position: "absolute", inset: 0, background: "var(--pattern-dither-25)", opacity: 0.35 }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: "0 20px" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 14px", borderRadius: 9999, background: "var(--bg-primary)", boxShadow: "var(--shadow-pill)", font: "600 15px/20px var(--font-sans)", textWrap: "balance" }}>
          <PixelLock px={2.6} />{value}<span style={{ color: "var(--text-secondary)" }}>→ Pro</span>
        </span>
      </div>
    </button>
  );
}

/** Inset Pro sheet (from any locked preview or limit). */
export function ProSheet({ reason, onClose, onPlans, onTrial, alt, cta }) {
  return (
    <FloatSheet onClose={onClose} top={<div style={{ display: "flex", justifyContent: "center", paddingTop: 4 }}><Mon state="happy" glasses size={64} /></div>}>
      {(close) => (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "0 8px 4px", textAlign: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8, font: "600 19px/24px var(--font-sans)" }}>Monsey <ProChip /></span>
          <span style={{ font: "400 16px/22px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>{reason}</span>
          <button type="button" onClick={() => close(onTrial)} style={{ width: "100%", minHeight: 52, borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 16px/20px var(--font-sans)", cursor: "pointer" }}>{cta || L("Dùng thử 14 ngày miễn phí", "Start 14-day free trial")}</button>
          {alt && <button type="button" onClick={() => close(alt.onClick)} style={{ minHeight: 44, border: "none", background: "none", color: "var(--text-primary)", font: "500 15px/20px var(--font-sans)", cursor: "pointer" }}>{alt.label}</button>}
          <button type="button" onClick={() => close(onPlans)} style={{ minHeight: 44, border: "none", background: "none", color: "var(--text-primary)", font: "500 15px/20px var(--font-sans)", textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer" }}>{L("Xem các gói", "See plans")}</button>
        </div>
      )}
    </FloatSheet>
  );
}

/** AI quota as pixel blocks: ink normally, yellow at ≤5 left, red at 0. */
export function QuotaMeter({ used, limit, label = L("Lượt AI tháng này", "AI logs this month"), compact }) {
  const left = Math.max(0, limit - used);
  const tone = left === 0 ? "var(--negative-signal)" : left <= 5 ? "var(--warning-signal)" : "var(--text-primary)";
  const N = Math.min(limit, 30);
  const on = Math.round((Math.min(used, limit) / limit) * N);
  return (
    <div style={{ display: "flex", flexDirection: compact ? "row" : "column", alignItems: compact ? "center" : "stretch", gap: compact ? 8 : 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, font: compact ? "var(--type-mono-small)" : "500 15px/20px var(--font-sans)", color: compact ? "var(--text-tertiary)" : "var(--text-primary)" }}>
        <span>{label}</span>
        {!compact && <span style={{ font: "var(--type-mono-small)", color: left <= 5 ? tone : "var(--text-secondary)" }}>{Math.min(used, limit)}/{limit}</span>}
      </div>
      <div aria-hidden="true" style={{ display: "flex", gap: 2, flex: compact ? "none" : undefined }}>{Array.from({ length: N }, (_, i) => <span key={i} style={{ width: compact ? 3 : undefined, flex: compact ? "none" : 1, height: compact ? 8 : 10, background: i < on ? tone : "var(--bg-tertiary)" }} />)}</div>
      {compact && <span style={{ font: "var(--type-mono-small)", color: left <= 5 ? tone : "var(--text-tertiary)" }}>{Math.min(used, limit)}/{limit}</span>}
    </div>
  );
}

/* ── Ads (Free only) ─────────────────────────────────────────
   Native card: light-gray fill (dark gray in LED), 16px radius, "Ad" badge top-left, AdChoices top-right, outlined CTA.
   No Geist Pixel, no signal colours, never the solid black app button. No fill → Pro house ad, or collapse. */
const NATIVE = [
  { brand: "Highlands Coffee", line: L("Mua 1 tặng 1 trà sen vàng, đến 31/10.", "Buy 1 get 1 Golden Lotus tea, until Oct 31."), cta: L("Xem ưu đãi", "See offer") },
  { brand: "WinMart", line: L("Giảm 50k cho đơn đầu trên app WinMart.", "50k off your first order in the WinMart app."), cta: L("Tải app", "Get the app") },
  { brand: "Grab", line: L("Đi làm tiết kiệm hơn với GrabBike Saver.", "Save on your commute with GrabBike Saver."), cta: L("Mở Grab", "Open Grab") },
];
export function AdCard({ slot = 0, fill = true, onPro, onCollapse, style }) {
  const [gone, setGone] = useState(false);
  if (isPro() || gone) return null;
  const ad = NATIVE[slot % NATIVE.length];
  const house = !fill;
  return (
    <div data-ad-slot={slot} role="complementary" aria-label={L("Quảng cáo", "Advertisement")}
      style={{ position: "relative", display: "flex", gap: 12, alignItems: "center", margin: "0 20px", padding: "28px 14px 14px", borderRadius: 16, background: "var(--ad-bg, #EEEEEC)", boxShadow: "inset 0 0 0 1px var(--ad-border, transparent)", color: "var(--text-primary)", ...style }}>
      <span style={{ position: "absolute", left: 10, top: 8, padding: "1px 6px", borderRadius: 4, border: "1px solid var(--border-control)", font: "600 11px/14px var(--font-sans)", color: "var(--text-secondary)" }}>{house ? "Monsey Pro" : L("Quảng cáo", "Ad")}</span>
      {!house && <button type="button" aria-label="AdChoices" onClick={() => { setGone(true); onCollapse && onCollapse(); }} style={{ position: "absolute", right: 6, top: 4, width: 28, height: 24, padding: 0, border: "none", background: "none", color: "var(--text-tertiary)", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M4 3v10l9-5z" /><circle cx="8" cy="8" r="7" /></svg>
      </button>}
      <span aria-hidden="true" style={{ width: 44, height: 44, borderRadius: 12, flex: "none", background: house ? "var(--bg-inverse)" : "var(--bg-tertiary)", color: house ? "var(--text-inverse)" : "var(--text-secondary)", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 18px/1 var(--font-sans)" }}>{house ? <Icon name="sparkles" /> : ad.brand[0]}</span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ font: "600 15px/20px var(--font-sans)" }}>{house ? L("Không quảng cáo với Pro", "No ads with Pro") : ad.brand}</span>
        <span style={{ font: "400 14px/19px var(--font-sans)", color: "var(--text-secondary)", textWrap: "pretty" }}>{house ? L("Cùng AI không giới hạn và dự báo cuối tháng.", "Plus unlimited AI and month-end forecasts.") : ad.line}</span>
      </span>
      <button type="button" onClick={house ? onPro : undefined} style={{ flex: "none", minHeight: 36, padding: "0 14px", borderRadius: 9999, border: "1.5px solid var(--text-primary)", background: "transparent", color: "var(--text-primary)", font: "600 14px/18px var(--font-sans)", cursor: "pointer", whiteSpace: "nowrap" }}>{house ? L("Xem Pro", "See Pro") : ad.cta}</button>
    </div>
  );
}

/** Rewarded opt-in: states the action + reward before any ad; explicit "Watch ad"; "Go Pro" alternative. */
export function RewardSheet({ title, reward, onWatch, onPro, onClose }) {
  return (
    <FloatSheet onClose={onClose} top={<div style={{ display: "flex", justifyContent: "center", paddingTop: 4 }}><Mon state="worried" size={56} /></div>}>
      {(close) => (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "0 8px 4px", textAlign: "center" }}>
          <span style={{ font: "600 19px/24px var(--font-sans)", textWrap: "balance" }}>{title}</span>
          <span style={{ font: "400 16px/22px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>{reward}</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, width: "100%" }}>
            <button type="button" onClick={() => close(onWatch)} style={{ minHeight: 56, padding: "6px 10px", borderRadius: 9999, border: "1.5px solid var(--text-primary)", background: "var(--bg-primary)", color: "var(--text-primary)", font: "600 16px/20px var(--font-sans)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Icon name="play" size={18} />{L("Xem quảng cáo (+5)", "Watch ad (+5 logs)")}</button>
            <button type="button" onClick={() => close(onPro)} style={{ minHeight: 56, padding: "6px 10px", borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 16px/20px var(--font-sans)", cursor: "pointer" }}>{L("Lên Pro", "Go Pro")}</button>
          </div>
          <button type="button" onClick={() => close()} style={{ minHeight: 40, border: "none", background: "none", color: "var(--text-secondary)", font: "500 15px/20px var(--font-sans)", cursor: "pointer" }}>{L("Để sau", "Not now")}</button>
        </div>
      )}
    </FloatSheet>
  );
}

/** Full-screen ad player (rewarded 15s / app-open 5s). Close appears after the countdown; reward fires on completion. */
export function AdPlayer({ kind = "rewarded", seconds = kind === "rewarded" ? 15 : 5, onDone, onSkip, frozenAt }) {
  const [t, setT] = useState(frozenAt != null ? frozenAt : 0);
  useEffect(() => { if (frozenAt != null) return; const id = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(id); }, []);
  const done = t >= seconds;
  useEffect(() => { if (done && kind === "rewarded" && frozenAt == null) haptic("success", "Reward earned"); }, [done]);
  return (
    <div role="dialog" aria-label={L("Quảng cáo", "Advertisement")} style={{ position: "absolute", inset: 0, zIndex: 70, background: "#1c1c1c", color: "#fff", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "52px 16px 0" }}>
        <span style={{ padding: "1px 6px", borderRadius: 4, border: "1px solid rgba(255,255,255,.5)", font: "600 11px/14px var(--font-sans)" }}>{L("Quảng cáo", "Ad")}</span>
        <span style={{ flex: 1, font: "400 13px/18px var(--font-sans)", opacity: 0.8 }}>{kind === "rewarded" ? (done ? L("Đã nhận thưởng", "Reward earned") : L("Phần thưởng sau " + (seconds - t) + "s", "Reward in " + (seconds - t) + "s")) : ""}</span>
        <button type="button" disabled={!done && kind === "rewarded"} onClick={done ? onDone : onSkip} aria-label={L("Đóng quảng cáo", "Close ad")} style={{ minWidth: 36, height: 36, borderRadius: 9999, border: "none", background: "rgba(255,255,255,.16)", color: "#fff", font: "600 13px/1 var(--font-sans)", cursor: done || kind !== "rewarded" ? "pointer" : "default", opacity: done || kind !== "rewarded" ? 1 : 0.5, padding: "0 10px" }}>{done ? <Icon name="close" size={18} /> : kind === "rewarded" ? seconds - t : L("Bỏ qua " + Math.max(0, seconds - t), "Skip " + Math.max(0, seconds - t))}</button>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 32, textAlign: "center" }}>
        <span style={{ width: 88, height: 88, borderRadius: 22, background: "rgba(255,255,255,.12)", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 34px/1 var(--font-sans)" }}>G</span>
        <span style={{ font: "600 22px/28px var(--font-sans)" }}>GrabBike Saver</span>
        <span style={{ font: "400 16px/22px var(--font-sans)", opacity: 0.75, maxWidth: 260 }}>{L("Đi làm tiết kiệm hơn, mỗi ngày.", "Save on your commute, every day.")}</span>
        <span style={{ marginTop: 8, minHeight: 40, padding: "0 18px", borderRadius: 9999, border: "1.5px solid #fff", display: "inline-flex", alignItems: "center", font: "600 15px/20px var(--font-sans)" }}>{L("Mở Grab", "Open Grab")}</span>
      </div>
      <div style={{ height: 3, margin: "0 16px 28px", background: "rgba(255,255,255,.2)" }}><div style={{ height: "100%", width: Math.min(1, t / seconds) * 100 + "%", background: "#fff", transition: "width 1s linear" }} /></div>
    </div>
  );
}
