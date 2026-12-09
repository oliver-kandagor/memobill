import React, { useEffect, useRef, useState } from "react";
import { Icon } from "../../components/core/Icon.jsx";
import { CATEGORIES } from "../../components/core/CategoryIcon.jsx";
import { SegmentedControl } from "../../components/core/SegmentedControl.jsx";
import { Amount, formatMoney } from "../../components/money/Amount.jsx";
import { DatePicker } from "../../components/forms/DatePicker.jsx";
import { PixelLoader } from "../../components/core/PixelLoader.jsx";
import { haptic, reduced } from "../../components/core/motion.js";
import { FloatSheet, Group } from "./compact.jsx";
import { walletItems as walletRows, ADD_WALLET, addWallet } from "./cashflow.jsx";

/* Nhập tay — compact, keypad-first. Normal expense = 4 taps from open: 4 · 5 · 000 · →.
   Floating pills (Hôm nay · lặp lại · ⋯) · pixel hero · note pill · "Ví / Danh mục" + → · plain 3×4 keypad.
   Pickers open as inset floating sheets over a blurred screen. Kind (Chi · Thu · Chuyển) lives in the category sheet. */

const TONE = { expense: "var(--text-primary)", income: "var(--positive-text)", transfer: "var(--info-text)" };
const SUGGESTED = ["food", "transport", "shopping"];
const pill = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, height: 44, minWidth: 44, padding: "0 16px", border: "none", borderRadius: 9999, background: "var(--bg-primary)", color: "var(--text-primary)", boxShadow: "var(--shadow-pill)", font: "500 16px/20px var(--font-sans)", cursor: "pointer", flex: "none" };

export function Key({ k, onKey }) {
  const [down, setDown] = useState(false);
  return (
    <button type="button" aria-label={k === "back" ? "Xoá" : k} data-haptic="light" onClick={() => { haptic("light", "Key"); onKey(k); }}
      onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerLeave={() => setDown(false)}
      style={{ position: "relative", height: 60, border: "none", background: "none", color: "var(--text-primary)", font: k === "000" ? "500 24px/1 var(--font-sans)" : "500 30px/1 var(--font-sans)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}>
      <span aria-hidden="true" style={{ position: "absolute", width: 60, height: 60, borderRadius: 9999, background: "var(--bg-tertiary)", opacity: down ? 1 : 0, transform: down ? "scale(1)" : "scale(.7)", transition: "opacity 120ms var(--ease-fade), transform var(--spring-snappy-dur) var(--spring-snappy)" }} />
      <span style={{ position: "relative", display: "inline-flex", transform: down ? "scale(var(--press-scale))" : "none", transition: "transform var(--spring-snappy-dur) var(--spring-snappy)" }}>{k === "back" ? <Icon name="chevron-left" size={30} /> : k}</span>
    </button>
  );
}

/** params.edit = transaction → edit mode: same layout, ← autosaves on leave, Nhân bản / Xoá live in ⋯ (undo toast, no dialog), no primary button. */
export function ManualEntry({ app, nav, params = {} }) {
  const E = params.edit;
  const wallets = app.db.wallets.filter((w) => !w.currency);
  const [kind, setKind] = useState(E ? E.kind : params.kind || "expense");
  const [val, setVal] = useState(E ? String(E.amount) : params.expr ? String(parseInt(String(params.expr).replace(/\D.*$/, "")) || "") : "");
  const [cat, setCat] = useState(E ? (CATEGORIES[E.category] ? E.category : "other") : params.kind === "income" ? "income" : "food");
  const [wallet, setWallet] = useState(E ? E.wallet || "Tiền mặt" : "Tiền mặt");
  const [to, setTo] = useState("Vietcombank");
  const [date, setDate] = useState(E ? (E.date === "2026-10-14" ? "Hôm nay" : E.date.slice(8) + "/" + E.date.slice(5, 7)) + (E.time ? " · " + E.time : "") : "Hôm nay");
  const [note, setNote] = useState(E ? E.title || "" : "");
  const [typing, setTyping] = useState(false);
  const [photo, setPhoto] = useState(E ? !!E.attachment : false);
  const [rep, setRep] = useState(null);
  const [voice, setVoice] = useState(false);
  const [sheet, setSheet] = useState(params.sheet || null);
  const [roll, setRoll] = useState(0);
  const input = useRef(null);
  const amt = parseInt(val) || 0;
  const digits = amt ? String(amt).replace(/\B(?=(\d{3})+(?!\d))/g, ".") : "0";
  const fs = Math.max(30, Math.min(64, Math.floor(300 / (digits.length * 0.64 + 1.4))));
  useEffect(() => { if (typing && input.current) input.current.focus(); }, [typing]);
  useEffect(() => { if (!voice) return; const id = setTimeout(() => { setVoice(false); setNote("cà phê với Lan"); haptic("success", "Voice note"); }, 1600); return () => clearTimeout(id); }, [voice]);

  const setK = (k) => { if (k === kind) return; haptic("selection", "Kind"); setRoll((r) => r + 1); setKind(k); if (k === "income") setCat("income"); else if (k === "expense" && cat === "income") setCat("food"); };
  const onKey = (k) => {
    setVal((v) => (k === "back" ? v.slice(0, -1) : (!v && (k === "0" || k === "000")) || v.length + k.length > 12 ? v : v + k));
  };
  const save = () => {
    if (!amt) { haptic("warning", "Empty amount"); return; }
    const title = note || (kind === "transfer" ? wallet + " → " + to : CATEGORIES[cat].label);
    const rows = app.addTxs([{ title, note: note || undefined, amount: amt, kind, category: kind === "transfer" ? "transfer" : cat, wallet, attachment: photo, recurring: !!rep }]);
    nav.pop();
    app.toast("Đã lưu " + formatMoney(kind === "income" ? amt : -amt, "VND", { sign: kind !== "transfer" }), "Hoàn tác", () => app.removeTx(rows[0].id));
  };
  const leave = () => {
    if (E) {
      const next = { amount: amt || E.amount, kind, category: kind === "transfer" ? "transfer" : cat, wallet, title: note || E.title, attachment: photo };
      const changed = Object.keys(next).some((k) => next[k] !== E[k]);
      if (changed) { app.up("txs", (all) => all.map((t) => (t.id === E.id ? { ...t, ...next } : t))); app.toast("Đã lưu thay đổi", "Hoàn tác", () => app.up("txs", (all) => all.map((t) => (t.id === E.id ? E : t)))); }
    }
    nav.pop();
  };
  const wIcon = (n) => (wallets.find((w) => w.name === n) || {}).icon || "wallet";
  const walletItems = () => [...walletRows(wallets, { byName: true }), ADD_WALLET];
  const catKeys = kind === "income" ? ["income", "savings", "other"] : [...SUGGESTED, ...Object.keys(CATEGORIES).filter((c) => !SUGGESTED.includes(c) && !["income", "transfer", "savings"].includes(c))];
  const sel = (label, icon, onClick, dim) => (
    <button type="button" onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 44, padding: 0, border: "none", background: "none", color: "var(--text-primary)", font: "500 17px/22px var(--font-sans)", cursor: "pointer", minWidth: 0, flex: "0 1 auto", animation: "mn-row-in var(--spring-smooth-dur) var(--spring-smooth) both" }}>
      <span style={{ display: "inline-flex", color: dim ? "var(--text-secondary)" : "inherit", flex: "none" }}><Icon name={icon} /></span>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
    </button>
  );
  const sep = (ch) => <span aria-hidden="true" style={{ flex: "none", color: ch === "→" ? "var(--info-text)" : "var(--text-tertiary)", font: "300 22px/1 var(--font-sans)" }}>{ch === "→" ? <Icon name="arrow-right" size={18} /> : "/"}</span>;

  return (
    <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 16px 0", flex: "none" }}>
        {E && <button type="button" onClick={leave} aria-label="Quay lại · tự lưu" style={{ ...pill, padding: 0, width: 44 }}><Icon name="arrow-left" /></button>}
        <button type="button" onClick={() => setSheet("date")} style={pill}>{date}</button>
        <button type="button" onClick={() => setSheet("rep")} aria-label={rep ? "Lặp lại " + rep : "Lặp lại"} aria-pressed={!!rep} style={{ ...pill, padding: rep ? "0 14px 0 12px" : 0, width: rep ? undefined : 44, background: rep ? "var(--bg-inverse)" : pill.background, color: rep ? "var(--text-inverse)" : pill.color }}><Icon name="repeat" size={20} />{rep && <span style={{ font: "500 14px/18px var(--font-sans)" }}>{rep}</span>}</button>
        <span style={{ flex: 1 }} />
        <button type="button" onClick={() => setSheet("more")} aria-label="Thêm" style={{ ...pill, padding: 0, width: 44 }}><Icon name="more-horizontal" /></button>
      </div>

      <div onClick={() => typing && setTyping(false)} style={{ flex: 1, minHeight: 96, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, padding: "0 16px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", maxWidth: "100%", color: TONE[kind], transition: "color var(--spring-snappy-dur) var(--spring-snappy)" }}>
          {kind !== "expense" && <span key={kind + roll} aria-hidden="true" style={{ font: "400 " + Math.round(fs * 0.7) + "px/1 var(--font-pixel)", marginRight: 6, animation: roll ? "mn-sign-in var(--step-digital) var(--step-6) both" : "none" }}>{kind === "income" ? "+" : "\u21c4"}</span>}
          {amt ? <Amount value={amt} bare animate size="xl" style={{ fontSize: fs, lineHeight: 1.05, letterSpacing: "-0.01em", color: "inherit" }} />
            : <span style={{ font: "400 " + fs + "px/1.05 var(--font-pixel)", color: "var(--text-primary)", opacity: 0.3 }}>0</span>}
          <span style={{ font: "500 " + Math.round(fs * 0.42) + "px/1 var(--font-sans)", color: "var(--text-secondary)", marginLeft: 6, flex: "none" }}>₫</span>
        </div>
        {typing ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", maxWidth: 300, height: 44, padding: "0 6px 0 16px", borderRadius: 9999, background: "var(--bg-secondary)", boxShadow: "inset 0 0 0 1.5px var(--focus-ring)", boxSizing: "border-box", animation: "mn-fade-in 150ms var(--ease-fade)" }} onClick={(e) => e.stopPropagation()}>
            <input ref={input} value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === "Enter" && setTyping(false)} placeholder="Thêm ghi chú…" aria-label="Ghi chú" style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", font: "var(--type-body)", color: "var(--text-primary)", padding: 0 }} />
            <button type="button" onClick={() => setTyping(false)} aria-label="Xong" style={{ width: 32, height: 32, border: "none", borderRadius: 9999, background: "var(--bg-inverse)", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0, flex: "none" }}><Icon name="check" size={18} /></button>
          </div>
        ) : (
          <button type="button" onClick={(e) => { e.stopPropagation(); setTyping(true); }} style={{ ...pill, maxWidth: 300, padding: photo && !E ? "0 16px 0 6px" : "0 18px", color: note ? "var(--text-primary)" : "var(--text-secondary)", background: "var(--bg-primary)" }}>
            {photo && !E && <span style={{ width: 32, height: 32, borderRadius: 9999, background: "var(--pattern-dither-25)", border: "var(--border-1) solid var(--border-default)", boxSizing: "border-box", flex: "none", animation: "mn-pop var(--spring-bouncy-dur) var(--spring-bouncy) both" }} />}
            {voice ? <><span>Đang nghe</span><PixelLoader /></> : <><Icon name="notes" size={18} /><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{note || "Thêm ghi chú"}</span></>}
          </button>
        )}
        {E && photo && <button type="button" onClick={() => setSheet("more")} aria-label="Ảnh đính kèm" style={{ width: 64, height: 64, borderRadius: 14, border: "none", background: "var(--pattern-dither-25)", boxShadow: "inset 0 0 0 1px var(--border-default)", cursor: "pointer", padding: 0 }} />}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 16px 4px 24px", flex: "none" }}>
        <div key={kind === "transfer" ? "t" : "e"} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 12 }}>
          {kind === "transfer"
            ? <>{sel(wallet, wIcon(wallet), () => setSheet("wallet"))}{sep("→")}{sel(to, wIcon(to), () => setSheet("to"))}</>
            : <>{sel(wallet, wIcon(wallet), () => setSheet("wallet"))}{sep("/")}{sel(CATEGORIES[cat].label, CATEGORIES[cat].icon, () => setSheet("cat"))}</>}
        </div>
        {!E && <button type="button" onClick={save} aria-label="Lưu" aria-disabled={!amt} data-haptic="success"
          style={{ width: 60, height: 60, flex: "none", border: "none", borderRadius: 9999, background: amt ? "var(--bg-inverse)" : "var(--bg-tertiary)", color: amt ? "var(--text-inverse)" : "var(--text-disabled)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: amt ? "pointer" : "default", boxShadow: amt ? "0 6px 18px rgba(0,0,0,.18)" : "none", transform: amt ? "scale(1)" : "scale(.94)", transition: "background 150ms var(--ease-fade), transform var(--spring-bouncy-dur) var(--spring-bouncy), box-shadow 150ms var(--ease-fade)" }}>
          <Icon name="arrow-right" size={26} />
        </button>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", padding: "8px 16px 8px", flex: "none", opacity: typing ? 0.25 : 1, pointerEvents: typing ? "none" : undefined, transition: "opacity 150ms var(--ease-fade)" }}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "back"].map((k) => <Key key={k} k={k} onKey={onKey} />)}
      </div>

      {sheet === "cat" && <FloatSheet title="Danh mục" onClose={() => setSheet(null)} top={<div style={{ display: "flex", justifyContent: "center" }}><SegmentedControl options={[{ value: "expense", label: "Chi" }, { value: "income", label: "Thu" }, { value: "transfer", label: "Chuyển" }]} value={kind} onChange={setK} style={{ width: 252, height: 36 }} /></div>}>
        {(close) => kind === "transfer"
          ? <div style={{ display: "flex", flexDirection: "column", gap: 8 }}><span style={{ font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)", padding: "0 4px" }}>Đến ví</span><Group items={walletItems().filter((w) => w.value !== wallet)} value={to} onPick={(v) => { setTo(v); close(); }} /></div>
          : <Group items={catKeys.map((c, i) => ({ value: c, label: CATEGORIES[c].label, icon: CATEGORIES[c].icon, meta: kind === "expense" && i < SUGGESTED.length ? "gợi ý" : undefined }))} value={cat} onPick={(v) => { setCat(v); close(); }} />}
      </FloatSheet>}
      {(sheet === "wallet" || sheet === "to") && <FloatSheet title={sheet === "to" ? "Đến ví" : kind === "transfer" ? "Từ ví" : "Ví"} onClose={() => setSheet(null)}>
        {(close) => <Group items={walletItems().filter((w) => sheet !== "to" || w.value !== wallet)} value={sheet === "to" ? to : wallet} onPick={(v) => { if (v === "__add") { close(() => addWallet(app, nav)); return; } if (sheet === "to") setTo(v); else { setWallet(v); if (v === to) setTo(wallet); } close(); }} />}
      </FloatSheet>}
      {sheet === "date" && <FloatSheet title="Ngày" onClose={() => setSheet(null)}>
        {(close) => <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Group items={[{ value: "Hôm nay", label: "Hôm nay", icon: "calendar" }, { value: "Hôm qua", label: "Hôm qua", icon: "calendar" }, { value: "Sáng nay · 07:30", label: "Sáng nay 07:30", icon: "calendar", meta: "giờ hay mua" }]} value={date} onPick={(v) => { setDate(v); close(); }} />
          <div style={{ borderRadius: 20, background: "var(--bg-primary)", padding: 12 }}><DatePicker onChange={(d) => { setDate(String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0")); close(); }} /></div>
        </div>}
      </FloatSheet>}
      {sheet === "rep" && <FloatSheet title="Lặp lại" onClose={() => setSheet(null)}>
        {(close) => <Group items={[{ value: "none", label: "Không lặp" }, { value: "Hằng tuần", label: "Hằng tuần" }, { value: "Hằng tháng", label: "Hằng tháng", meta: "ngày 14" }, { value: "Hằng năm", label: "Hằng năm" }]} value={rep || "none"} onPick={(v) => { setRep(v === "none" ? null : v); close(); }} />}
      </FloatSheet>}
      {sheet === "more" && <FloatSheet title="Thêm" onClose={() => setSheet(null)}>
        {(close) => <Group items={[{ value: "photo", label: photo ? "Bỏ ảnh đính kèm" : "Đính kèm ảnh", icon: "camera" }, { value: "voice", label: "Ghi chú giọng nói", icon: "mic" }, { value: "kind", label: kind === "transfer" ? "Chuyển về khoản chi" : "Chuyển giữa ví", icon: "arrows-horizontal" }, ...(E ? [{ value: "dup", label: "Nhân bản", icon: "copy" }, { value: "del", label: "Xoá giao dịch", icon: "trash", danger: true }] : [])]} onPick={(v) => { close(); if (v === "dup") { app.addTxs([{ ...E, id: undefined, fresh: undefined }]); nav.pop(); app.toast("Đã nhân bản “" + E.title + "”"); return; } if (v === "del") { nav.pop(); setTimeout(() => app.removeTx(E.id), 220); app.toast("Đã xoá “" + E.title + "”", "Hoàn tác", () => app.restoreTx(E), "warning"); return; } if (v === "photo") setPhoto(!photo); if (v === "voice") { haptic("medium", "Voice note"); setVoice(true); } if (v === "kind") setK(kind === "transfer" ? "expense" : "transfer"); }} />}
      </FloatSheet>}
    </div>
  );
}
