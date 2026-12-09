export const TODAY = "2026-10-14";
export const HOURLY = 105000;
export const FX = { USD: 25400 };
export const WALLETS = [
  { id: "cash", name: "Tiền mặt", type: "cash", balance: 1250000 },
  { id: "vcb", name: "Vietcombank", type: "bank", balance: 24300000, icon: "credit-card" },
  { id: "momo", name: "MoMo", type: "ewallet", balance: 860000, icon: "device-phone" },
  { id: "wise", name: "Wise", type: "bank", currency: "USD", balance: 320.4, icon: "credit-card" },
  { id: "visa", name: "Thẻ tín dụng VCB", type: "credit", balance: -2350000, icon: "credit-card" },
];
/* Cash flow — In = income · Out = expenses (own-wallet transfers excluded) · Net = In − Out · Savings rate = Net ÷ In.
   "Set aside" = transfers into Goals / Tower, shown separately (not part of Out). */
export const CASHFLOW = {
  pos: { in: 15000000, out: 11800000, prevNet: 2400000, forecast: 2800000, weeks: [1400000, -600000, 1900000, 500000],
    sources: [["salary", "Lương", "ACME · hằng tháng", 12500000], ["freelance", "Freelance", "2 dự án", 2000000], ["other", "Khác", "Hoàn tiền, lãi", 500000]],
    setAside: [["goals", "Mục tiêu", 2000000], ["tower", "Tháp tài sản", 1000000]], netWorthDelta: 3100000 },
  neg: { in: 10700000, out: 11800000, prevNet: 2400000, forecast: -1400000, weeks: [-300000, -900000, 600000, -500000],
    sources: [["salary", "Lương", "ACME · hằng tháng", 10200000], ["other", "Khác", "Hoàn tiền, lãi", 500000]],
    setAside: [["goals", "Mục tiêu", 0], ["tower", "Tháp tài sản", 0]], netWorthDelta: -1300000 },
};
export const SALARY_GUESS = { amount: 12500000, from: "ACME", cadence: "hằng tháng", day: 13 };
let n = 0; const t = (d, time, category, title, amount, kind, wallet, extra = {}) => ({ id: "t" + ++n, date: d, time, category, title, amount, kind, wallet, ...extra });
export const TXS = [
  t("2026-10-14", "08:42", "food", "Phở Thìn", 65000, "expense", "Tiền mặt", { note: "Bữa sáng" }),
  t("2026-10-14", "08:05", "transport", "Grab", 46000, "expense", "MoMo", { note: "Đi làm", attachment: true }),
  t("2026-10-13", "22:14", "shopping", "Steam", 19.99, "expense", "Wise", { currency: "USD" }),
  t("2026-10-13", "20:31", "bills", "Tiền điện T10", 684000, "expense", "MoMo", { attachment: true, recurring: true }),
  t("2026-10-13", "09:10", "transfer", "Sang Quỹ du lịch", 2000000, "transfer", "Vietcombank", { note: "VCB → Tiết kiệm" }),
  t("2026-10-13", "09:00", "income", "ACME · Lương tháng 10", 12500000, "income", "Vietcombank"),
  t("2026-10-07", "16:20", "income", "Freelance — logo Bếp Nhà", 2000000, "income", "Vietcombank"),
  t("2026-10-12", "15:20", "food", "Highlands Coffee", 65000, "expense", "MoMo", { note: "Trà sen vàng", discretionary: true }),
  t("2026-10-12", "12:10", "food", "Cơm tấm Ba Ghiền", 75000, "expense", "Tiền mặt"),
  t("2026-10-11", "21:40", "shopping", "Shopee — áo khoác", 420000, "expense", "Vietcombank", { discretionary: true, worth: "waste" }),
  t("2026-10-11", "19:00", "entertainment", "CGV — Dune 3", 180000, "expense", "MoMo", { discretionary: true, worth: "worth" }),
  t("2026-10-10", "18:30", "health", "Pharmacity", 135000, "expense", "Tiền mặt"),
  t("2026-10-09", "07:50", "education", "Khoá IELTS online", 1200000, "expense", "Vietcombank", { worth: "worth" }),
  t("2026-10-08", "20:15", "food", "Baemin — trà sữa", 89000, "expense", "MoMo", { discretionary: true, worth: "ok" }),
  t("2026-10-05", "10:00", "housing", "Tiền nhà T10", 6500000, "expense", "Vietcombank", { recurring: true }),
];
export const BUDGETS = [
  { category: "food", limit: 3000000, spent: 2340000, projected: 2900000 },
  { category: "shopping", limit: 1500000, spent: 1620000 },
  { category: "transport", limit: 1200000, spent: 540000, projected: 1100000 },
  { category: "entertainment", limit: 800000, spent: 260000 },
];
export const GOALS = [
  { id: "g1", name: "Quỹ dự phòng 3 tháng", tier: 0, saved: 7500000, target: 7500000, monthly: 0, due: "Đã đủ" },
  { id: "g2", name: "Du lịch Đà Lạt", tier: 1, saved: 6400000, target: 10000000, monthly: 1800000, due: "12/2026" },
  { id: "g3", name: "Laptop mới", tier: 1, saved: 8000000, target: 25000000, monthly: 2100000, due: "06/2027" },
];
const H = 3.6e6, NOW = Date.now();
export const WAITLIST = [
  { id: "w1", name: "Tai nghe Sony WH-1000XM5", price: 6490000, source: "Shopee", endsAt: NOW + 18 * H + 42e4, totalHours: 48 },
  { id: "w2", name: "Giày chạy Nike Pegasus 41", price: 3290000, source: "Tiki", endsAt: NOW - 1000, totalHours: 24 },
  { id: "w3", name: "Ghế công thái học", price: 4200000, source: "Link sản phẩm", endsAt: NOW + 5 * 24 * H, totalHours: 168 },
];
export const SAVED_BY_SKIP = 9780000;
export const RECURRING = [
  { id: "r1", type: "essential", name: "Tiền nhà", category: "housing", amount: 6500000, cycle: "month", day: 1, dueIn: 18, wallet: "Vietcombank", history: [6000000, 6000000, 6500000, 6500000, 6500000, 6500000] },
  { id: "r2", type: "essential", name: "Internet FPT", category: "bills", amount: 220000, cycle: "month", day: 15, dueIn: 1, wallet: "MoMo", history: [200000, 200000, 220000, 220000, 220000, 220000] },
  { id: "r3", type: "essential", name: "Tiền điện", category: "bills", amount: 684000, cycle: "month", day: 20, dueIn: 6, wallet: "MoMo", paid: true, variable: true, history: [540000, 610000, 720000, 810000, 702000, 684000] },
  { id: "r4", type: "sub", name: "Netflix Premium", category: "entertainment", amount: 260000, cycle: "month", day: 18, dueIn: 4, wallet: "Visa •• 4021", cancel: "Website", history: [220000, 220000, 260000, 260000, 260000, 260000], worth: "ok", usage: "Xem 3 lần trong 30 ngày" },
  { id: "r5", type: "sub", name: "YouTube Premium", category: "entertainment", amount: 79000, cycle: "month", day: 9, dueIn: 26, wallet: "Google Play", cancel: "Google Play", history: [79000, 79000, 79000, 79000, 79000, 79000], worth: "worth" },
  { id: "r6", type: "sub", name: "iCloud+ 200GB", category: "other", amount: 59000, cycle: "month", day: 22, dueIn: 8, wallet: "App Store", cancel: "App Store", history: [59000, 59000, 59000, 59000, 59000, 59000], worth: "worth" },
  { id: "r7", type: "sub", name: "Duolingo Super", category: "education", amount: 899000, cycle: "year", day: 3, month: 2, dueIn: 111, wallet: "App Store", cancel: "App Store", history: [899000], worth: "waste", usage: "Lần mở gần nhất: 47 ngày trước" },
  { id: "r8", type: "sub", name: "Gym CitiGym", category: "health", amount: 650000, cycle: "month", day: 25, dueIn: 11, wallet: "Vietcombank", cancel: "Liên hệ", history: [650000, 650000, 650000, 650000, 650000, 650000], worth: "waste", usage: "Check-in 1 lần tháng này" },
  { id: "r9", type: "installment", name: "Trả góp iPhone 16", category: "shopping", amount: 2290000, cycle: "month", day: 10, dueIn: 27, wallet: "Home Credit", installment: { paid: 5, total: 12 }, history: [2290000, 2290000, 2290000, 2290000, 2290000] },
  { id: "r10", type: "sub", name: "Phí gửi xe", category: "transport", amount: 150000, cycle: "month", day: 5, wallet: "Tiền mặt", detected: true, history: [150000, 150000, 150000] },
  { id: "r11", type: "sub", name: "Spotify Premium", category: "entertainment", amount: 59000, cycle: "month", day: 22, wallet: "MoMo", detected: true, cancel: "Website", history: [59000, 59000, 59000] },
];
export const monthly = (r) => (r.cycle === "year" ? Math.round(r.amount / 12) : r.amount);
export const cadenceText = (r) => (r.cycle === "year" ? "Hằng năm · " + r.day + "/" + String(r.month).padStart(2, "0") : "Hằng tháng · ngày " + r.day);
export const DEBTS = [
  { id: "d1", person: "Trần Huy", direction: "lend", total: 3000000, paid: 1000000, due: "30/11", note: "Vé concert" },
  { id: "d2", person: "Lan", direction: "lend", total: 450000, paid: 0, due: "20/10", note: "Ăn tối" },
  { id: "d3", person: "Mẹ", direction: "borrow", total: 20000000, paid: 12000000, note: "Mua xe" },
];
export const ASSETS = [
  { id: "a0", tier: 0, kind: "bank", name: "TK dự phòng Techcombank", sub: "Không kỳ hạn · rút ngay", value: 7500000 },
  { id: "a1", tier: 1, kind: "savings", name: "Sổ tiết kiệm VCB", sub: "5,8%/năm · 12 tháng · đáo hạn 12/03/2027", value: 50000000, change: 1450000, changePct: 2.9 },
  { id: "a2", tier: 1, kind: "gold", name: "Nhẫn 9999", sub: "5 chỉ · giá mua 7,6tr/chỉ", value: 42100000, change: 4100000, changePct: 10.8, live: true },
  { id: "a3", tier: 2, kind: "stock", name: "FPT", sub: "100 cp · giá vốn 128.000", value: 12350000, change: -450000, changePct: -3.5 },
  { id: "a4", tier: 2, kind: "fund", name: "Quỹ VESAF", sub: "245,3 CCQ", value: 6000000, change: 380000, changePct: 6.8 },
  { id: "a5", tier: 2, kind: "crypto", name: "Bitcoin", sub: "0,004 BTC", value: 9680000, change: 320000, changePct: 3.4, live: true },
];
export const TIER_META = [
  { label: "Dự phòng", desc: "Tiền rút được ngay để sống 3 tháng nếu mất thu nhập.", targetText: "3 tháng chi tiêu thực = 42.000.000 ₫", target: 42000000 },
  { label: "Tích luỹ", desc: "Tiền an toàn, sinh lãi: sổ tiết kiệm, vàng.", targetText: "Mục tiêu tự đặt", target: 120000000 },
  { label: "Tăng trưởng", desc: "Đầu tư dài hạn, chấp nhận biến động: cổ phiếu, quỹ, crypto.", targetText: "Mục tiêu tự đặt", target: 60000000 },
];
export const NETWORTH = [["T5", 128e6], ["T6", 134e6], ["T7", 141e6], ["T8", 139e6], ["T9", 152e6], ["T10", 163e6]].map(([label, value]) => ({ label, value }));
export const NOTIFS = [
  { id: 1, icon: "warning-box", title: "Mua sắm đã vượt ngân sách", body: "1.620.000 / 1.500.000 ₫ tháng này.", time: "09:12", to: ["budget", { category: "shopping" }], unread: true },
  { id: 2, icon: "hourglass", title: "Hết thời gian chờ: Giày Nike Pegasus 41", body: "Đến lúc quyết định mua hay bỏ qua.", time: "08:00", to: ["wait", { id: "w2" }], unread: true },
  { id: 3, icon: "mood-neutral", title: "Highlands hôm 12/10 có đáng không?", body: "Đánh giá để Monsey hiểu bạn hơn.", time: "Hôm qua", to: ["tx", { id: "t7" }], unread: true },
  { id: 4, icon: "calendar", title: "Internet FPT đến hạn ngày mai", body: "220.000 ₫ · ví MoMo", time: "Hôm qua", to: ["fixed", { id: "r2" }] },
  { id: 5, icon: "archive", title: "Sổ tiết kiệm VCB đáo hạn sau 149 ngày", body: "Lãi dự kiến 2.900.000 ₫", time: "12/10", to: ["asset", { id: "a1" }] },
];
export const CHATS = [
  { id: "c1", title: "Tháng này mình tiêu nhiều nhất vào gì?", date: "12/10" },
  { id: "c2", title: "Có nên mua tai nghe 6,5 triệu không?", date: "10/10" },
  { id: "c3", title: "Lập ngân sách cho tháng 11", date: "02/10" },
];
export const SUGGESTED = ["Tuần này mình chi bao nhiêu cho ăn uống?", "Còn bao lâu nữa đủ tiền đi Đà Lạt?", "Khoản nào lặp lại mà mình quên huỷ?", "So sánh chi tiêu tháng này với tháng trước"];
/** Toy parser standing in for the AI. Supports several items separated by commas. */
export function parse(text) {
  return text.split(/,|\bvà\b/).map((s) => s.trim()).filter(Boolean).map((part) => {
    const p = part.toLowerCase();
    const m = p.match(/(\d+[.,]?\d*)\s*(k|tr|nghìn|triệu|đ)?/);
    let amount = 45000;
    if (m) { const v = parseFloat(m[1].replace(",", ".")); amount = /tr|triệu/.test(m[2] || "") ? v * 1e6 : /k|nghìn/.test(m[2] || "") ? v * 1000 : v; }
    const cat = /cà phê|cafe|phở|ăn|cơm|trà|bún/.test(p) ? "food" : /xe|xăng|taxi|be /.test(p) ? "transport" : /điện|nước|internet/.test(p) ? "bills" : /lương|thưởng/.test(p) ? "income" : /áo|giày|shopee|tiki/.test(p) ? "shopping" : "other";
    const uncertain = /^grab/.test(p) && !/xe|đi/.test(p);
    const date = /hôm qua/.test(p) ? "13/10/2026" : "14/10/2026";
    const title = part.replace(/(\d+[.,]?\d*)\s*(k|tr|nghìn|triệu|đ)?/, "").replace(/hôm qua|sáng nay|hôm nay/g, "").trim();
    return { amount: Math.round(amount), category: uncertain ? "other" : cat, kind: cat === "income" ? "income" : "expense", wallet: "Tiền mặt", date, title: title ? title[0].toUpperCase() + title.slice(1) : undefined, uncertain };
  });
}
export const vnDate = (iso) => { const [y, m, d] = iso.split("-"); return d + "/" + m; };
export function groupTxs(list) {
  const DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const map = {};
  list.forEach((x) => { (map[x.date] = map[x.date] || []).push(x); });
  return Object.keys(map).sort().reverse().map((d) => {
    const label = d === TODAY ? "Hôm nay" : d === "2026-10-13" ? "Hôm qua" : DOW[new Date(d).getDay()];
    const items = map[d].sort((a, b) => (a.time < b.time ? 1 : -1));
    const total = items.reduce((s, x) => s + (x.currency ? 0 : x.kind === "income" ? x.amount : x.kind === "expense" ? -x.amount : 0), 0);
    return { label: label + " · " + vnDate(d), total, items };
  });
}
