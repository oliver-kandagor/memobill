import React, { useState, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { PhoneFrame } from "../monsey-app/PhoneFrame.jsx";
import { TabBar } from "../../components/navigation/TabBar.jsx";
import { Toast } from "../../components/overlays/Toast.jsx";
import { OfflineBanner } from "../../components/feedback/OfflineBanner.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { PixelLoader } from "../../components/core/PixelLoader.jsx";
import { animate, haptic, relRect, reduced, getShared } from "../../components/core/motion.js";
import * as D from "./data.js";
import { WalletNew } from "./Wallet.jsx";
import { FirstRun, SystemAlert } from "./FirstRun.jsx";
import { NotificationCenter, NotifSettings, BudgetAlertPrimer } from "./Notify.jsx";
import { ProSheet, RewardSheet, AdPlayer } from "./pro.jsx";
import { Paywall, WinBack, Referral, WelcomeOffer, RetentionOffer, TrialSummary, TrialNotification } from "./Offers.jsx";
import { observeLocale, resolveLang, setLocale } from "./i18n/i18n.js";
import { ScreenCtx } from "./ui.jsx";
import { Splash, Onboarding, Login, Otp, Setup } from "./Start.jsx";
import { Capture } from "./Capture.jsx";
import { Home, Chat, Ledger, TxDetail, Recap, Receipt, Notifications } from "./Overview.jsx";
import { Analysis, CategoryDetail, Wrap } from "./Analysis.jsx";
import { FixedList, FixedDetail, FixedCut, FixedSaved, FixedRemind, FixedAdd } from "./Fixed.jsx";
import { Plan, Budgets, Goals, Waitlist, Debts, Soon, BudgetDetail, BudgetNew, GoalDetail, GoalNew, WaitDetail, DebtDetail, DebtNew } from "./Plan.jsx";
import { BottomSheet } from "../../components/overlays/BottomSheet.jsx";
import { ManualEntry } from "./Manual.jsx";
import { Assets, TierDetail, Wallets, WalletEdit, AssetNew, AssetDetail, NetWorth, FullTier } from "./Assets.jsx";
import { Profile, Categories, AutoRecord, Pro, Settings, SettingsPage, DataPage, Help } from "./Profile.jsx";

const ROUTES = { splash: Splash, onboarding: Onboarding, login: Login, otp: Otp, setup: Setup, capture: Capture,
  home: Home, chat: Chat, ledger: Ledger, tx: TxDetail, recap: Recap, receipt: Receipt, notifications: NotificationCenter,
  analysis: Analysis, category: CategoryDetail, wrap: Wrap,
  manual: ManualEntry, plan: Plan, budgets: Budgets, goals: Goals, waitlist: Waitlist, debts: Debts, soon: Soon, fixedList: FixedList, budget: BudgetDetail, budgetNew: BudgetNew, goal: GoalDetail, goalNew: GoalNew, wait: WaitDetail, debt: DebtDetail, debtNew: DebtNew, fixed: FixedDetail, fixedCut: FixedCut, fixedSaved: FixedSaved, fixedRemind: FixedRemind, fixedAdd: FixedAdd,
  assets: Assets, walletNew: WalletNew, firstRun: FirstRun, winback: WinBack, referral: Referral, tier: TierDetail, wallets: Wallets, wallet: WalletEdit, assetNew: AssetNew, asset: AssetDetail, networth: NetWorth, fullTier: FullTier,
  profile: Profile, categories: Categories, autorecord: AutoRecord, pro: Paywall, settings: Settings, settingsPage: (p) => (p.params && p.params.page === "notif" ? <NotifSettings {...p} /> : <SettingsPage {...p} />), data: DataPage, help: Help };
const TABS = ["home", "analysis", "plan", "assets"];
const FULLSCREEN = ["splash", "onboarding", "firstRun", "login", "otp", "setup"];
/* Rule 6 — create/edit tasks open as sheets, never as pushes. */
const SHEETS = ["manual", "walletNew", "budgetNew", "goalNew", "debtNew", "fixedAdd", "assetNew", "wallet"];
/* Screens that hide the L0 tab bar. */
const NO_TABBAR = [...FULLSCREEN, "winback", "referral", "capture", "tx", "manual", "walletNew", "wrap", "fullTier", "chat", "pro", "receipt"];
const SEG_ROUTE = { budget: "budgets", goals: "goals", wait: "waitlist", recurring: "fixedList", debts: "debts", soon: "soon" };
const ROOT_OF = (id) => (["category", "wrap"].includes(id) ? "analysis" : ["budgets", "goals", "waitlist", "debts", "soon", "fixedList", "budget", "budgetNew", "goal", "goalNew", "wait", "debt", "debtNew", "fixed", "fixedCut", "fixedSaved", "fixedRemind", "fixedAdd"].includes(id) ? "plan" : ["tier", "wallets", "wallet", "assetNew", "asset", "networth", "fullTier"].includes(id) ? "assets" : "home");

/* Screen transitions. push: slide 40px + fade (spring/smooth). morph: circle reveal from the ⊕ (spring/smooth 450ms).
   shared: the screen owns it (row → detail). tab/reset/replace: stepped fade (steps(4), 150ms). Reduce Motion → 150ms fade. */
function circle(host, o, r) {
  const h = relRect(host);
  const cx = o.x + o.w / 2 - h.x, cy = o.y + o.h / 2 - h.y;
  return "circle(" + (r == null ? Math.hypot(Math.max(cx, h.w - cx), Math.max(cy, h.h - cy)) + 8 : r) + "px at " + cx + "px " + cy + "px)";
}
function enterAnim(n, e) {
  if (e.tr === "push") return animate(n, [{ transform: "translateX(40px)", opacity: 0 }, { transform: "none", opacity: 1 }], "smooth", { fade: "in" });
  if (e.tr === "morph" && e.origin) return animate(n, [{ clipPath: circle(n, e.origin, e.origin.w / 2) }, { clipPath: circle(n, e.origin) }], "smooth", { fade: "in", duration: 450 });
  if (e.tr === "shared" || e.sheet) return null;
  if (e.tr === "none") return null;
  return n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: reduced(n) ? "cubic-bezier(0.2,0,0,1)" : "steps(4, end)" });
}
function exitAnim(n, e) {
  if (reduced(n)) return n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" });
  if (e.tr === "morph" && e.origin) return n.animate([{ clipPath: circle(n, e.origin) }, { clipPath: circle(n, e.origin, e.origin.w / 2), offset: 0.92 }, { clipPath: circle(n, e.origin, 0) }], { duration: 320, easing: "cubic-bezier(0.4,0,0.9,0.4)", fill: "forwards" });
  return n.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(40px)", opacity: 0 }], { duration: 200, easing: "cubic-bezier(0.4,0,1,1)", fill: "forwards" });
}

function ScreenHost({ entry, visible, exiting, skipEnter, onEntered, onExited, children }) {
  const el = useRef(null);
  const exitFn = useRef(null);
  const ctx = useMemo(() => ({ el, entry, setExit: (fn) => { exitFn.current = fn; } }), []);
  useLayoutEffect(() => {
    const a = skipEnter ? null : enterAnim(el.current, entry);
    if (a) a.onfinish = onEntered; else onEntered();
  }, []);
  useEffect(() => {
    if (!exiting || entry.sheet) return;
    const run = exitFn.current ? exitFn.current() : null;
    Promise.resolve(run || (exitAnim(el.current, entry) || {}).finished).then(onExited, onExited);
  }, [exiting]);
  return (
    <ScreenCtx.Provider value={ctx}>
      {entry.sheet
        ? <div ref={el} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}><BottomSheet bare dismiss={exiting} onClose={onExited} style={entry.id === "manual" ? { height: "calc(100% - 8px)", maxHeight: "none" } : { height: "90%" }}>{children}</BottomSheet></div>
        : <div ref={el} inert={visible ? undefined : "true"} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)", visibility: visible ? "visible" : "hidden", pointerEvents: exiting ? "none" : undefined }}>{children}</div>}
    </ScreenCtx.Provider>
  );
}

function HapticHud() {
  const [h, setH] = useState(null);
  useEffect(() => {
    let t;
    const on = (e) => { setH({ ...e.detail, n: Date.now() }); clearTimeout(t); t = setTimeout(() => setH(null), 1100); };
    window.addEventListener("mn-haptic", on);
    return () => { window.removeEventListener("mn-haptic", on); clearTimeout(t); };
  }, []);
  if (!h) return null;
  return <span key={h.n} title={h.label} style={{ position: "absolute", left: "50%", top: 12, transform: "translateX(-50%)", display: "inline-flex", alignItems: "center", gap: 6, height: 20, padding: "0 8px", borderRadius: 9999, background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "var(--type-mono-small)", fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase", whiteSpace: "nowrap", animation: "mn-fade-in 120ms steps(2, end)" }}><span style={{ width: 6, height: 6, background: h.kind === "error" ? "var(--negative-signal)" : h.kind === "warning" ? "var(--warning-signal)" : h.kind === "success" ? "var(--positive-signal)" : "currentColor" }} />haptic · {h.kind}</span>;
}

export function Shell({ start = "splash", startParams, theme: theme0 = "light", initialCfg, onReady }) {
  const seq = useRef(0);
  const mk = (id, params = {}, tr = "none", origin) => ({ id, params, key: ++seq.current, tr, origin, sheet: SHEETS.includes(id) });
  const [stack, setStack] = useState(() => {
    const p = startParams || {};
    if (start === "plan" && p.seg && SEG_ROUTE[p.seg]) return [mk("plan", {}, "none"), mk(SEG_ROUTE[p.seg], {}, "none")];
    if (SHEETS.includes(start)) return [mk(ROOT_OF(start), {}, "none"), mk(start, p, "none")];
    return [mk(start, p, "none")];
  });
  const hostWrap = useRef(null);
  const [exiting, setExiting] = useState(null);
  const [entering, setEntering] = useState(null);
  const stackRef = useRef(stack); stackRef.current = stack;
  const [db, setDb] = useState(() => ({ txs: D.TXS, wallets: D.WALLETS, budgets: D.BUDGETS, goals: D.GOALS, waitlist: D.WAITLIST, saved: D.SAVED_BY_SKIP, recurring: D.RECURRING, debts: D.DEBTS, assets: D.ASSETS, notifs: D.NOTIFS }));
  const [cfg, setCfg] = useState({ theme: theme0, pro: false, offline: false, syncing: false, aiError: false, hide: false, lock: false, hud: true, aiBonus: 0, askCount: 3, adOpen: false, lang: "en", numfmt: "auto", name: "Nguyễn Minh Anh", income: 18500000, aiCount: 18, aiLimit: 30, ...(initialCfg || {}) });
  const [toast, setToast] = useState(null);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 3500); return () => clearTimeout(id); }, [toast]);
  const nav = useMemo(() => {
    const push = (id, params = {}, opts = {}) => {
      if (id === "plan" && params.seg && SEG_ROUTE[params.seg]) { id = SEG_ROUTE[params.seg]; params = {}; }
      const tr = SHEETS.includes(id) ? "sheet" : opts.origin ? "morph" : id === "tx" && params.id && getShared("tx:" + params.id) ? "shared" : "push";
      const e = mk(id, params, tr, opts.origin);
      setEntering(e.key); setStack((s) => [...s, e]);
    };
    return {
      push,
      morph: (id, params, el) => push(id, params, { origin: el ? relRect(el) : null }),
      pop: () => { const s = stackRef.current; if (s.length > 1) setExiting((x) => x || s[s.length - 1].key); },
      tab: (id) => setStack([mk(id, {}, "tab")]),
      reset: (id, params = {}) => setStack([mk(id, params, "reset")]),
      replace: (id, params = {}) => {
        if (id === "plan" && params.seg && SEG_ROUTE[params.seg]) { setStack([mk("plan", {}, "tab"), mk(SEG_ROUTE[params.seg], {}, "push")]); return; }
        setStack((s) => [...s.slice(0, -1), mk(id, params, "replace", s[s.length - 1].origin)]);
      },
    };
  }, []);
  useEffect(() => { onReady && onReady({ go: (id, params) => { if (id === "plan" && params && params.seg && SEG_ROUTE[params.seg]) setStack([mk("plan", {}, "none"), mk(SEG_ROUTE[params.seg], {}, "reset")]); else if (TABS.includes(id) || FULLSCREEN.includes(id)) nav.reset(id, params); else setStack([mk(ROOT_OF(id), {}, "none"), mk(id, params || {}, SHEETS.includes(id) ? "sheet" : "reset")]); }, set: (k, v) => setCfg((c) => ({ ...c, [k]: v })), nav }); }, []);
  /* Free / Pro gates + ads (Free only). gate: inset Pro sheet or rewarded opt-in; ad: full-screen player (rewarded or app-open). */
  const [gate, setGate] = useState(null);
  const [ad, setAd] = useState(null);
  /* App-open ad: cold start from the app icon after ≥4h away, not in the first 3 days / 5 sessions, never for widget/Siri/share/notification/deep-link launches. Prototype: cfg.adOpen. */
  useEffect(() => { if (cfg.adOpen && !cfg.pro) setAd({ kind: "open" }); if (cfg.show === "outOfAI") setGate({ type: "reward", title: "Hết lượt AI tháng này", reward: "Xem 1 quảng cáo để nhận +5 lượt AI. Ghi tay và từ thông báo ngân hàng vẫn không giới hạn." }); else if (cfg.show) setGate({ type: cfg.show }); }, []);
  const app = {
    db, cfg, nav,
    askNotify: () => (cfg.notifOn ? null : setGate({ type: "notify" })),
    pro: (reason, opts) => (cfg.pro ? null : setGate({ type: "pro", reason, ...(opts || {}) })),
    offer: (type) => setGate({ type }),
    reward: (g) => (cfg.pro ? g.onReward && g.onReward() : setGate({ type: "reward", ...g })),
    playAd: (kind, onDone) => setAd({ kind, onDone }),
    up: (k, fn) => setDb((d) => ({ ...d, [k]: typeof fn === "function" ? fn(d[k]) : fn })),
    set: (k, v) => setCfg((c) => ({ ...c, [k]: typeof v === "function" ? v(c[k]) : v })),
    toast: (message, action, onAction, kind = "success") => { haptic(kind, "Toast"); setToast({ message, action, onAction, n: Date.now() }); },
    needPro: (fn) => (cfg.pro ? fn && fn() : nav.push("pro")),
    addTxs: (items) => {
      const rows = items.map((t, i) => ({ id: "n" + Date.now() + i, date: D.TODAY, time: "08:4" + (3 + i), kind: t.kind || "expense", ...t, title: t.title || t.note }));
      const ids = rows.map((r) => r.id);
      setDb((d) => ({ ...d, txs: [...rows.map((r) => ({ ...r, fresh: true })), ...d.txs] }));
      setTimeout(() => setDb((d) => ({ ...d, txs: d.txs.map((t) => (ids.includes(t.id) ? { ...t, fresh: false } : t)) })), 1600);
      return rows;
    },
    /** Fly a row out (collapse + slide), then drop it. */
    removeTx: (id) => {
      setDb((d) => ({ ...d, txs: d.txs.map((t) => (t.id === id ? { ...t, leaving: true, fresh: false } : t)) }));
      setTimeout(() => setDb((d) => ({ ...d, txs: d.txs.filter((t) => t.id !== id) })), 360);
    },
    restoreTx: (t) => {
      const { leaving, ...clean } = t;
      setDb((d) => ({ ...d, txs: [{ ...clean, fresh: true }, ...d.txs.filter((x) => x.id !== t.id)] }));
      setTimeout(() => setDb((d) => ({ ...d, txs: d.txs.map((x) => (x.id === t.id ? { ...x, fresh: false } : x)) })), 1600);
    },
  };
  /* Locale: English default, Tiếng Việt second. numfmt "auto" follows the language. */
  window.__mnPro = !!cfg.pro;
  const lang = resolveLang(cfg.lang);
  const num = cfg.numfmt === "auto" ? lang : cfg.numfmt;
  setLocale(lang, num);
  const loc = useRef(null);
  useEffect(() => { const f = hostWrap.current && hostWrap.current.closest("[data-mn-frame]"); if (f) loc.current = observeLocale(f); return () => loc.current && loc.current.stop(); }, []);
  useEffect(() => { loc.current && loc.current.refresh(); }, [lang, num]);
  const topI = stack.length - 1;
  const top = stack[topI];
  let base = topI; while (base > 0 && stack[base].sheet) base--;
  const effTop = exiting === top.key && stack.length > 1 && !top.sheet ? stack[topI - 1] : stack[base];
  const rootTab = TABS.includes(stack[0].id) ? stack[0].id : "home";
  const showTab = !NO_TABBAR.includes(effTop.id) && !NO_TABBAR.includes(stack[base].id);
  /* Rule 7 — active tab tap: scroll to top; again (already at top): back to the tab root. */
  const onTab = (id) => {
    if (id !== rootTab) { nav.tab(id); return; }
    const host = hostWrap.current && hostWrap.current.children[base];
    const sc = host ? [...host.querySelectorAll("[data-mn-scroll]")].find((n) => n.scrollTop > 0) : null;
    if (sc) { sc.scrollTo({ top: 0, behavior: "smooth" }); haptic("selection", "Scroll to top"); return; }
    if (stackRef.current.length > 1) { haptic("selection", "Tab root"); setStack((s) => [s[0]]); }
  };
  /* Dark is free and follows the system by default; LED is a Pro-only layer on top of Dark. */
  const [sysDark, setSysDark] = useState(() => !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches));
  useEffect(() => { const mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)"); if (!mq) return; const f = (e) => setSysDark(e.matches); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, []);
  const theme = cfg.theme === "system" ? (sysDark ? "dark" : "light") : cfg.theme;
  const led = theme === "dark" && cfg.pro && cfg.led;
  return (
    <PhoneFrame theme={theme} led={led} hud={cfg.hud ? <HapticHud /> : null}>
      {cfg.offline && !FULLSCREEN.includes(top.id) && <OfflineBanner pending={2} />}
      {cfg.syncing && !cfg.offline && !FULLSCREEN.includes(top.id) && (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 8, height: 32, padding: "0 16px", font: "var(--type-caption)", flex: "none" }}><Icon name="sync" size={16} />Đang đồng bộ<PixelLoader /></div>
      )}
      <div ref={hostWrap} style={{ flex: 1, minHeight: 0, position: "relative" }}>
        {stack.map((e, i) => {
          const Screen = ROUTES[e.id] || Home;
          const visible = i >= base || (i === topI - 1 && (exiting === top.key || entering === top.key));
          return (
            <ScreenHost key={e.key} entry={e} visible={visible} exiting={exiting === e.key} skipEnter={i === 0 && e.key === 1}
              onEntered={() => setEntering((x) => (x === e.key ? null : x))}
              onExited={() => { setStack((s) => s.filter((x) => x.key !== e.key)); setExiting(null); }}>
              <Screen app={app} nav={nav} params={e.params} />
            </ScreenHost>
          );
        })}
      </div>
      {gate && gate.type === "notify" && <BudgetAlertPrimer onLater={() => setGate(null)} onAllow={() => setGate({ type: "notifSys" })} />}
      {gate && gate.type === "notifSys" && <SystemAlert title="“Monsey” would like to send you notifications" body="Notifications may include alerts and sounds." allow="Allow" onAllow={() => { setCfg((c) => ({ ...c, notifOn: true })); setGate(null); app.toast("Budget alerts on"); }} onDeny={() => setGate(null)} />}
      {gate && gate.type === "pro" && <ProSheet reason={gate.reason} alt={gate.alt} onClose={() => setGate(null)} onPlans={() => nav.push("pro")} onTrial={() => { setCfg((c) => ({ ...c, pro: true })); app.toast("Your 14-day free trial has started"); }} />}
      {gate && gate.type === "welcome" && <WelcomeOffer frozenLeftMs={cfg.frozenLeft} onClose={() => setGate(null)} onClaim={() => nav.push("pro", { offer: { pct: 40, headline: "40% off your first year.", sub: "First year only · then 199,000 ₫/year", badge: "40% off" } })} />}
      {gate && gate.type === "retention" && <RetentionOffer onClose={() => { setGate(null); setCfg((c) => ({ ...c, autoRenew: false })); app.toast("Auto-renew is off · Pro until 14 Nov"); }} onStay={() => { setCfg((c) => ({ ...c, autoRenew: true })); app.toast("You're staying — 50% off for 3 months"); }} />}
      {gate && gate.type === "trialNote" && <TrialNotification onOpen={() => setGate({ type: "trialEnd" })} />}
      {gate && gate.type === "trialEnd" && <TrialSummary onClose={() => setGate(null)} onKeep={() => app.toast("Pro continues · 199,000 ₫/year")} />}
      {gate && gate.type === "reward" && (() => { const g = gate; return <RewardSheet title={g.title} reward={g.reward} onClose={() => setGate(null)} onPro={() => nav.push("pro")} onWatch={() => setAd({ kind: "rewarded", onDone: g.onReward })} />; })()}
      {ad && <AdPlayer kind={ad.kind} onSkip={() => setAd(null)} onDone={() => { const f = ad.onDone; setAd(null); f && f(); }} />}
      {toast && <div style={{ position: "absolute", left: 16, right: 16, bottom: showTab ? 88 : 96, zIndex: 40 }}><Toast key={toast.n} icon="check" message={toast.message} action={toast.action} duration={3500} onAction={() => { toast.onAction && toast.onAction(); setToast(null); }} /></div>}
      {showTab && <TabBar value={rootTab} onChange={onTab} onCenter={(el) => nav.morph("capture", { mode: "camera" }, el)} onVoice={(el) => nav.morph("capture", { mode: "ai", voice: true }, el)} />}
    </PhoneFrame>
  );
}
