import React, { useState } from "react";
import { Icon } from "../../components/core/Icon.jsx";
import { Amount } from "../../components/money/Amount.jsx";
import { haptic } from "../../components/core/motion.js";
import { FloatSheet, Group } from "./compact.jsx";
import { Key } from "./Manual.jsx";

/* Thêm ví — compact entry pattern. Hero = starting balance · inline attributes "Ngân hàng / Tên ví / VND" · keypad · round ✓.
   Credit card: balance is what you owe (shown red with "−"). */
const TYPES = [["cash", "Tiền mặt", "wallet"], ["bank", "Ngân hàng", "credit-card"], ["ewallet", "Ví điện tử", "device-phone"], ["credit", "Thẻ tín dụng", "credit-card"]];
const NAMES = { cash: ["Tiền mặt", "Két sắt"], bank: ["Techcombank", "MB Bank", "ACB", "TPBank"], ewallet: ["ZaloPay", "ShopeePay", "VNPay"], credit: ["Thẻ tín dụng TCB", "Thẻ tín dụng VPBank"] };
const pill = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: 44, minWidth: 44, padding: 0, width: 44, border: "none", borderRadius: 9999, background: "var(--bg-primary)", color: "var(--text-primary)", boxShadow: "var(--shadow-pill)", cursor: "pointer", flex: "none" };

export function WalletNew({ app, nav }) {
  const [type, setType] = useState("bank");
  const [name, setName] = useState("Techcombank");
  const [cur, setCur] = useState("VND");
  const [val, setVal] = useState("");
  const [sheet, setSheet] = useState(null);
  const amt = parseInt(val) || 0;
  const debt = type === "credit";
  const digits = amt ? String(amt).replace(/\B(?=(\d{3})+(?!\d))/g, ".") : "0";
  const fs = Math.max(30, Math.min(64, Math.floor(300 / (digits.length * 0.64 + 1.4))));
  const onKey = (k) => setVal((v) => (k === "back" ? v.slice(0, -1) : (!v && (k === "0" || k === "000")) || v.length + k.length > 12 ? v : v + k));
  const save = () => {
    haptic("success", "Wallet added");
    const id = "w" + Date.now();
    const t = TYPES.find((x) => x[0] === type);
    app.up("wallets", (all) => [...all, { id, name, type, balance: debt ? -amt : amt, icon: t[2], ...(cur !== "VND" ? { currency: cur } : {}) }]);
    nav.pop();
    app.toast("Đã thêm ví “" + name + "”", "Hoàn tác", () => app.up("wallets", (all) => all.filter((w) => w.id !== id)));
  };
  const sel = (label, fn) => <button type="button" onClick={fn} style={{ border: "none", background: "none", padding: "6px 0", font: "500 17px/22px var(--font-sans)", color: "var(--text-primary)", textDecoration: "underline", textDecorationColor: "var(--border-control)", textUnderlineOffset: 5, cursor: "pointer", whiteSpace: "nowrap" }}>{label}</button>;
  const sep = <span aria-hidden="true" style={{ color: "var(--text-tertiary)", font: "400 17px/22px var(--font-sans)" }}>/</span>;
  const typeLabel = TYPES.find((x) => x[0] === type)[1];
  return (
    <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 16px 0", flex: "none" }}>
        <button type="button" onClick={() => nav.pop()} aria-label="Đóng" style={pill}><Icon name="close" /></button>
        <span style={{ flex: 1, textAlign: "center", font: "600 16px/22px var(--font-sans)" }}>Thêm ví</span>
        <span style={{ width: 44 }} />
      </div>
      <div style={{ flex: 1, minHeight: 96, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, padding: "0 16px" }}>
        <span style={{ font: "500 15px/20px var(--font-sans)", color: "var(--text-secondary)" }}>{debt ? "Dư nợ hiện tại" : "Số dư ban đầu"}</span>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", maxWidth: "100%", color: debt && amt ? "var(--negative-text)" : "var(--text-primary)" }}>
          {debt && amt > 0 && <span style={{ font: "400 " + Math.round(fs * 0.7) + "px/1 var(--font-pixel)", marginRight: 4 }}>{"\u2212"}</span>}
          {amt ? <Amount value={amt} bare animate size="xl" style={{ fontSize: fs, lineHeight: 1.05, color: "inherit" }} /> : <span style={{ font: "400 " + fs + "px/1.05 var(--font-pixel)", opacity: 0.3 }}>0</span>}
          <span style={{ font: "500 " + Math.round(fs * 0.42) + "px/1 var(--font-sans)", color: "var(--text-secondary)", marginLeft: 6 }}>{cur === "VND" ? "₫" : "$"}</span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "4px 16px 4px 24px", flex: "none" }}>
        <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0 10px" }}>{sel(typeLabel, () => setSheet("type"))}{sep}{sel(name, () => setSheet("name"))}{sep}{sel(cur, () => setSheet("cur"))}</div>
        <button type="button" onClick={save} aria-label="Lưu ví" data-haptic="success" style={{ width: 60, height: 60, flex: "none", border: "none", borderRadius: 9999, background: "var(--bg-inverse)", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "var(--shadow-round, 0 6px 18px rgba(0,0,0,.18))" }}><Icon name="check" size={26} /></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", padding: "8px 16px 8px", flex: "none" }}>
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "back"].map((k) => <Key key={k} k={k} onKey={onKey} />)}
      </div>
      {sheet === "type" && <FloatSheet title="Loại ví" onClose={() => setSheet(null)}>{(close) => <Group value={type} items={TYPES.map(([v, l, ic]) => ({ value: v, label: l, icon: ic }))} onPick={(v) => { setType(v); setName(NAMES[v][0]); close(); }} />}</FloatSheet>}
      {sheet === "name" && <FloatSheet title="Tên ví" onClose={() => setSheet(null)}>{(close) => <Group value={name} items={NAMES[type].map((n) => ({ value: n, label: n, raw: true }))} onPick={(v) => { setName(v); close(); }} />}</FloatSheet>}
      {sheet === "cur" && <FloatSheet title="Tiền tệ" onClose={() => setSheet(null)}>{(close) => <Group value={cur} items={[{ value: "VND", label: "VND · ₫", raw: true }, { value: "USD", label: "USD · $", raw: true }]} onPick={(v) => { setCur(v); close(); }} />}</FloatSheet>}
    </div>
  );
}
