import React, { useEffect, useState } from "react";
import { Icon } from "../../components/core/Icon.jsx";
import { Mon } from "../../components/ai/Mon.jsx";
import { haptic } from "../../components/core/motion.js";
import { FloatSheet } from "./compact.jsx";
import { ProChip } from "./pro.jsx";

/* Paywall & offers — English copy, VND prices. No ads and no fake urgency anywhere here:
   the only countdown is the welcome offer, and it's a real 48-hour window stored on first show. */
export const PRICES = { year: 199000, month: 49000, life: 990000 };
const vnd = (n) => n.toLocaleString("en-US") + " ₫";
const black = { minHeight: 56, padding: "8px 24px", borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 17px/22px var(--font-sans)", cursor: "pointer", width: "100%", textWrap: "balance" };
const link = { minHeight: 44, padding: "0 8px", border: "none", background: "none", color: "var(--text-primary)", font: "500 15px/20px var(--font-sans)", cursor: "pointer" };
const Check = () => <span style={{ width: 22, height: 22, borderRadius: 9999, background: "var(--bg-inverse)", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Icon name="check" size={14} /></span>;

/* ── Main paywall ─────────────────────────────────────── */
export function Paywall({ app, nav, params = {} }) {
  const [plan, setPlan] = useState("year");
  const [more, setMore] = useState(!!params.more);
  const [canClose, setCanClose] = useState(params.closeAt != null ? params.closeAt : false);
  useEffect(() => { if (params.closeAt != null) return; const id = setTimeout(() => setCanClose(true), 2000); return () => clearTimeout(id); }, []);
  const personal = params.variant === "personal";
  const offer = params.offer; // { pct, label }
  const price = (p) => (offer && p === "year" ? Math.round(PRICES.year * (1 - offer.pct / 100) / 1000) * 1000 : PRICES[p]);
  const done = () => { haptic("success", "Pro"); app.set("pro", true); app.set("trialDay", 1); nav.pop(); app.toast(plan === "year" && !offer ? "Your 14-day free trial has started" : "Welcome to Monsey Pro"); };
  const card = (id, title, main, sub, badge) => {
    const on = plan === id;
    return (
      <button type="button" onClick={() => { haptic("selection", "Plan"); setPlan(id); }} aria-pressed={on} style={{ position: "relative", flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, padding: "16px 14px", borderRadius: 16, border: "none", background: "var(--bg-secondary)", boxShadow: on ? "inset 0 0 0 2px var(--text-primary)" : "none", color: "var(--text-primary)", cursor: "pointer", textAlign: "left" }}>
        {badge && <span style={{ position: "absolute", top: -9, left: 12, padding: "2px 8px", borderRadius: 9999, background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 11px/14px var(--font-sans)" }}>{badge}</span>}
        <span style={{ font: "500 14px/18px var(--font-sans)", color: "var(--text-secondary)" }}>{title}</span>
        <span style={{ font: "600 18px/22px var(--font-mono)" }}>{main}</span>
        <span style={{ font: "400 13px/18px var(--font-sans)", color: "var(--text-secondary)", textWrap: "pretty" }}>{sub}</span>
      </button>
    );
  };
  const steps = [["Today", "Full access to everything in Pro"], ["Day 12", "We'll remind you before the trial ends"], ["Day 14", vnd(PRICES.year) + "/year, cancel anytime"]];
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)" }}>
      <div style={{ height: 40, display: "flex", alignItems: "center", padding: "0 12px", flex: "none" }}>
        <button type="button" onClick={() => nav.pop()} aria-label="Close" style={{ width: 44, height: 44, border: "none", background: "none", color: "var(--text-secondary)", cursor: "pointer", opacity: canClose ? 1 : 0, pointerEvents: canClose ? "auto" : "none", transition: "opacity 200ms var(--ease-fade)" }}><Icon name="close" /></button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", scrollbarWidth: "none", display: "flex", flexDirection: "column", gap: 18, padding: "0 20px 12px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" }}>
          <Mon state="happy" glasses size={64} />
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "500 14px/18px var(--font-sans)", color: "var(--text-secondary)" }}>Monsey <ProChip /></span>
          <h1 style={{ margin: 0, font: "400 28px/1.15 var(--font-pixel)", letterSpacing: "-0.01em", textWrap: "balance" }}>{offer ? offer.headline : personal ? "You logged 23 times this week. See the full picture." : "Know where you'll end every month."}</h1>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {["Unlimited AI logging — voice & photos", "End-of-month forecast & full history", "No ads"].map((b) => <span key={b} style={{ display: "flex", alignItems: "center", gap: 12, font: "500 16px/22px var(--font-sans)" }}><Check />{b}</span>)}
        </div>
        {!offer && plan === "year" && (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {steps.map(([d, t], i) => (
              <div key={d} style={{ display: "grid", gridTemplateColumns: "22px 1fr", gap: 12 }}>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: 10, height: 10, marginTop: 5, background: i === 0 ? "var(--text-primary)" : "var(--bg-primary)", boxShadow: "inset 0 0 0 2px var(--text-primary)" }} />{i < 2 && <span style={{ flex: 1, width: 2, background: "var(--border-control)", minHeight: 14 }} />}</span>
                <span style={{ display: "flex", flexDirection: "column", paddingBottom: 8 }}><span style={{ font: "600 15px/20px var(--font-sans)" }}>{d}</span><span style={{ font: "400 14px/19px var(--font-sans)", color: "var(--text-secondary)" }}>{t}</span></span>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", gap: 10, paddingTop: 8 }}>
            {card("year", "Yearly", vnd(price("year")), offer ? offer.sub : "≈ 16,600 ₫/month · 14 days free", offer ? offer.badge : "Best value")}
            {card("month", "Monthly", vnd(PRICES.month), "Billed monthly")}
          </div>
          {more ? card("life", "Lifetime", vnd(PRICES.life), "Pay once, keep Pro forever") : <button type="button" onClick={() => setMore(true)} style={{ ...link, color: "var(--text-secondary)", alignSelf: "center" }}>More options</button>}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "8px 20px 8px", flex: "none" }}>
        <button type="button" onClick={done} style={black}>{plan === "year" && !offer ? "Start 14-day free trial" : plan === "life" ? "Buy lifetime · " + vnd(PRICES.life) : "Continue · " + vnd(price(plan)) + (plan === "month" ? "/month" : "/year")}</button>
        <span style={{ font: "400 13px/18px var(--font-sans)", color: "var(--text-tertiary)", textAlign: "center", padding: "4px 0" }}>Pay with MoMo, ZaloPay, ShopeePay or card</span>
        <button type="button" onClick={() => nav.pop()} style={link}>Continue with Free</button>
        <div style={{ display: "flex", justifyContent: "center", gap: 18, font: "400 13px/18px var(--font-sans)" }}>
          {[["Restore", () => app.toast("No previous purchase found")], ["Terms", () => {}], ["Privacy", () => {}]].map(([l, fn]) => <button key={l} type="button" onClick={fn} style={{ minHeight: 32, border: "none", background: "none", color: "var(--text-secondary)", font: "inherit", cursor: "pointer", padding: 0 }}>{l}</button>)}
        </div>
      </div>
    </div>
  );
}

/* ── Real 48-hour window, stored on first show ─────────── */
const KEY = "mn-welcome-offer-ends";
function useWindow(frozenLeftMs) {
  const [now, setNow] = useState(Date.now());
  const [ends] = useState(() => { if (frozenLeftMs != null) return Date.now() + frozenLeftMs; try { const v = +localStorage.getItem(KEY); if (v > Date.now()) return v; const e = Date.now() + 48 * 3600e3; localStorage.setItem(KEY, String(e)); return e; } catch (e) { return Date.now() + 48 * 3600e3; } });
  useEffect(() => { if (frozenLeftMs != null) return; const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const left = Math.max(0, ends - (frozenLeftMs != null ? Date.now() : now));
  const h = Math.floor(left / 3600e3), m = Math.floor((left % 3600e3) / 60e3), s = Math.floor((left % 60e3) / 1000);
  return [h, m, s].map((x) => String(x).padStart(2, "0")).join(":");
}

/** Shared offer sheet layout. */
function OfferSheet({ mon = "happy", kicker, title, body, cta, onCta, secondary = "Not now", onClose, extra }) {
  return (
    <FloatSheet onClose={onClose} top={<div style={{ display: "flex", justifyContent: "center", paddingTop: 4 }}><Mon state={mon} glasses size={64} /></div>}>
      {(close) => (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "0 8px 4px", textAlign: "center" }}>
          {kicker && <span style={{ font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)" }}>{kicker}</span>}
          <span style={{ font: "400 24px/1.15 var(--font-pixel)", textWrap: "balance" }}>{title}</span>
          {body && <span style={{ font: "400 15px/21px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>{body}</span>}
          {extra}
          <button type="button" onClick={() => close(onCta)} style={black}>{cta}</button>
          <button type="button" onClick={() => close()} style={{ ...link, color: "var(--text-secondary)" }}>{secondary}</button>
        </div>
      )}
    </FloatSheet>
  );
}
export function WelcomeOffer({ onClose, onClaim, frozenLeftMs }) {
  const t = useWindow(frozenLeftMs);
  return <OfferSheet kicker="A thank-you for trying Monsey" title="40% off your first year" body={"119,000 ₫ for your first year instead of 199,000 ₫. Renews at 199,000 ₫/year; cancel anytime."}
    extra={<span style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 12px", borderRadius: 9999, background: "var(--bg-primary)", font: "500 14px/18px var(--font-sans)" }}>Offer ends in <b style={{ font: "600 15px/18px var(--font-mono)" }}>{t}</b></span>}
    cta="Claim 40% off" onCta={onClaim} onClose={onClose} />;
}
export function RetentionOffer({ onClose, onStay }) {
  return <OfferSheet mon="worried" kicker="Auto-renew is off" title="Stay for 50% off the next 3 months" body="24,500 ₫/month for 3 months, then 49,000 ₫. Your forecast, history and unlimited AI stay on."
    cta="Keep Pro at 50% off" onCta={onStay} secondary="No thanks, turn it off" onClose={onClose} />;
}
export function TrialSummary({ onClose, onKeep }) {
  const rows = [["46", "transactions logged"], ["2", "subscriptions to cut · ≈ 3,800,000 ₫/yr"], ["+3.2M", "saved this month"]];
  return <OfferSheet kicker="Your trial ends in 2 days" title="Here's what Pro did for you" cta="Keep Pro · 199,000 ₫/year" onCta={onKeep} secondary="Remind me tomorrow" onClose={onClose}
    extra={<div style={{ width: "100%", borderRadius: 16, background: "var(--bg-primary)", overflow: "hidden" }}>{rows.map(([n, l], i) => <div key={l} style={{ display: "flex", alignItems: "baseline", gap: 12, padding: "12px 16px", borderTop: i ? "1px solid var(--border-subtle)" : "none", textAlign: "left" }}><span style={{ font: "600 18px/22px var(--font-mono)", minWidth: 56 }}>{n}</span><span style={{ font: "400 14px/19px var(--font-sans)", color: "var(--text-secondary)" }}>{l}</span></div>)}</div>} />;
}
/** Lock-screen style notification, 2 days before trial end. */
export function TrialNotification({ onOpen }) {
  return (
    <button type="button" onClick={onOpen} style={{ position: "absolute", left: 10, right: 10, top: 8, zIndex: 45, display: "flex", gap: 10, alignItems: "flex-start", padding: "12px 14px", borderRadius: 20, border: "none", background: "rgba(245,245,245,.96)", color: "#000", boxShadow: "0 8px 30px rgba(0,0,0,.18)", textAlign: "left", cursor: "pointer", animation: "mn-toast-up var(--spring-smooth-dur) var(--spring-smooth) both" }}>
      <span style={{ width: 36, height: 36, borderRadius: 9, background: "#000", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "400 12px/1 var(--font-pixel)", flex: "none" }}>m</span>
      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ display: "flex", justifyContent: "space-between", font: "600 14px/18px -apple-system, var(--font-sans)" }}>Monsey<span style={{ font: "400 13px/18px -apple-system, var(--font-sans)", color: "#666" }}>now</span></span>
        <span style={{ font: "400 14px/19px -apple-system, var(--font-sans)" }}>Your Pro trial ends in 2 days. Monsey logged 46 transactions and found 2 subscriptions to cut.</span>
      </span>
    </button>
  );
}

/* ── Win-back (lapsed subscribers) ─────────────────────── */
export function WinBack({ app, nav }) {
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)" }}>
      <div style={{ height: 48, display: "flex", alignItems: "center", padding: "0 12px", flex: "none" }}><button type="button" onClick={() => nav.pop()} aria-label="Close" style={{ width: 44, height: 44, border: "none", background: "none", color: "var(--text-secondary)", cursor: "pointer" }}><Icon name="close" /></button></div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, padding: "0 24px", textAlign: "center" }}>
        <Mon state="happy" glasses size={104} />
        <h1 style={{ margin: 0, font: "400 30px/1.15 var(--font-pixel)", textWrap: "balance" }}>Welcome back — 50% off for 3 months</h1>
        <span style={{ font: "400 16px/22px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>Your history and goals are still here. Pick up your forecast where you left off.</span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}><span style={{ font: "600 22px/1 var(--font-mono)" }}>24,500 ₫</span><span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-tertiary)", textDecoration: "line-through" }}>49,000 ₫</span><span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)" }}>/month · 3 months</span></div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "8px 20px 10px", flex: "none" }}>
        <button type="button" onClick={() => { app.set("pro", true); nav.pop(); app.toast("Welcome back to Monsey Pro"); }} style={black}>Come back for 24,500 ₫/month</button>
        <span style={{ font: "400 13px/18px var(--font-sans)", color: "var(--text-tertiary)", padding: "4px 0" }}>Then 49,000 ₫/month · cancel anytime</span>
        <button type="button" onClick={() => nav.pop()} style={{ ...link, color: "var(--text-secondary)" }}>Continue with Free</button>
      </div>
    </div>
  );
}

/* ── Referral ──────────────────────────────────────────── */
export function Referral({ app, nav }) {
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "56px 1fr 56px", alignItems: "center", height: 52, padding: "0 12px", flex: "none" }}>
        <button type="button" onClick={() => nav.pop()} aria-label="Back" style={{ width: 44, height: 44, border: "none", background: "none", color: "var(--text-primary)", cursor: "pointer" }}><Icon name="arrow-left" /></button>
        <span style={{ textAlign: "center", font: "600 16px/22px var(--font-sans)" }}>Invite friends</span><span />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, padding: "16px 24px 0", textAlign: "center" }}>
        <span style={{ display: "flex", alignItems: "flex-end", gap: 4 }}><Mon state="happy" glasses size={80} /><Mon state="happy" size={64} /></span>
        <h1 style={{ margin: 0, font: "400 30px/1.15 var(--font-pixel)", textWrap: "balance" }}>Give 1 month of Pro, get 1 month</h1>
        <span style={{ font: "400 16px/22px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>When a friend logs their first transaction, you both get a month of Pro. Up to 12 months.</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", maxWidth: 320, height: 52, padding: "0 6px 0 16px", borderRadius: 9999, background: "var(--bg-secondary)", boxSizing: "border-box" }}>
          <span style={{ flex: 1, textAlign: "left", font: "500 16px/20px var(--font-mono)" }}>monsey.app/r/MINHANH</span>
          <button type="button" onClick={() => app.toast("Link copied")} style={{ minHeight: 40, padding: "0 14px", borderRadius: 9999, border: "1.5px solid var(--text-primary)", background: "none", color: "var(--text-primary)", font: "600 14px/18px var(--font-sans)", cursor: "pointer" }}>Copy</button>
        </div>
        <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>2 friends joined · 2 months earned</span>
      </div>
      <div style={{ padding: "8px 20px 12px", flex: "none" }}><button type="button" onClick={() => app.toast("Opened share via Zalo")} style={black}>Share invite</button></div>
    </div>
  );
}
