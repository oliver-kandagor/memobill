export const WALLETS = [
  { id: "cash", name: "Tiền mặt", balance: 1250000 },
  { id: "vcb", name: "Vietcombank", balance: 24300000, icon: "credit-card" },
  { id: "momo", name: "MoMo", balance: 860000, icon: "wallet" },
  { id: "wise", name: "Wise", currency: "USD", balance: 320.4, icon: "credit-card" },
];
export const INITIAL_GROUPS = [
  { label: "Hôm nay · 14/10", items: [
    { category: "food", title: "Phở Thìn", note: "Bữa sáng", wallet: "Tiền mặt", time: "08:42", amount: 65000, kind: "expense" },
    { category: "transport", title: "Grab", note: "Đi làm", wallet: "MoMo", time: "08:05", amount: 46000, kind: "expense", attachment: true },
  ] },
  { label: "Hôm qua · 13/10", items: [
    { category: "income", title: "Lương tháng 10", wallet: "Vietcombank", time: "09:00", amount: 18500000, kind: "income" },
    { kind: "transfer", title: "Sang Quỹ du lịch", note: "VCB → Tiết kiệm", time: "09:10", amount: 2000000 },
    { category: "bills", title: "Tiền điện T10", wallet: "MoMo", time: "20:31", amount: 684000, kind: "expense", attachment: true },
    { category: "shopping", title: "Steam", wallet: "Wise", currency: "USD", time: "22:14", amount: 19.99, kind: "expense" },
  ] },
];
export const groupTotal = (g) => g.items.reduce((s, t) => s + (t.currency && t.currency !== "VND" ? 0 : t.kind === "income" ? t.amount : t.kind === "expense" ? -t.amount : 0), 0);
/** Toy parser standing in for the AI. */
export function parse(text) {
  const t = text.toLowerCase();
  const m = t.match(/(\d+[.,]?\d*)\s*(k|tr|nghìn|triệu)?/);
  let amount = 45000;
  if (m) { const n = parseFloat(m[1].replace(",", ".")); amount = /tr|triệu/.test(m[2] || "") ? n * 1e6 : /k|nghìn/.test(m[2] || "") ? n * 1000 : n; }
  const cat = /cà phê|cafe|phở|ăn|cơm|trà/.test(t) ? "food" : /grab|xe|xăng|taxi/.test(t) ? "transport" : /điện|nước|internet/.test(t) ? "bills" : /lương|thưởng/.test(t) ? "income" : "other";
  const uncertain = /grab/.test(t) && !/xe|đi/.test(t);
  return { tx: { amount: Math.round(amount), category: uncertain ? "other" : cat, kind: cat === "income" ? "income" : "expense", wallet: "Tiền mặt", date: "14/10/2026", note: text.length < 40 ? text : undefined }, uncertain };
}
