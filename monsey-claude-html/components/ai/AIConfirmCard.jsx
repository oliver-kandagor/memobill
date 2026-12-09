import React, { useState } from "react";
import { Icon } from "../core/Icon.jsx";
import { Button } from "../core/Button.jsx";
import { Chip } from "../core/Chip.jsx";
import { CategoryIcon, CATEGORIES } from "../core/CategoryIcon.jsx";
import { Amount, formatMoney } from "../money/Amount.jsx";

function Field({ label, children, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44, padding: "0 16px", width: "100%", background: "transparent", border: "none", borderTop: "var(--border-1) solid var(--border-default)", textAlign: "left", cursor: "pointer", color: "var(--text-primary)" }}>
      <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)", width: 84, flex: "none" }}>{label}</span>
      <span style={{ flex: 1, minWidth: 0, font: "var(--type-body)", display: "flex", alignItems: "center", gap: 8 }}>{children}</span>
      <span style={{ color: "var(--text-tertiary)", display: "inline-flex" }}><Icon name="chevron-right" /></span>
    </button>
  );
}

/** Parsed transaction(s) awaiting confirmation. Variants: single (editable inline) · multi · uncertain (asks a question). */
export function AIConfirmCard({ transactions = [], source = "text", question, options = [], onAnswer, onSave, onEdit, onField, saving, style }) {
  const [items, setItems] = useState(transactions);
  const [editing, setEditing] = useState(false);
  const [pick, setPick] = useState(null);
  const multi = items.length > 1;
  const uncertain = !!question;
  const src = { text: "Từ tin nhắn", voice: "Từ giọng nói", receipt: "Từ ảnh hoá đơn", screenshot: "Từ ảnh chuyển khoản" }[source];
  const total = items.reduce((s, t) => s + (t.kind === "income" ? 1 : -1) * Math.abs(t.amount), 0);
  const t0 = items[0] || {};
  return (
    <div style={{ border: "var(--border-1) solid var(--border-strong)", background: "var(--bg-primary)", color: "var(--text-primary)", ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, height: 40, padding: "0 8px 0 12px", background: uncertain ? "var(--warning-fill)" : "var(--bg-inverse)", color: uncertain ? "var(--warning-on)" : "var(--text-inverse)", borderBottom: "none" }}>
        <Icon name={uncertain ? "warning-box" : "zap"} />
        <span style={{ font: "var(--type-label)", flex: 1 }}>{uncertain ? "AI không chắc chắn" : multi ? "AI tìm thấy " + items.length + " giao dịch" : "AI đã ghi nhận"}</span>
        <span style={{ font: "var(--type-mono-small)", opacity: 1 }}>{src}</span>
      </div>
      {uncertain && (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, borderBottom: "var(--border-1) solid var(--border-default)" }}>
          <p style={{ margin: 0, font: "var(--type-body)", textWrap: "pretty" }}>{question}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {options.map((o) => <Chip key={o} selected={pick === o} onClick={() => { setPick(o); onAnswer && onAnswer(o); }}>{o}</Chip>)}
          </div>
        </div>
      )}
      {!multi ? (
        <div>
          <div style={{ padding: "16px 16px 12px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
            {editing ? (
              <input autoFocus inputMode="numeric" defaultValue={Math.abs(t0.amount)} onBlur={(e) => { const n = parseInt(e.target.value.replace(/\D/g, "")) || 0; setItems([{ ...t0, amount: n }]); setEditing(false); }}
                style={{ font: "var(--type-display-m)", width: "100%", border: "none", borderBottom: "var(--border-2) solid var(--border-strong)", outline: "none", background: "transparent", color: "var(--text-primary)", padding: 0 }} />
            ) : (
              <button type="button" onClick={() => setEditing(true)} aria-label="Sửa số tiền" style={{ background: "none", border: "none", padding: 0, color: "inherit", cursor: "text", textAlign: "left" }}>
                <Amount value={t0.amount} kind={t0.kind || "expense"} size="m" />
              </button>
            )}
          </div>
          <Field label="Danh mục" onClick={() => onField && onField("category", 0)}><CategoryIcon category={t0.category} size={28} style={{ border: "none" }} />{(CATEGORIES[t0.category] || CATEGORIES.other).label}</Field>
          <Field label="Ví" onClick={() => onField && onField("wallet", 0)}>{t0.wallet}{t0.currency && t0.currency !== "VND" && <Chip variant="code">{t0.currency}</Chip>}</Field>
          <Field label="Ngày" onClick={() => onField && onField("date", 0)}><span style={{ font: "var(--type-mono-amount)", fontWeight: 400 }}>{t0.date}</span></Field>
          {t0.note && <Field label="Ghi chú" onClick={() => onField && onField("note", 0)}>{t0.note}</Field>}
        </div>
      ) : (
        <div>
          {items.map((t, i) => (
            <button key={i} type="button" onClick={() => onField && onField("item", i)} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 56, padding: "8px 16px", background: "transparent", border: "none", borderTop: i ? "var(--border-1) solid var(--border-default)" : "none", textAlign: "left", cursor: "pointer", color: "var(--text-primary)" }}>
              <CategoryIcon category={t.category} size={32} />
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                <span style={{ font: "var(--type-body)", fontWeight: 500 }}>{t.title || (CATEGORIES[t.category] || CATEGORIES.other).label}</span>
                <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{[t.wallet, t.date].filter(Boolean).join(" · ")}</span>
              </span>
              <Amount value={t.amount} kind={t.kind || "expense"} />
            </button>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 44, padding: "0 16px", borderTop: "var(--border-2) solid var(--border-strong)" }}>
            <span style={{ font: "var(--type-label)" }}>Tổng</span>
            <span style={{ font: "var(--type-mono-amount)", fontVariantNumeric: "var(--numeric)" }}>{formatMoney(total, "VND", { sign: true })}</span>
          </div>
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 12, borderTop: "var(--border-1) solid var(--border-default)" }}>
        <Button variant="secondary" icon="edit" onClick={onEdit}>Sửa</Button>
        <Button onClick={() => onSave && onSave(items)} loading={saving} disabled={uncertain && !pick}>{multi ? "Lưu tất cả" : "Lưu"}</Button>
      </div>
    </div>
  );
}
