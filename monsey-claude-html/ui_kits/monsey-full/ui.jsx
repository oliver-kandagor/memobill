import React, { useContext, useState } from "react";
import { TopAppBar } from "../../components/navigation/TopAppBar.jsx";
import { LargeTitle } from "../../components/navigation/LargeTitle.jsx";
import { Icon } from "../../components/core/Icon.jsx";

/** Provided by the Shell's ScreenHost: { el (host ref), entry ({ tr, origin, sheet }), setExit(fn → Promise) } for custom transitions. */
export const ScreenCtx = React.createContext({ el: { current: null }, entry: {}, setExit() {} });

/** Scroll-linked collapse for L1: 0 while the large title is visible → 1 once it has scrolled under the bar. */
export function useCollapse(range = 40, offset = 4) {
  const [p, setP] = useState(0);
  const onScroll = (e) => { const v = Math.max(0, Math.min(1, (e.currentTarget.scrollTop - offset) / range)); setP((x) => (Math.abs(x - v) > 0.02 || v === 0 || v === 1 ? v : x)); };
  return [p, onScroll];
}

/** L1 pushed screen: back bar + large Geist title that collapses into the bar + scroll body + optional sticky footer.
    Opened as a sheet (create/edit tasks) it shows a close button and an inline title instead. scope → ScopeMenu / PeriodStepper under the title.
    header → a pinned node under the bar (search, L2 tabs). */
export function Screen({ title, nav, actions, children, footer, subtitle, onBack, close, scope, header, compact }) {
  const ctx = useContext(ScreenCtx);
  const sheet = !!(ctx.entry && ctx.entry.sheet);
  const back = onBack || (() => nav.pop());
  const [p, onScroll] = useCollapse();
  const isClose = close || sheet;
  const small = compact !== false || sheet; /* compact: pushed screens use the small centered title */
  return (
    <>
      <TopAppBar title={title} onBack={isClose ? undefined : back} onClose={isClose ? back : undefined} actions={actions} collapse={small ? 1 : p} divider={!header} />
      {header && <div style={{ flex: "none", background: "var(--bg-primary)" }}>{header}</div>}
      <div onScroll={onScroll} data-mn-scroll="" style={{ flex: 1, overflowY: "auto", scrollbarWidth: "none", display: "flex", flexDirection: "column" }}>
        {!small && <LargeTitle title={title} subtitle={subtitle} scope={scope} />}
        {children}
      </div>
      {footer && <div style={{ padding: "12px 16px", borderTop: "var(--border-1) solid var(--border-default)", display: "flex", gap: 8, flex: "none", background: "var(--bg-primary)" }}>{footer}</div>}
    </>
  );
}
export function Scroll({ children, onScroll, scrollRef }) {
  return <div ref={scrollRef} onScroll={onScroll} data-mn-scroll="" style={{ flex: 1, overflowY: "auto", scrollbarWidth: "none", display: "flex", flexDirection: "column" }}>{children}</div>;
}
export function Pad({ children, gap = 16, style }) {
  return <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap, ...style }}>{children}</div>;
}
/** Section: Geist 13px gray header + optional "Xem tất cả ›". 8–12px inside a section; 24–32px between sections (set by the parent gap). */
export function Section({ title, action, onAction, children, gap = 10, style }) {
  return (
    <section style={{ display: "flex", flexDirection: "column", gap, ...style }}>
      {(title || action) && <div onClick={action === true ? onAction : undefined} role={action === true ? "button" : undefined} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 24, cursor: action === true ? "pointer" : undefined }}>
        <span style={{ font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)" }}>{title}</span>
        {action && action !== true && <button type="button" onClick={onAction} style={{ display: "inline-flex", alignItems: "center", gap: 0, background: "none", border: "none", padding: "0 0 0 8px", minHeight: 32, font: "500 13px/18px var(--font-sans)", color: "var(--text-primary)", cursor: "pointer" }}>{action === true ? "Xem tất cả" : action}<Icon name="chevron-right" size={16} /></button>}
      </div>}
      {children}
    </section>
  );
}
/** 16px-radius card; a button when onClick is set. */
export function Card({ children, onClick, style, strong }) {
  const base = { display: "flex", flexDirection: "column", gap: 8, padding: 16, borderRadius: 16, border: "var(--border-1) solid " + (strong ? "var(--border-strong)" : "var(--border-default)"), background: "var(--bg-primary)", color: "var(--text-primary)", textAlign: "left", boxSizing: "border-box", ...style };
  if (!onClick) return <div style={base}>{children}</div>;
  return <button type="button" onClick={onClick} style={{ ...base, cursor: "pointer", font: "inherit", width: "100%", transition: "transform var(--spring-snappy-dur) var(--spring-snappy)" }} onPointerDown={(e) => { e.currentTarget.style.transform = "scale(.98)"; }} onPointerUp={(e) => { e.currentTarget.style.transform = ""; }} onPointerLeave={(e) => { e.currentTarget.style.transform = ""; }}>{children}</button>;
}
export const Gap = ({ h = 16 }) => <div style={{ height: h, flex: "none" }} />;
export const Muted = ({ children, style }) => <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)", textWrap: "pretty", ...style }}>{children}</span>;
export function KV({ k, v, mono = true }) {
  return <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 44, borderTop: "var(--border-1) solid var(--border-subtle)", gap: 12 }}><span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{k}</span><span style={{ font: mono ? "var(--type-mono-amount)" : "var(--type-body)", fontWeight: mono ? 400 : 500, textAlign: "right" }}>{v}</span></div>;
}
/** Locked Pro block. */
export function ProLock({ title, body, onUnlock }) {
  return (
    <button type="button" onClick={onUnlock} style={{ display: "flex", gap: 12, alignItems: "center", padding: 16, borderRadius: 16, background: "var(--bg-primary)", border: "var(--border-1) dashed var(--border-strong)", color: "var(--text-primary)", textAlign: "left", cursor: "pointer", width: "100%" }}>
      <Icon name="lock" filled />
      <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><span style={{ font: "var(--type-headline)" }}>{title}</span><span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{body}</span></span>
      <span style={{ font: "var(--type-mono-small)", border: "var(--border-1) solid var(--border-strong)", borderRadius: 4, padding: "0 4px" }}>PRO</span>
    </button>
  );
}
