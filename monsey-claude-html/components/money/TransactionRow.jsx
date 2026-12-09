import React, { useRef, useState } from "react";
import { CategoryIcon, CATEGORIES } from "../core/CategoryIcon.jsx";
import { Icon } from "../core/Icon.jsx";
import { Chip } from "../core/Chip.jsx";
import { Amount } from "./Amount.jsx";
import { haptic } from "../core/motion.js";

const ACTION_W = 72;
const MAX = ACTION_W * 2;
const ARM = MAX + 48;

/** 64px+ row: category tile · title/subline · amount/time. Swipe left reveals Sửa / Xoá.
    Motion: drag follows the finger; past the actions it rubber-bands (0.45×). Past the arm point the delete tile fills and its icon scales up (spring/bouncy) — release deletes. Snap-back on spring/smooth.
    Haptic: medium when the delete arms, light on reveal snap. [data-shared] marks icon/title/amount for the row → detail transition.
    demoDx forces an offset for docs. */
export function TransactionRow({ id, category = "other", title, note, wallet, time, amount = 0, kind = "expense", currency = "VND", attachment, swipeable, revealed, onEdit, onDelete, onClick, pressed, demoDx, style }) {
  const [dxS, setDx] = useState(revealed ? -MAX : 0);
  const [drag, setDrag] = useState(false);
  const start = useRef(null);
  const moved = useRef(false);
  const armedRef = useRef(false);
  const dx = demoDx != null ? demoDx : dxS;
  const armed = -dx > ARM;
  const label = title || (CATEGORIES[category] || CATEGORIES.other).label;
  const sub = [note, wallet].filter(Boolean).join(" · ");
  const onDown = (e) => { if (!swipeable) return; start.current = { x: e.clientX, d: dx }; moved.current = false; };
  const onMove = (e) => {
    if (!start.current) return;
    const raw = start.current.d + e.clientX - start.current.x;
    if (Math.abs(e.clientX - start.current.x) > 4 && !moved.current) { moved.current = true; setDrag(true); e.currentTarget.setPointerCapture && e.currentTarget.setPointerCapture(e.pointerId); }
    if (!moved.current) return;
    const v = raw > 0 ? raw * 0.2 : raw < -MAX ? -MAX + (raw + MAX) * 0.45 : raw;
    const a = -v > ARM;
    if (a !== armedRef.current) { armedRef.current = a; if (a) haptic("medium", "Swipe delete armed"); }
    setDx(v);
  };
  const onUp = () => {
    if (!start.current) return;
    start.current = null; setDrag(false);
    if (armedRef.current && onDelete) { armedRef.current = false; setDx(-400); setTimeout(() => onDelete(), 180); return; }
    armedRef.current = false;
    setDx((d) => { const open = d < -ACTION_W; if (open && d > -MAX - 4 && d !== -MAX) haptic("light", "Swipe reveal"); return open ? -MAX : 0; });
  };
  const reveal = Math.max(0, -dx);
  const delW = Math.max(ACTION_W, reveal - ACTION_W);
  const act = (bg, fg, icon, text, fn, w, big) => (
    <button type="button" onClick={fn} data-haptic={icon === "trash" ? "warning" : "light"} style={{ width: w, flex: "none", border: "none", background: bg, color: fg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, font: "var(--type-caption)", cursor: "pointer", borderRadius: 0, transition: drag ? "none" : "width var(--spring-smooth-dur) var(--spring-smooth)" }}>
      <span style={{ display: "inline-flex", transform: big ? "scale(calc(1 + .3 * var(--mk)))" : "scale(1)", transition: "transform var(--spring-bouncy-dur) var(--spring-bouncy)" }}><Icon name={icon} /></span>{text}
    </button>
  );
  return (
    <div data-tx-row={id} style={{ position: "relative", overflow: "hidden", background: "var(--bg-primary)", ...style }}>
      {swipeable && reveal > 0 && (
        <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, display: "flex" }}>
          {!armed && act("var(--bg-tertiary)", "var(--text-primary)", "edit", "Sửa", onEdit, ACTION_W)}
          {act(armed ? "var(--negative-fill)" : "var(--bg-inverse)", armed ? "var(--negative-on)" : "var(--text-inverse)", "trash", "Xoá", onDelete, armed ? reveal : delW, armed)}
        </div>
      )}
      <div role={onClick ? "button" : undefined} tabIndex={onClick ? 0 : undefined} onClick={(e) => { if (moved.current) { moved.current = false; return; } if (dx < 0 && swipeable) { setDx(0); return; } onClick && onClick(e); }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        style={{
          position: "relative", display: "flex", alignItems: "center", gap: 14, minHeight: 56, padding: "8px 20px", boxSizing: "border-box",
          background: pressed ? "var(--bg-pressed)" : "var(--bg-primary)", transform: "translateX(" + dx + "px)",
          transition: drag ? "none" : "transform var(--spring-smooth-dur) var(--spring-smooth)", touchAction: swipeable ? "pan-y" : undefined, cursor: onClick ? "pointer" : undefined,
        }}>
        <span data-shared="icon" style={{ display: "inline-flex", flex: "none" }}><CategoryIcon category={kind === "transfer" ? "transfer" : category} size={36} style={{ border: "none", background: "var(--bg-secondary)" }} /></span>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0 }}>
            <span data-shared="title" style={{ font: "var(--type-body)", fontWeight: 500, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
            
          </div>
          {sub && <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{sub}</span>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", flex: "none" }}>
          <span data-shared="amount" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            {currency !== "VND" && <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>{currency}</span>}
            <Amount value={amount} kind={kind} currency={currency} />
          </span>
        </div>
      </div>
    </div>
  );
}
