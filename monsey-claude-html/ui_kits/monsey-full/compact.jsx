import React, { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../../components/core/Icon.jsx";
import { CategoryIcon } from "../../components/core/CategoryIcon.jsx";
import { haptic, reduced } from "../../components/core/motion.js";

/* Compact kit — fewer elements, not smaller ones.
   20px margins · 36px pills · 56px rows · 24px icons · 56–64px pixel hero · 32px between groups, 8–12px within. */
export const M = 20;

/** 36px text pill. Scope pills read "Tất cả ví ▾"; action pills are icon-only circles. */
export function Pill({ children, icon, caret, onClick, label, active, style }) {
  const iconOnly = icon && !children;
  return (
    <button type="button" onClick={onClick} aria-label={label} data-haptic="light"
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4, height: 36, minWidth: 36, padding: iconOnly ? 0 : caret ? "0 10px 0 14px" : "0 14px", width: iconOnly ? 36 : undefined, flex: "none", border: "none", borderRadius: 9999,
        background: active ? "var(--bg-inverse)" : "var(--bg-pill)", color: active ? "var(--text-inverse)" : "var(--text-primary)", font: "500 15px/20px var(--font-sans)", whiteSpace: "nowrap", cursor: "pointer", ...style }}>
      {icon && <Icon name={icon} size={20} />}{children}{caret && <span style={{ display: "inline-flex", opacity: 0.55 }}><Icon name="chevron-down" size={16} /></span>}
    </button>
  );
}
/** Tab-root top row: scope pills left, action icons right. No title. */
export function PillRow({ left, right, style }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, height: 52, padding: "0 " + M + "px", flex: "none", background: "var(--bg-primary)", ...style }}>
      <div style={{ display: "flex", gap: 8, minWidth: 0, overflowX: "auto", scrollbarWidth: "none" }}>{left}</div>
      <span style={{ flex: 1 }} />
      <div style={{ display: "flex", gap: 8, alignItems: "center", flex: "none" }}>{right}</div>
    </div>
  );
}
/** Round avatar action (→ Cài đặt). */
/** Pro identity: thin ring around the avatar + small pixel PRO chip beside it. */
export function AvatarPill({ name = "Minh Anh", onClick }) {
  const ini = name.split(" ").slice(-1)[0][0];
  const pro = typeof window !== "undefined" && window.__mnPro;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flex: "none" }}>
      {pro && <span style={{ display: "inline-flex", alignItems: "center", height: 16, padding: "0 4px", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "400 11px/1 var(--font-pixel)", letterSpacing: "0.04em" }}>PRO</span>}
      <button type="button" onClick={onClick} aria-label={pro ? "Hồ sơ và cài đặt · Pro" : "Hồ sơ và cài đặt"} style={{ width: 36, height: 36, borderRadius: 9999, border: "none", background: "var(--bg-tertiary)", color: "var(--text-primary)", font: "600 15px/1 var(--font-sans)", cursor: "pointer", flex: "none", boxShadow: pro ? "0 0 0 2px var(--bg-primary), 0 0 0 3.5px var(--text-primary)" : "none" }}>{ini}</button>
    </span>
  );
}
/** Small centered title bar for pushed screens: back · title · trailing (usually ⋯). */
export function TitleBar({ title, onBack, onClose, right, bg }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "56px 1fr 56px", alignItems: "center", height: 52, padding: "0 " + (M - 8) + "px", flex: "none", background: bg || "var(--bg-primary)" }}>
      <div>{(onBack || onClose) && <Pill icon={onClose ? "close" : "arrow-left"} label={onClose ? "Đóng" : "Quay lại"} onClick={onBack || onClose} style={{ background: "none" }} />}</div>
      <span style={{ textAlign: "center", font: "600 16px/22px var(--font-sans)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>{right}</div>
    </div>
  );
}
/** The one number per screen. caption above (gray), value (Geist Pixel 56–64), one gray line below. */
/* Dark: hero digits may use pure white (--text-hero). LED (Pro): [data-hero-digits] gets dot-matrix + glow; data-ghost holds unlit "8"s. */
export function Hero({ caption, children, sub, align = "left", size = 60, tone, style }) {
  const val = React.useRef(null);
  React.useLayoutEffect(() => { const n = val.current; if (n) n.setAttribute("data-ghost", (n.textContent || "").replace(/[0-9]/g, "8").replace(/[^8.,+\u2212 ]/g, " ")); });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start", gap: 6, padding: "8px " + M + "px 0", textAlign: align, ...style }}>
      {caption && <span style={{ font: "500 15px/20px var(--font-sans)", color: "var(--text-secondary)" }}>{caption}</span>}
      <div data-hero="" style={{ font: "400 " + size + "px/1.02 var(--font-pixel)", letterSpacing: "-0.01em", color: tone || "var(--text-hero)", display: "flex", alignItems: "baseline", gap: 6, maxWidth: "100%" }}><span ref={val} data-hero-digits="" style={{ display: "inline-flex", alignItems: "baseline", gap: 6, position: "relative" }}>{children}</span></div>
      {sub && <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)", textWrap: "pretty" }}>{sub}</span>}
    </div>
  );
}
export const Unit = ({ children = "₫", size = 60 }) => <span style={{ font: "500 " + Math.round(size * 0.4) + "px/1 var(--font-sans)", color: "var(--text-secondary)" }}>{children}</span>;
/** Tappable group header (replaces "Xem tất cả"). */
export function GroupHead({ title, value, onClick, style }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag type={onClick ? "button" : undefined} onClick={onClick} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, width: "100%", padding: "0 " + M + "px", minHeight: 32, boxSizing: "border-box", background: "none", border: "none", color: "var(--text-secondary)", font: "500 13px/18px var(--font-sans)", cursor: onClick ? "pointer" : "default", textAlign: "left", ...style }}>
      <span>{title}</span>{value != null && <span style={{ font: "var(--type-mono-small)" }}>{value}</span>}
    </Tag>
  );
}
/** 56px row: 24px icon · title (+ one gray sub) · trailing value. No chevron, no box. hairline → long lists only. */
export function Row({ icon, category, title, sub, value, valueTone, onClick, hairline, children, style }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag type={onClick ? "button" : undefined} onClick={onClick} style={{ position: "relative", display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 56, padding: "6px " + M + "px", boxSizing: "border-box", background: "none", border: "none", color: "var(--text-primary)", textAlign: "left", cursor: onClick ? "pointer" : "default", ...style }}>
      {category ? <CategoryIcon category={category} size={36} style={{ border: "none", background: "var(--bg-secondary)" }} /> : icon && <span style={{ display: "inline-flex", flex: "none" }}><Icon name={icon} /></span>}
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ font: "500 16px/22px var(--font-sans)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
        {sub && <span style={{ font: "400 13px/18px var(--font-sans)", color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</span>}
        {children}
      </span>
      {value != null && <span style={{ font: "var(--type-mono-amount)", color: valueTone || "var(--text-primary)", flex: "none", textAlign: "right" }}>{value}</span>}
      {hairline && <span style={{ position: "absolute", top: 0, right: 0, left: category || icon ? M + 50 : M, height: 1, background: "var(--border-subtle)" }} />}
    </Tag>
  );
}
/** Thin inline proportion/progress bar (3px). */
export const Bar = ({ value = 0, tone, track = true, style }) => (
  <span style={{ display: "block", height: 3, borderRadius: 2, background: track ? "var(--bg-tertiary)" : "transparent", overflow: "hidden", ...style }}>
    <span style={{ display: "block", height: "100%", width: Math.max(0, Math.min(1, value)) * 100 + "%", borderRadius: 2, background: tone || "var(--text-primary)", transition: "width var(--spring-smooth-dur) var(--spring-smooth)" }} />
  </span>
);
/** The one primary action: round black → / ✓. */
export function RoundAction({ icon = "arrow-right", label, onClick, disabled, size = 60, style }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-disabled={disabled} data-haptic="success"
      style={{ width: size, height: size, flex: "none", border: "none", borderRadius: 9999, background: disabled ? "var(--bg-tertiary)" : "var(--bg-inverse)", color: disabled ? "var(--text-disabled)" : "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: disabled ? "default" : "pointer", boxShadow: disabled ? "none" : "var(--shadow-round, 0 6px 18px rgba(0,0,0,.18))", transition: "background 150ms var(--ease-fade), transform var(--spring-bouncy-dur) var(--spring-bouncy)", ...style }}>
      <Icon name={icon} size={Math.round(size * 0.43)} />
    </button>
  );
}

/** Inset floating sheet — 16px side margins, 28px radius, blurred backdrop. Renders over the whole device (portal to the frame overlay).
    children may be a function (close) => node so a pick can animate out before state changes. top replaces the title (e.g. a segmented control). */
export function FloatSheet({ title, top, children, onClose, maxHeight = "70%", dismissible = true }) {
  const anchor = useRef(null), panel = useRef(null), scrim = useRef(null);
  const [host, setHost] = useState(undefined);
  const closing = useRef(false);
  useLayoutEffect(() => { const f = anchor.current && anchor.current.closest("[data-mn-frame]"); setHost((f && f.querySelector("[data-mn-overlay]")) || null); }, []);
  useLayoutEffect(() => {
    if (!host || !panel.current) return;
    const rm = reduced(panel.current);
    panel.current.animate(rm ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: "translateY(105%)" }, { transform: "none" }], { duration: rm ? 150 : 350, easing: rm ? "ease" : getComputedStyle(panel.current).getPropertyValue("--spring-smooth").trim() || "ease-out" });
    scrim.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
  }, [host]);
  const close = (after) => {
    if (closing.current) return; closing.current = true; haptic("light", "Sheet dismiss");
    const rm = reduced(panel.current);
    const a = panel.current.animate(rm ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "none" }, { transform: "translateY(105%)" }], { duration: rm ? 150 : 240, easing: "cubic-bezier(0.3,0,0.8,0.15)", fill: "forwards" });
    scrim.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" });
    a.onfinish = () => { onClose && onClose(); typeof after === "function" && after(); };
  };
  const layer = (
    <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "auto" }}>
      <div ref={scrim} onClick={() => dismissible && close()} style={{ position: "absolute", inset: 0, background: "var(--scrim)", backdropFilter: "blur(var(--scrim-blur)) saturate(.9)", WebkitBackdropFilter: "blur(var(--scrim-blur)) saturate(.9)" }} />
      <div ref={panel} role="dialog" aria-label={title} style={{ position: "absolute", left: 16, right: 16, bottom: 16, maxHeight, display: "flex", flexDirection: "column", gap: 14, padding: "18px 12px 12px", borderRadius: 28, background: "var(--bg-elevated)", boxShadow: "var(--shadow-sheet)", "--bg-group": "var(--bg-group-sheet)", boxSizing: "border-box", color: "var(--text-primary)" }}>
        {top || (title && <span style={{ textAlign: "center", font: "600 17px/22px var(--font-sans)" }}>{title}</span>)}
        <div style={{ overflowY: "auto", scrollbarWidth: "none", minHeight: 0 }}>{typeof children === "function" ? children(close) : children}</div>
      </div>
    </div>
  );
  if (host === undefined) return <span ref={anchor} style={{ display: "none" }} />;
  return <><span ref={anchor} style={{ display: "none" }} />{host ? window.ReactDOM.createPortal(layer, host) : layer}</>;
}
/** Inset grouped list inside sheets / settings. Monochrome icons, inset hairlines. */
export function Group({ items, value, onPick, style }) {
  return (
    <div style={{ borderRadius: 20, background: "var(--bg-group)", overflow: "hidden", ...style }}>
      {items.map((o, i) => (
        <button key={o.value} type="button" onClick={() => { haptic("selection", "Pick"); onPick && onPick(o.value); }}
          style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 54, padding: "0 16px", background: o.highlight ? "var(--bg-inverse)" : "none", border: "none", color: o.highlight ? "var(--text-inverse)" : o.danger ? "var(--negative-text)" : "var(--text-primary)", textAlign: "left", cursor: "pointer", position: "relative" }}>
          {o.icon && <span style={{ display: "inline-flex", opacity: o.value === value || o.highlight ? 1 : 0.7 }}><Icon name={o.icon} /></span>}
          <span data-no-i18n={o.raw ? "" : undefined} style={{ flex: 1, minWidth: 0, font: (o.value === value || o.highlight ? "600" : "400") + " 16px/22px var(--font-sans)", textWrap: "pretty" }}>{o.label}</span>
          {o.meta && <span data-no-i18n={o.raw ? "" : undefined} style={{ font: "var(--type-mono-small)", color: o.metaTone || (o.highlight ? "inherit" : "var(--text-tertiary)"), textAlign: "right" }}>{o.meta}</span>}
          {o.trailing}
          {value !== undefined && o.value === value && <Icon name="check" size={20} />}
          {i > 0 && !o.highlight && !items[i - 1].highlight && <span style={{ position: "absolute", top: 0, right: 0, left: o.icon ? 54 : 16, height: 1, background: "var(--border-subtle)" }} />}
        </button>
      ))}
    </div>
  );
}
