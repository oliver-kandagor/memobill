import React, { useState } from "react";
import { TopAppBar } from "../../components/navigation/TopAppBar.jsx";
import { SegmentedControl } from "../../components/core/SegmentedControl.jsx";
import { ChatBubble } from "../../components/ai/ChatBubble.jsx";
import { AIConfirmCard } from "../../components/ai/AIConfirmCard.jsx";
import { AmountField } from "../../components/forms/AmountField.jsx";
import { Keypad, applyKey } from "../../components/forms/Keypad.jsx";
import { PickerSheet } from "../../components/forms/PickerSheet.jsx";
import { BottomSheet } from "../../components/overlays/BottomSheet.jsx";
import { DatePicker } from "../../components/forms/DatePicker.jsx";
import { CategoryIcon, CATEGORIES } from "../../components/core/CategoryIcon.jsx";
import { WALLETS } from "./data.js";

export function AIEntry({ entry, onClose, onSave }) {
  const [mode, setMode] = useState("AI");
  const [tx, setTx] = useState(entry.items);
  const [sheet, setSheet] = useState(null);
  const [expr, setExpr] = useState("");
  const [cat, setCat] = useState("food");
  const [answered, setAnswered] = useState(!entry.uncertain);
  const [key, setKey] = useState(0);
  const upd = (patch) => { setTx(tx.map((t, i) => (i === 0 ? { ...t, ...patch } : t))); setKey(key + 1); setSheet(null); };
  return (
    <>
      <TopAppBar title="Ghi chi tiêu" onClose={onClose} />
      <div style={{ padding: "12px 16px 0", flex: "none" }}><SegmentedControl size="sm" options={["AI", "Nhập tay"]} value={mode} onChange={setMode} /></div>
      {mode === "AI" ? (
        <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16, scrollbarWidth: "none" }}>
          <ChatBubble from="user" time="08:42">{entry.text}</ChatBubble>
          <ChatBubble>{entry.uncertain && !answered ? "Mình cần hỏi thêm một chút:" : tx.length > 1 ? "Mình đọc được " + tx.length + " món từ hoá đơn:" : "Mình hiểu như sau. Kiểm tra rồi bấm Lưu nhé."}</ChatBubble>
          <AIConfirmCard key={key} source={entry.source} transactions={tx}
            question={entry.uncertain && !answered ? "“Grab 85k” là đi xe hay đặt đồ ăn?" : undefined} options={["Di chuyển", "Ăn uống"]}
            onAnswer={(o) => { setTx([{ ...tx[0], category: o === "Di chuyển" ? "transport" : "food" }]); setAnswered(true); setKey(key + 1); }}
            onField={(f) => setSheet(f)} onEdit={() => setMode("Nhập tay")} onSave={(items) => onSave(items)} />
        </div>
      ) : (
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <AmountField expression={expr} />
          <button type="button" onClick={() => setSheet("manual-cat")} style={{ display: "flex", alignItems: "center", gap: 12, height: 56, padding: "0 16px", background: "none", border: "none", borderBottom: "var(--border-1) solid var(--border-default)", color: "var(--text-primary)", font: "var(--type-body)", cursor: "pointer" }}>
            <CategoryIcon category={cat} size={32} />{CATEGORIES[cat].label}<span style={{ marginLeft: "auto", font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>Tiền mặt · 14/10</span>
          </button>
          <div style={{ flex: 1 }} />
          <Keypad onKey={(k) => k === "done" ? expr && onSave([{ amount: Math.abs(parseInt(applyKey(expr, "="))), category: cat, kind: "expense", wallet: "Tiền mặt" }]) : setExpr(applyKey(expr, k))} />
        </div>
      )}
      {sheet === "category" && <PickerSheet type="category" value={tx[0].category} onSelect={(c) => upd({ category: c })} onClose={() => setSheet(null)} />}
      {sheet === "manual-cat" && <PickerSheet type="category" value={cat} onSelect={(c) => { setCat(c); setSheet(null); }} onClose={() => setSheet(null)} />}
      {sheet === "wallet" && <PickerSheet type="wallet" wallets={WALLETS} value={WALLETS.find((w) => w.name === tx[0].wallet)?.id} onSelect={(id) => upd({ wallet: WALLETS.find((w) => w.id === id).name, currency: WALLETS.find((w) => w.id === id).currency })} onClose={() => setSheet(null)} />}
      {sheet === "date" && <BottomSheet title="Chọn ngày" onClose={() => setSheet(null)}><DatePicker onChange={(d) => upd({ date: String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear() })} /><div style={{ height: 16 }} /></BottomSheet>}
    </>
  );
}
