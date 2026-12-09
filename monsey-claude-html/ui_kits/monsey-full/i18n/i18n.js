/* Monsey i18n runtime. Default locale: English; second locale: Tiếng Việt.
   Source copy is Vietnamese; the catalog (en-a / en-b / en-c) maps source → English, RULES cover dynamic strings,
   and the number pass converts VN grouping (35.000 ₫ · 1,2tr) to the chosen number format (35,000 ₫ · 1.2M).
   The prototype applies the catalog to the rendered device subtree (text, aria-label, placeholder, title, alt) so every screen
   switches live; production should call t(key) at render time with the same catalog. */
import { EN_A } from "./en-a.js";
import { EN_B } from "./en-b.js";

const EN_C = {
  "Bắt đầu": "Get started", "Đã có tài khoản?": "Have an account?", "Đăng nhập": "Log in", "Đã có tài khoản? Đăng nhập": "Have an account? Log in", "Chạm để xem tiếp": "Tap to continue",
  "Hôm nay": "Today", "Ngôn ngữ": "Language", "Định dạng số": "Number format", "Theo hệ thống": "System default", "Theo ngôn ngữ": "Match language",
  "Tạo khoản": "New item",
  "Lượt AI": "AI logs", "Hiệu ứng LED": "LED effects", "Biểu tượng app": "App icon", "Chỉ hiện ở chế độ Tối: số phát sáng kiểu ma trận điểm, đèn báo trạng thái, tháp phát sáng.": "Dark mode only: dot-matrix glowing numbers, indicator lights, a glowing tower.",
  "LED glow, indicator lights and app icons come with Pro. Dark mode stays free.": "LED glow, indicator lights and app icons come with Pro. Dark mode stays free.", "Chung": "General", "Đã bắt đầu dùng thử Pro 7 ngày": "Your 7-day Pro trial has started", "Hết lượt AI tháng này": "Out of AI logs this month",
  "Xem 1 quảng cáo để nhận +5 lượt AI. Ghi tay và từ thông báo ngân hàng vẫn không giới hạn.": "Watch one ad to get +5 AI logs. Manual and bank-notification logging stay unlimited.", "+5 lượt AI": "+5 AI logs",
  "Xem tháng này sẽ kết thúc ra sao": "See where you'll end the month", "Mở dự báo tháng này": "Unlock this month's forecast", "Xem 1 quảng cáo để mở dự báo cuối tháng 10. Pro luôn có dự báo.": "Watch one ad to unlock the October forecast. Pro always has it.", "Đã mở dự báo tháng này": "This month's forecast unlocked",
  "Bản Free xem được tháng này và tháng trước. Pro: toàn bộ lịch sử và khoảng tuỳ chọn.": "Free covers this month and last. Pro adds full history and custom ranges.",
  "Mở 1 gợi ý tiết kiệm": "Unlock 1 way to save", "Xem 1 quảng cáo để mở 1 gợi ý cắt giảm. Pro mở tất cả, kèm lịch sử giá.": "Watch one ad to unlock one suggestion. Pro unlocks all of them, plus price history.",
  "Bản Free có 3 ví. Pro: không giới hạn ví, thêm ví chung với người thân.": "Free includes 3 wallets. Pro: unlimited wallets, plus shared wallets with family.",
  "AI không giới hạn": "Unlimited AI", "Ghi và hỏi Monsey bao nhiêu cũng được": "Log and ask Monsey as much as you like", "Biết trước cuối tháng": "Know where you'll end the month", "Dự báo số dư, toàn bộ lịch sử, khoảng tuỳ chọn": "Balance forecast, full history, custom ranges",
  "Không quảng cáo": "No ads", "Và giao diện LED, icon app riêng": "Plus LED theme and app icons", "Hằng tháng": "Monthly", "Hằng năm": "Yearly", "49.000 ₫ / tháng": "49,000 ₫ / month", "≈ 16.600 ₫ / tháng · dùng thử 7 ngày": "≈ 16,600 ₫ / month · 7-day free trial",
  "Dùng thử 7 ngày miễn phí": "Start 7-day free trial", "Đăng ký 49.000 ₫ / tháng": "Subscribe · 49,000 ₫ / month", "Khôi phục giao dịch mua": "Restore purchases", "Monsey Pro · đang dùng": "Monsey Pro · active",
  "Tháng này": "This month", "Thu": "In", "Chi": "Out", "vượt chi": "overspent", "Dòng tiền ròng": "Net cash flow", "Tiền đi đâu": "Where it went", "Tiền từ đâu": "Where it came from", "Để riêng": "Set aside",
  "Lương": "Salary", "Freelance": "Freelance", "ACME · hằng tháng": "ACME · monthly", "2 dự án": "2 projects", "Hoàn tiền, lãi": "Refunds, interest", "Tháp tài sản": "Wealth Tower",
  "Chuyển giữa ví của bạn không tính vào Thu / Chi.": "Transfers between your own wallets aren't counted as In / Out.", "AI phát hiện": "AI spotted", "Đây có phải lương của bạn?": "Is this your salary?", "Đúng": "Yes", "Không": "No",
  "từ": "from", "hằng tháng": "monthly", "Ngày lương: 13 · Được tiêu tính theo kỳ lương": "Payday: the 13th · Safe to spend now follows your pay cycle",
  "Ghi thu nhập để xem bạn để dành được bao nhiêu": "Log your income to see what you save", "Ghi thu nhập bằng giọng nói": "Log income by voice",
  "Thêm ví": "Add wallet", "Quản lý": "Manage", "Tài khoản": "Accounts", "Thêm tài khoản": "Add account", "Dư nợ thẻ": "Card balance owed", "tháng này": "this month",
  "Thẻ tín dụng VCB": "VCB credit card", "Thẻ tín dụng": "Credit card", "Loại ví": "Wallet type", "Tên ví": "Wallet name", "Số dư ban đầu": "Starting balance", "Dư nợ hiện tại": "Amount owed", "Lưu ví": "Save wallet", "Két sắt": "Safe box",
  "Ròng · tuần": "Net · week", "Dòng tiền ròng theo tuần, kéo để xem từng tuần": "Net cash flow by week, drag to read each week", "ACME · Lương tháng 10": "ACME · October salary", "Freelance — logo Bếp Nhà": "Freelance — Bếp Nhà logo", "Đặt lại": "Reset", "Mỗi ngày": "Daily", "Từ": "From", "Đến": "To", "Lan": "Lan",
};
const CAT = Object.assign({}, EN_A, EN_B, EN_C);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const tr = (s) => CAT[s] ?? null;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/* Dynamic patterns (whole trimmed string). Callbacks get the match + a recursive translate. */
const RULES = [
  [/^Tháng (\d{1,2})( ▾)?$/, (m) => MONTHS[+m[1] - 1] + (m[2] || "")],
  [/^Tháng (\d{1,2}), (\d{4})$/, (m) => MONTHS[+m[1] - 1] + " " + m[2]],
  [/^T(\d{1,2})$/, (m) => MONTHS[+m[1] - 1].slice(0, 3)],
  [/^Tuần (\d+)( ▾)?$/, (m) => "Week " + m[1] + (m[2] || "")],
  [/^Quý (\d)( ▾)?$/, (m) => "Q" + m[1] + (m[2] || "")],
  [/^(\d+) bộ lọc$/, (m) => m[1] + (m[1] === "1" ? " filter" : " filters")],
  [/^(\d+) giao dịch( khớp)?$/, (m) => m[1] + " transaction" + (m[1] === "1" ? "" : "s") + (m[2] ? " match" : "")],
  [/^Sau (\d+) ngày$/, (m) => "In " + m[1] + " days"],
  [/^Còn (\d+) ngày$/, (m) => m[1] + " days left"],
  [/^(\d+) món$/, (m) => m[1] + " item" + (m[1] === "1" ? "" : "s")],
  [/^Còn (\d+\/\d+) lượt AI tháng này$/, (m) => m[1] + " AI logs left this month"],
  [/^Đã lưu (.+)$/, (m, T) => "Saved " + T(m[1])],
  [/^Đã xoá “(.+)”$/, (m) => "Deleted “" + m[1] + "”"],
  [/^Đã nhân bản “(.+)”$/, (m) => "Duplicated “" + m[1] + "”"],
  [/^Đã chấm “(.+)”$/, (m) => "Rated “" + m[1] + "”"],
  [/^Đã chi · (.+)$/, (m, T) => "Spent · " + T(cap(m[1])).toLowerCase()],
  [/^Tầng (.+)$/, (m, T) => T(m[1]) + " tier"],
  [/^Có thể tiết kiệm (.+)$/, (m) => "Could save " + m[1].replace("/năm", "/year")],
  [/^(T[2-7]|CN) · (\d\d\/\d\d)$/, (m) => ({ T2: "Mon", T3: "Tue", T4: "Wed", T5: "Thu", T6: "Fri", T7: "Sat", CN: "Sun" })[m[1]] + " · " + m[2]],
  [/^Còn (.+) để đầy tầng$/, (m) => m[1] + " to fill this tier"],
  [/^Đã đầy · mục tiêu (.+)$/, (m) => "Full · target " + m[1]],
  [/^(.+) so với T(\d+)(.*)$/, (m, T) => m[1] + " vs " + MONTHS[+m[2] - 1].slice(0, 3) + T(m[3])],
  [/^(.+) · đã trừ nợ (.+)$/, (m, T) => T(m[1]) + " · after " + m[2] + " debt"],
  [/^Thêm (\d+) khoản$/, (m) => "Add " + m[1] + " items"],
  [/^để dành (\d+)% thu nhập$/, (m) => "saved " + m[1] + "% of income"],
  [/^Đang đúng hướng để dành ~(.+) đến 31\/10\.$/, (m) => "On track to save ~" + m[1] + " by Oct 31."],
  [/^Giữ nhịp này, bạn sẽ vượt chi ~(.+) đến 31\/10\.$/, (m) => "At this pace you'll overspend ~" + m[1] + " by Oct 31."],
  [/^Đã thêm ví “(.+)”$/, (m) => "Added wallet “" + m[1] + "”"],
  [/^(\d+) ngày đến lương$/, (m) => "payday in " + m[1] + " days"],
  [/^Ròng · tuần (\d)$/, (m) => "Net · week " + m[1]],
];
/* Substring replacements applied after exact/rule lookups fail (composites built with + in code). */
const PARTS = [
  [/tháng này/g, "this month"], [/đã trừ nợ/g, "after debt"], [/so với T(\d+)/g, (m, n) => "vs " + MONTHS[+n - 1].slice(0, 3)],
  [/ · còn (\d+) ngày/g, " · $1 days left"], [/(\d+) ngày đến lương/g, "payday in $1 days"], [/ so với T9/g, " vs Sep"], [/đã tiêu/g, "spent"], [/ tháng này/g, " this month"], [/ · đã trừ nợ /g, " · after debt "], [/còn (\d+) ngày/g, "$1 days left"], [/(\d+) ngày/g, "$1 days"], [/đã tiêu/g, "spent"],
  [/\/ngày/g, "/day"], [/\/tháng/g, "/month"], [/\/năm/g, "/year"], [/ ví /g, " wallet "], [/Hôm nay/g, "Today"], [/Hôm qua/g, "Yesterday"], [/Mai\b/g, "Tomorrow"],
  [/ giờ làm việc/g, " hours of work"], [/ giờ\b/g, " h"], [/tháng/g, "months"], [/≈ /g, "≈ "],
];
const HAS_VN = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
function translateText(s) {
  const t = s.trim();
  if (!t) return null;
  let v = tr(t);
  if (v != null) return v;
  for (const [re, fn] of RULES) { const m = t.match(re); if (m) return fn(m, (x) => (x ? translateText(x) ?? x : x)); }
  if (!HAS_VN.test(t)) return null;
  let o = t;
  for (const [re, rep] of PARTS) o = o.replace(re, rep);
  return o !== t ? o : null;
}
function toEnNumbers(s) {
  return s
    .replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1,")
    .replace(/(\d+),(\d+)\s?(tr|triệu)(?![a-zà-ỹ])/gi, "$1.$2M")
    .replace(/(\d+)\s?(tr|triệu)(?![a-zà-ỹ])/gi, "$1M")
    .replace(/(\d+),(\d+)\s?tỷ/g, "$1.$2B").replace(/(\d+)\s?tỷ/g, "$1B")
    .replace(/(\d+),(\d)(?=\s?[%MB])/g, "$1.$2");
}
function toViNumbers(s) {
  return s.replace(/(\d),(?=\d{3}(?!\d))/g, "$1.").replace(/(\d+)\.(\d)(?=\s?[%MB])/g, "$1,$2");
}
export function localize(s, lang, num) {
  if (s == null) return s;
  let out = s;
  if (lang === "en") {
    const t = translateText(s);
    if (t != null) { const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0]; out = lead + t + trail; }
  }
  if (num === "en") out = (out === "tr" ? "M" : out === "tỷ" ? "B" : toEnNumbers(out));
  else if (lang === "en") out = toViNumbers(out);
  return out;
}

/* ─ runtime ─ */
export function getLang() { return (typeof window !== "undefined" && window.__mnLang) || "en"; }
/** Inline pair for ambiguous or animated copy: L("Hoá đơn", "Receipt"). */
export function L(vi, en) { return getLang() === "vi" ? vi : en; }
export function resolveLang(pref) { if (pref === "vi" || pref === "en") return pref; const n = (typeof navigator !== "undefined" && navigator.language) || "en"; return n.toLowerCase().startsWith("vi") ? "vi" : "en"; }
export function setLocale(lang, num) { window.__mnLang = lang; window.__mnNum = num; try { document.documentElement.lang = lang; } catch (e) {} }

const ATTRS = ["aria-label", "placeholder", "title", "alt"];
const textRec = new WeakMap(), attrRec = new WeakMap();
function doText(n) {
  if (n.parentElement && n.parentElement.closest("[data-no-i18n],script,style,textarea")) return;
  const cur = n.nodeValue; let r = textRec.get(n);
  if (!r || cur !== r.out) r = { orig: cur };
  const out = localize(r.orig, window.__mnLang, window.__mnNum);
  r.out = out; textRec.set(n, r);
  if (cur !== out) n.nodeValue = out;
}
function doAttrs(el) {
  if (el.closest && el.closest("[data-no-i18n]")) return;
  let rs = attrRec.get(el); if (!rs) { rs = {}; attrRec.set(el, rs); }
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue;
    const cur = el.getAttribute(a); let r = rs[a];
    if (!r || cur !== r.out) r = { orig: cur };
    const out = localize(r.orig, window.__mnLang, window.__mnNum);
    r.out = out; rs[a] = r;
    if (cur !== out) el.setAttribute(a, out);
  }
}
function walk(root) {
  if (root.nodeType === 3) return doText(root);
  if (root.nodeType !== 1) return;
  doAttrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
}
/** Start localizing a subtree; returns { refresh, stop }. */
export function observeLocale(root) {
  walk(root);
  const mo = new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === "characterData") doText(m.target);
      else if (m.type === "attributes") doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    }
  });
  mo.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  return { refresh: () => walk(root), stop: () => mo.disconnect() };
}
