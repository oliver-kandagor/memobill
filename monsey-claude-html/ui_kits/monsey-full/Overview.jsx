import React, { useState, useEffect, useLayoutEffect, useContext, useRef } from "react";
import { PullRefresh } from "../../components/feedback/PullRefresh.jsx";
import { LargeTitle, ScopeMenu, PeriodStepper, OptionSheet } from "../../components/navigation/LargeTitle.jsx";
import { Skeleton, SkeletonSwap } from "../../components/feedback/Skeleton.jsx";
import { animate, getShared, clearShared, relRect, reduced } from "../../components/core/motion.js";
import { AppHeader } from "../../components/navigation/AppHeader.jsx";
import { Chip } from "../../components/core/Chip.jsx";
import { Button } from "../../components/core/Button.jsx";
import { IconButton } from "../../components/core/IconButton.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { PageDots } from "../../components/core/PageDots.jsx";
import { SegmentedControl } from "../../components/core/SegmentedControl.jsx";
import { CategoryIcon, CATEGORIES } from "../../components/core/CategoryIcon.jsx";
import { BalanceHeader } from "../../components/money/BalanceHeader.jsx";
import { TransactionList } from "../../components/money/TransactionList.jsx";
import { Amount, formatMoney, formatCompact } from "../../components/money/Amount.jsx";
import { InsightCard } from "../../components/ai/InsightCard.jsx";
import { ChatBubble } from "../../components/ai/ChatBubble.jsx";
import { AIInputBar } from "../../components/ai/AIInputBar.jsx";
import { RecapCard } from "../../components/ai/RecapCard.jsx";
import { SafeToSpend } from "../../components/planning/SafeToSpend.jsx";
import { WorthCard } from "../../components/planning/WorthCard.jsx";
import { WorthRating } from "../../components/planning/WorthRating.jsx";
import { SearchField } from "../../components/forms/SearchField.jsx";
import { BottomSheet } from "../../components/overlays/BottomSheet.jsx";
import { Dialog } from "../../components/overlays/Dialog.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { Illustration } from "../../components/feedback/Illustration.jsx";
import { PixelReceipt } from "../../components/share/PixelReceipt.jsx";
import { Screen, Scroll, Pad, Section, Gap, KV, ScreenCtx } from "./ui.jsx";
import { Pill, PillRow, AvatarPill, TitleBar, Hero, Unit, FloatSheet, Group } from "./compact.jsx";
import { ManualEntry } from "./Manual.jsx";
import { CashLine, IncomeEmpty, walletItems, ADD_WALLET, MANAGE, addWallet } from "./cashflow.jsx";
import { AdCard } from "./pro.jsx";
import { groupTxs, FX, CHATS, SUGGESTED, vnDate, SALARY_GUESS } from "./data.js";

export const totalVND = (wallets) => wallets.reduce((s, w) => s + (w.currency ? w.balance * FX[w.currency] : w.balance), 0);

const INSIGHTS = [
  { tone: "warning", icon: "copy", title: "Có thể bị trừ tiền 2 lần", body: "2 khoản Grab 46.000 ₫ cách nhau 3 phút sáng nay.", action: "Kiểm tra", to: ["ledger", { q: "Grab" }] },
  { tone: "negative", icon: "alert", title: "Mua sắm vượt ngân sách 120.000 ₫", body: "Còn 17 ngày. Thử dời món chưa cần vào danh sách chờ.", action: "Xem ngân sách", to: ["budget", { category: "shopping" }] },
  { tone: "info", icon: "zap", title: "Ăn uống tuần này cao hơn 32%", body: "Chủ yếu từ 6 lần đặt đồ ăn sau 21:00.", action: "Xem phân tích", to: ["category", { category: "food" }] },
];

/* Tổng quan (compact) — pills · one hero · one swipeable smart-card stack · day-grouped list without containers. */
function SmartStack({ cards }) {
  const [i, setI] = useState(0);
  const onScroll = (e) => { const el = e.currentTarget; setI(Math.round(el.scrollLeft / (el.firstElementChild ? el.firstElementChild.offsetWidth + 10 : 1))); };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div onScroll={onScroll} style={{ display: "flex", gap: 10, overflowX: "auto", scrollSnapType: "x mandatory", scrollbarWidth: "none", padding: "0 20px", scrollPaddingLeft: 20 }}>
        {cards.map((c, k) => (
          <div key={k} style={{ flex: "0 0 calc(100% - 28px)", scrollSnapAlign: "start", boxSizing: "border-box", minHeight: 112, padding: 16, borderRadius: 20, background: "var(--bg-secondary)", display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, font: "500 13px/18px var(--font-sans)", color: c.tone || "var(--text-secondary)" }}><Icon name={c.icon} size={18} />{c.kicker}</span>
            <span style={{ font: "600 16px/22px var(--font-sans)", textWrap: "pretty" }}>{c.title}</span>
            {c.body}
          </div>
        ))}
      </div>
      <div aria-hidden="true" style={{ display: "flex", gap: 6, justifyContent: "center" }}>{cards.map((_, k) => <span key={k} style={{ width: k === i ? 14 : 5, height: 5, borderRadius: 3, background: k === i ? "var(--text-primary)" : "var(--border-control)", transition: "width var(--spring-snappy-dur) var(--spring-snappy)" }} />)}</div>
    </div>
  );
}
export function Home({ app, nav }) {
  const { db, cfg } = app;
  const [w, setW] = useState("all");
  const [scope, setScope] = useState(false);
  const wallet = db.wallets.find((x) => x.id === w);
  const worthTx = db.txs.find((t) => t.discretionary && !t.worth);
  const next = [...db.recurring].filter((r) => !r.paid && !r.detected && !r.cancelled).sort((a, b) => a.dueIn - b.dueIn)[0];
  const recent = groupTxs(db.txs.filter((t) => !wallet || t.wallet === wallet.name).slice(0, 6));
  const [ready, setReady] = useState(() => !!(window.__MONSEY_STILL || window.__mnHomeLoaded));
  useEffect(() => { if (ready) return; const id = setTimeout(() => { window.__mnHomeLoaded = true; setReady(true); }, 700); return () => clearTimeout(id); }, [ready]);
  const refresh = () => { setReady(false); return new Promise((r) => setTimeout(r, 900)); };
  const I = INSIGHTS[0];
  const salary = !cfg.payday && !cfg.salaryNo && !cfg.noIncome;
  const cards = [
    !cfg.pro && { icon: "chart-bar", kicker: "October recap", title: "You saved 3.2M in October — see next month's forecast with Pro.", body: <button type="button" onClick={() => app.pro("See where November will end, with full history and custom ranges.")} style={{ alignSelf: "flex-start", padding: 0, border: "none", background: "none", font: "500 15px/20px var(--font-sans)", color: "var(--text-primary)", textDecoration: "underline", textUnderlineOffset: 4, cursor: "pointer" }}>See the forecast</button> },
    salary && { icon: "sparkles", kicker: "AI phát hiện", title: "Đây có phải lương của bạn?", body: <span style={{ display: "flex", flexDirection: "column", gap: 10 }}><span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)" }}><span style={{ font: "var(--type-mono-amount)", color: "var(--text-primary)" }}>{formatMoney(SALARY_GUESS.amount)}</span> từ {SALARY_GUESS.from} · {SALARY_GUESS.cadence}</span><span style={{ display: "flex", gap: 8 }}><button type="button" onClick={() => { app.set("payday", SALARY_GUESS.day); app.toast("Ngày lương: 13 · Được tiêu tính theo kỳ lương"); }} style={{ minHeight: 36, padding: "0 16px", borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 15px/20px var(--font-sans)", cursor: "pointer" }}>Đúng</button><button type="button" onClick={() => app.set("salaryNo", true)} style={{ minHeight: 36, padding: "0 16px", borderRadius: 9999, border: "none", background: "var(--bg-primary)", color: "var(--text-primary)", font: "500 15px/20px var(--font-sans)", cursor: "pointer" }}>Không</button></span></span> },
    { icon: I.icon, kicker: "Monsey để ý", title: I.title, tone: "var(--warning-text)", body: <button type="button" onClick={() => nav.push(...I.to)} style={{ alignSelf: "flex-start", padding: 0, border: "none", background: "none", font: "500 15px/20px var(--font-sans)", color: "var(--text-primary)", textDecoration: "underline", textUnderlineOffset: 4, cursor: "pointer" }}>{I.action}</button> },
    worthTx && { icon: "mood-happy", kicker: "Có đáng không?", title: worthTx.title + " · " + formatMoney(worthTx.amount), body: <WorthRating size="sm" value={worthTx.worth} onChange={(v) => { app.up("txs", (all) => all.map((t) => (t.id === worthTx.id ? { ...t, worth: v } : t))); app.toast("Đã chấm “" + worthTx.title + "”"); }} /> },
    next && { icon: "calendar-month", kicker: "Sắp trừ tiền", title: next.name + " · " + formatMoney(next.amount), body: <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)" }}>{next.dueIn === 1 ? "Ngày mai" : "Sau " + next.dueIn + " ngày"} · {next.wallet}</span> },
  ].filter(Boolean);
  return (
    <>
      <PillRow left={<Pill caret onClick={() => setScope(true)}>{wallet ? wallet.name : "Tất cả ví"}</Pill>}
        right={<><Pill icon="sparkles" label="Hỏi Monsey" onClick={() => nav.push("chat")} /><AvatarPill name={cfg.name} onClick={() => nav.push("profile")} /></>} />
      <PullRefresh onRefresh={refresh}>
        <div style={{ display: "flex", flexDirection: "column", gap: 32, paddingBottom: 100 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Hero caption="Hôm nay được tiêu" sub={cfg.payday ? "đã tiêu 120k · " + (30 - 1) + " ngày đến lương" : "đã tiêu 120k · còn 17 ngày"} size={56} style={{ paddingTop: 20 }}>
              {cfg.hide ? "•••••" : <Amount value={285000} bare decode animate size="xl" style={{ fontSize: 56, lineHeight: 1.02 }} />}<Unit size={56} />
            </Hero>
            {cfg.noIncome ? <IncomeEmpty onMic={() => nav.push("capture", { mode: "ai", voice: true, text: "lương" })} /> : <CashLine cfg={cfg} onClick={() => nav.tab ? nav.tab("analysis") : nav.push("analysis")} />}
          </div>
          <SmartStack cards={cards} />
          <SkeletonSwap ready={ready} skeleton={<div>{[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="row" />)}</div>}>
            <TransactionList groups={recent} hairlines={false} onHeader={() => nav.push("ledger")} onSelect={(t) => nav.push("tx", { id: t.id })} afterGroup={(gi) => (gi === 1 && !cfg.pro ? <AdCard slot={0} style={{ marginTop: 20 }} /> : null)} />
          </SkeletonSwap>
        </div>
      </PullRefresh>
      {scope && <FloatSheet title="Ví" maxHeight="80%" onClose={() => setScope(false)}>{(close) => <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <Group value={w} items={walletItems(db.wallets, { all: true })} onPick={(v) => { setW(v); close(); }} />
        <Group items={[ADD_WALLET, MANAGE]} onPick={(v) => close(() => (v === "__add" ? addWallet(app, nav) : nav.push("wallets")))} />
      </div>}</FloatSheet>}
    </>
  );
}

const ANSWERS = [
  [/ăn uống|ăn/, "Tuần này bạn chi 1.240.000 ₫ cho Ăn uống, cao hơn tuần trước 32%. 6 trong 11 khoản là đặt đồ ăn sau 21:00."],
  [/đà lạt|du lịch/, "Quỹ Du lịch Đà Lạt có 6.400.000 / 10.000.000 ₫. Với 1.800.000 ₫/tháng, bạn đủ tiền vào khoảng tháng 12/2026."],
  [/lặp|huỷ|định kỳ/, "Mình thấy 2 khoản lặp lại chưa xác nhận: Phí gửi xe 150.000 ₫ và Spotify 59.000 ₫. Bạn vẫn dùng Spotify chứ?"],
  [/so sánh|tháng trước/, "Tháng 10 (đến 14/10) bạn chi 9.840.000 ₫, ít hơn cùng kỳ tháng 9 khoảng 8%. Mua sắm là danh mục duy nhất tăng."],
];
export function Chat({ app, nav }) {
  const [msgs, setMsgs] = useState([]);
  const [hist, setHist] = useState(false);
  const [ai, setAi] = useState({ state: "idle", text: "" });
  const ask = (q) => {
    setMsgs((m) => [...m, { from: "user", text: q }, { from: "assistant", typing: true }]);
    setAi({ state: "idle", text: "" });
    setTimeout(() => {
      const a = (ANSWERS.find(([re]) => re.test(q.toLowerCase())) || [0, "Mình đã xem dữ liệu 3 tháng gần nhất. Bạn chi trung bình 13.200.000 ₫/tháng, trong đó 38% là chi phí cố định."])[1];
      setMsgs((m) => [...m.slice(0, -1), { from: "assistant", text: a }]);
    }, 1100);
  };
  return (
    <Screen title="Hỏi Monsey" nav={nav} actions={<IconButton icon="clock" label="Lịch sử hội thoại" selected={hist} onClick={() => setHist(!hist)} />}
      footer={<div style={{ flex: 1 }}><AIInputBar state={ai.state} value={ai.text} onChange={(t) => setAi({ ...ai, text: t })} onSubmit={ask} placeholder="Hỏi về chi tiêu, ngân sách, mục tiêu…" onMic={() => setAi({ state: "listening" })} onStop={() => ask("Còn bao lâu nữa đủ tiền đi Đà Lạt?")} onCamera={() => nav.replace("capture", { mode: "ai" })} /></div>}>
      {hist ? (
        <div>{CHATS.map((c) => <button key={c.id} type="button" onClick={() => { setHist(false); setMsgs([{ from: "user", text: c.title }]); ask(c.title); setMsgs((m) => m.slice(1)); }} style={{ display: "flex", justifyContent: "space-between", gap: 12, width: "100%", minHeight: 56, padding: "0 16px", background: "none", border: "none", borderBottom: "var(--border-1) solid var(--border-default)", color: "var(--text-primary)", font: "var(--type-body)", textAlign: "left", cursor: "pointer", alignItems: "center" }}><span>{c.title}</span><span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}>{c.date}</span></button>)}
          <div style={{ padding: 16 }}><Button variant="tertiary" icon="trash" onClick={() => app.toast("Đã xoá lịch sử chat")}>Xoá lịch sử</Button></div></div>
      ) : (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
          <ChatBubble>Chào {app.cfg.name.split(" ").pop()}. Mình trả lời dựa trên giao dịch của bạn. Mình không đưa khuyến nghị đầu tư cụ thể.</ChatBubble>
          {msgs.length === 0 && <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>{SUGGESTED.map((s) => <Chip key={s} onClick={() => ask(s)}>{s}</Chip>)}</div>}
          {msgs.map((m, i) => <ChatBubble key={i} from={m.from} typing={m.typing}>{m.text}</ChatBubble>)}
        </div>
      )}
    </Screen>
  );
}

/* Sổ giao dịch (compact) — small title · pills [Tháng 10 ▾] [Bộ lọc] [🔍] · hero · list. Filters live in a sheet; active ones collapse to one "2 bộ lọc ✕" pill. */
export function periodLabel(type, off) {
  if (type === "Tuần") return "Tuần " + (42 + off);
  if (type === "Quý") return "Quý " + (4 + off);
  if (type === "Năm") return String(2026 + off);
  if (type === "Tuỳ chọn") return "01/09 – 14/10";
  return "Tháng " + (10 + off);
}
function inPeriod(t, type, off) {
  const [y, m, d] = t.date.split("-").map(Number);
  if (type === "Tuần") { const start = 12 + off * 7; return y === 2026 && m === 10 && d >= start && d < start + 7; }
  if (type === "Quý") return y === 2026 && Math.ceil(m / 3) === 4 + off;
  if (type === "Năm") return y === 2026 + off;
  if (type === "Tuỳ chọn") return true;
  return y === 2026 && m === 10 + off;
}
const PERIODS = [["Tháng", 0, "Tháng 10"], ["Tháng", -1, "Tháng 9"], ["Tháng", -2, "Tháng 8"], ["Tuần", 0, "Tuần này"], ["Quý", 0, "Quý 4"], ["Năm", 0, "Năm 2026"]];
export function Ledger({ app, nav, params }) {
  const [q, setQ] = useState(params.q || "");
  const [search, setSearch] = useState(!!params.q);
  const [f, setF] = useState(params.filter || {});
  const [pt, setPt] = useState("Tháng");
  const [off, setOff] = useState(0);
  const [sheet, setSheet] = useState(null);
  const ok = (t) => {
    if (!inPeriod(t, pt, off)) return false;
    if (q && !JSON.stringify(t).toLowerCase().includes(q.toLowerCase())) return false;
    if (f.wallet && t.wallet !== f.wallet) return false;
    if (f.category && t.category !== f.category) return false;
    if (f.kind && t.kind !== f.kind) return false;
    if (f.worth && (f.worth === "Chưa đánh giá" ? t.worth : t.worth !== { "Đáng": "worth", "Ổn": "ok", "Phí": "waste" }[f.worth])) return false;
    return true;
  };
  const list = app.db.txs.filter(ok);
  const groups = groupTxs(list);
  const spent = list.filter((t) => t.kind === "expense").reduce((s, t) => s + t.amount, 0);
  const nf = Object.values(f).filter(Boolean).length;
  const set = (k, v) => setF({ ...f, [k]: f[k] === v ? undefined : v });
  return (
    <>
      <TitleBar title="Sổ giao dịch" onBack={() => nav.pop()} />
      {search
        ? <div style={{ display: "flex", alignItems: "center", gap: 8, height: 52, padding: "0 20px", flex: "none" }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, height: 40, padding: "0 12px", borderRadius: 12, background: "var(--bg-secondary)" }}><Icon name="search" size={20} /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm tên, ghi chú, số tiền" aria-label="Tìm giao dịch" style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", font: "var(--type-body)", color: "var(--text-primary)" }} /></div>
            <button type="button" onClick={() => { setSearch(false); setQ(""); }} style={{ border: "none", background: "none", font: "500 15px/20px var(--font-sans)", color: "var(--text-primary)", cursor: "pointer", height: 44 }}>Huỷ</button>
          </div>
        : <PillRow left={<><Pill caret onClick={() => setSheet("period")}>{periodLabel(pt, off)}</Pill>{nf ? <Pill active onClick={() => setSheet("filter")}>{nf} bộ lọc<span role="button" aria-label="Xoá bộ lọc" onClick={(e) => { e.stopPropagation(); setF({}); }} style={{ display: "inline-flex", marginLeft: 4, marginRight: -6 }}><Icon name="close" size={16} /></span></Pill> : <Pill icon="sliders" onClick={() => setSheet("filter")}>Bộ lọc</Pill>}</>} right={<Pill icon="search" label="Tìm" onClick={() => setSearch(true)} />} />}
      <Scroll>
        <Hero caption={"Đã chi · " + periodLabel(pt, off).toLowerCase()} sub={list.length + " giao dịch"} size={56} style={{ paddingTop: 12, paddingBottom: 24 }}>
          <Amount value={spent} bare animate size="xl" style={{ fontSize: 56, lineHeight: 1.02 }} /><Unit size={56} />
        </Hero>
        {groups.length ? <TransactionList groups={groups} swipeable everyRows={app.cfg.pro ? undefined : { n: 15, max: 3, render: (k) => <AdCard slot={k + 1} /> }} onSelect={(t) => nav.push("tx", { id: t.id })} onDelete={(t) => { app.removeTx(t.id); app.toast("Đã xoá “" + t.title + "”", "Hoàn tác", () => app.restoreTx(t), "warning"); }} style={{ paddingBottom: 100 }} />
          : <EmptyState compact title="Không có giao dịch" action="Xoá bộ lọc" onAction={() => { setF({}); setQ(""); setOff(0); setPt("Tháng"); }}>Không có giao dịch nào khớp.</EmptyState>}
      </Scroll>
      {sheet === "period" && <FloatSheet title="Khoảng thời gian" onClose={() => setSheet(null)}>{(close) => <Group value={periodLabel(pt, off)} items={PERIODS.map(([t, o, l]) => ({ value: periodLabel(t, o), label: l, icon: "calendar" }))} onPick={(v) => { const p = PERIODS.find(([t, o]) => periodLabel(t, o) === v); setPt(p[0]); setOff(p[1]); close(); }} />}</FloatSheet>}
      {sheet === "filter" && <FloatSheet title="Bộ lọc" maxHeight="78%" onClose={() => setSheet(null)} top={<div style={{ display: "flex", justifyContent: "center" }}><SegmentedControl options={[{ value: "", label: "Tất cả" }, { value: "expense", label: "Chi" }, { value: "income", label: "Thu" }, { value: "transfer", label: "Chuyển" }]} value={f.kind || ""} onChange={(v) => setF({ ...f, kind: v || undefined })} style={{ width: 300 }} /></div>}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, padding: "4px 4px 8px" }}>
          {[["Ví", "wallet", app.db.wallets.map((w) => [w.name, w.name])], ["Danh mục", "category", Object.keys(CATEGORIES).filter((c) => !["income", "transfer"].includes(c)).map((c) => [c, CATEGORIES[c].label])], ["Mức “đáng”", "worth", ["Đáng", "Ổn", "Phí", "Chưa đánh giá"].map((x) => [x, x])]].map(([t, k, opts]) => (
            <div key={k} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)" }}>{t}</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{opts.map(([v, l]) => <Chip key={v} selected={f[k] === v} onClick={() => set(k, v)}>{l}</Chip>)}</div>
            </div>
          ))}
          <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)", textAlign: "center" }}>{list.length} giao dịch khớp</span>
        </div>
      </FloatSheet>}
    </>
  );
}

/* Shared-element transition: row → detail. The screen clips from the row's box to full size while the
   icon, title and amount fly from their row positions (FLIP, spring/smooth). Back runs it in reverse to the same row. */
function useSharedTx(id) {
  const host = useContext(ScreenCtx);
  const body = useRef(null);
  useLayoutEffect(() => {
    const from = getShared("tx:" + id);
    const root = host.el.current;
    if (!from || !root || host.entry.tr !== "shared") return;
    const hr = relRect(root);
    const inset = (b) => "inset(" + (b.y - hr.y) + "px " + (hr.x + hr.w - b.x - b.w) + "px " + (hr.y + hr.h - b.y - b.h) + "px " + (b.x - hr.x) + "px round 0px)";
    const fly = (dir) => {
      const rm = reduced(root);
      if (rm) return root.animate(dir > 0 ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" }).finished;
      const anims = [animate(root, dir > 0 ? [{ clipPath: inset(from.box) }, { clipPath: "inset(0px 0px 0px 0px round 0px)" }] : [{ clipPath: "inset(0px 0px 0px 0px round 0px)" }, { clipPath: inset(from.box) }], dir > 0 ? "smooth" : "snappy", { fill: dir > 0 ? "none" : "forwards" })];
      root.querySelectorAll("[data-shared]").forEach((n) => {
        const k = n.getAttribute("data-shared"), a = from[k];
        if (!a) return;
        const b = relRect(n);
        const s = a.h / (b.h || 1);
        const inv = "translate(" + (a.x - b.x) + "px," + (a.y - b.y) + "px) scale(" + s + ")";
        n.style.transformOrigin = "0 0";
        anims.push(animate(n, dir > 0 ? [{ transform: inv }, { transform: "none" }] : [{ transform: "none" }, { transform: inv }], dir > 0 ? "smooth" : "snappy", { fill: dir > 0 ? "none" : "forwards" }));
      });
      if (body.current) anims.push(body.current.animate(dir > 0 ? [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: dir > 0 ? 350 : 150, fill: dir > 0 ? "none" : "forwards" }));
      return Promise.all(anims.filter(Boolean).map((x) => x.finished));
    };
    fly(1);
    host.setExit(() => fly(-1).then(() => clearShared("tx:" + id)));
  }, []);
  return body;
}

/* Chi tiết giao dịch = Nhập tay in edit mode. ← autosaves; Nhân bản / Xoá in ⋯. */
export function TxDetail({ app, nav, params }) {
  const t = app.db.txs.find((x) => x.id === params.id) || app.db.txs[0];
  useSharedTx(t.id);
  return <ManualEntry app={app} nav={nav} params={{ edit: t }} />;
}

const DAYS = [["T2", 120000], ["T3", 310000], ["T4", 90000], ["T5", 240000], ["T6", 420000], ["T7", 80000], ["CN", 50000]].map(([label, value]) => ({ label, value }));
export function Recap({ app, nav }) {
  const [p, setP] = useState("Tuần");
  const week = p === "Tuần";
  return (
    <Screen title="Recap" nav={nav} footer={<Button fullWidth icon="reciept" onClick={() => nav.push("receipt", { period: p })}>Xuất hoá đơn pixel</Button>}>
      <Pad style={{ paddingTop: 12, paddingBottom: 16 }}>
        <PeriodStepper label={week ? "Tuần 41" : "Tháng 9"} type={p} types={["Tuần", "Tháng"]} onPrev={() => {}} onType={setP} />
        <RecapCard week={week ? "Tuần 41 · 06–12/10" : "Tháng 9 · 01–30/09"} total={week ? 1310000 : 12900000} days={DAYS} note={week ? "Ít hơn tuần trước 18%. Thứ Sáu là ngày chi nhiều nhất." : "Cao hơn tháng 8 khoảng 27% vì học phí IELTS."} top={[{ category: "food", value: 540000, pct: 41 }, { category: "transport", value: 310000, pct: 24 }, { category: "shopping", value: 220000, pct: 17 }]} />
        <Section title="Monsey viết cho bạn">
          <p style={{ margin: 0, font: "var(--type-body)", textWrap: "pretty" }}>{week ? "Tuần này bạn giữ nhịp tốt: 5/7 ngày dưới mức “được tiêu”. Khoản đáng tiền nhất là vé CGV, bạn chấm “Đáng”. Khoản bạn tiếc nhất là áo khoác Shopee 420k. Lần tới, thử cho món như vậy vào danh sách chờ 48 giờ nhé." : "Tháng 9 bạn tiết kiệm được 5.600.000 ₫, đủ để tầng Dự phòng chạm 100%. Chi phí cố định chiếm 41%."}</p>
        </Section>
      </Pad>
    </Screen>
  );
}
export function Receipt({ app, nav, params }) {
  const year = params.year;
  return (
    <Screen title="Hoá đơn pixel" nav={nav} footer={<><Button variant="secondary" icon="download" style={{ flex: 1 }} onClick={() => app.toast("Đã lưu ảnh vào Thư viện")}>Lưu ảnh</Button><Button icon="external-link" style={{ flex: 1 }} onClick={() => app.toast("Đã mở chia sẻ story")}>Chia sẻ story</Button></>}>
      <div style={{ flex: 1, background: "var(--gray-200)", display: "flex", justifyContent: "center", alignItems: "flex-start", padding: 24 }}>
        {year ? <PixelReceipt title="MONSEY WRAP 2026" period="01/01–31/12/2026" user={app.cfg.name.split(" ").slice(-2).join(" ").toUpperCase()} total={128400000} items={[{ label: "1.284 giao dịch", value: 128400000 }, { label: "Tiết kiệm được", value: 41200000 }, { label: "Bỏ qua nhờ chờ mua", value: app.db.saved }, { category: "food", value: 31200000 }, { category: "housing", value: 42000000 }]} worth={{ worth: 61, ok: 27, waste: 12 }} />
          : <PixelReceipt title={params.period === "Tháng" ? "HOÁ ĐƠN THÁNG 9" : "HOÁ ĐƠN TUẦN 41"} period={params.period === "Tháng" ? "01/09–30/09/2026" : "06/10–12/10/2026"} user={app.cfg.name.split(" ").slice(-2).join(" ").toUpperCase()} total={params.period === "Tháng" ? 12900000 : 1310000} items={[{ category: "food", value: 540000 }, { category: "transport", value: 310000 }, { category: "shopping", value: 220000 }, { category: "entertainment", value: 180000 }, { category: "health", value: 60000 }]} worth={{ worth: 58, ok: 30, waste: 12 }} />}
      </div>
    </Screen>
  );
}

export function Notifications({ app, nav }) {
  const list = app.db.notifs;
  return (
    <Screen title="Thông báo" nav={nav} actions={<Button size="sm" variant="tertiary" onClick={() => app.up("notifs", (n) => n.map((x) => ({ ...x, unread: false })))}>Đã đọc hết</Button>}>
      {list.map((n) => (
        <button key={n.id} type="button" onClick={() => { app.up("notifs", (all) => all.map((x) => (x.id === n.id ? { ...x, unread: false } : x))); nav.push(...n.to); }} style={{ display: "flex", gap: 12, padding: "12px 16px", background: "none", border: "none", borderBottom: "var(--border-1) solid var(--border-default)", color: "var(--text-primary)", textAlign: "left", cursor: "pointer", width: "100%" }}>
          <Icon name={n.icon} filled={n.unread} />
          <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}><span style={{ font: n.unread ? "var(--type-headline)" : "var(--type-body)" }}>{n.title}</span><span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{n.body}</span></span>
          <span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)", whiteSpace: "nowrap" }}>{n.time}</span>
        </button>
      ))}
    </Screen>
  );
}
