import React, { useState } from "react";
import { AppHeader } from "../../components/navigation/AppHeader.jsx";
import { IconButton } from "../../components/core/IconButton.jsx";
import { Chip } from "../../components/core/Chip.jsx";
import { Button } from "../../components/core/Button.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { PageDots } from "../../components/core/PageDots.jsx";
import { CategoryIcon, CATEGORIES } from "../../components/core/CategoryIcon.jsx";
import { Amount, formatMoney, formatCompact , compactParts } from "../../components/money/Amount.jsx";
import { TransactionList } from "../../components/money/TransactionList.jsx";
import { BarChart } from "../../components/dataviz/BarChart.jsx";
import { LineChart } from "../../components/dataviz/LineChart.jsx";
import { BudgetBar } from "../../components/dataviz/BudgetBar.jsx";
import { SERIES_FILLS } from "../../components/dataviz/patterns.js";
import { BottomSheet } from "../../components/overlays/BottomSheet.jsx";
import { DatePicker } from "../../components/forms/DatePicker.jsx";
import { Screen, Scroll, Pad, Section, Gap, ProLock, Muted, useCollapse } from "./ui.jsx";
import { Pill, PillRow, AvatarPill, Hero, Unit, Row, Bar, GroupHead, FloatSheet, Group } from "./compact.jsx";
import { haptic } from "../../components/core/motion.js";
import { cashflow, netTone, InOutBars, WeekNet, SalaryCard } from "./cashflow.jsx";
import { AdCard, Locked } from "./pro.jsx";
import { SALARY_GUESS } from "./data.js";
import { Tabs } from "../../components/core/Tabs.jsx";
import { LargeTitle, PeriodStepper } from "../../components/navigation/LargeTitle.jsx";
import { periodLabel } from "./Overview.jsx";
import { groupTxs } from "./data.js";

const BY_CAT = [["housing", 3500000], ["food", 3120000], ["shopping", 1620000], ["education", 1200000], ["transport", 1040000], ["other", 360000]];
const MONTHS = [["T5", 9.2e6], ["T6", 11.4e6], ["T7", 8.7e6], ["T8", 10.1e6], ["T9", 12.9e6], ["T10", 9.84e6]].map(([label, value]) => ({ label, value }));
const A = [0, .3, .9, 1.4, 2.1, 2.6, 3.4, 4.1, 4.6, 5.6].map((x) => x * 1e6), B = [0, .5, 1.2, 2.2, 3.0, 4.1, 5.0, 6.2, 7.4, 8.1].map((x) => x * 1e6);
const PERIODS = { "Tuần": ["Tuần 42 · 13–19/10", 1420000, 0, 0.62], "Tháng": ["Tháng 10, 2026 · đến 14/10", 9840000, 18500000, 1], "Quý": ["Quý 4, 2026", 9840000, 18500000, 1], "Năm": ["Năm 2026", 104200000, 185000000, 10.6], "Tuỳ chọn": ["01/09 – 14/10/2026", 22740000, 37000000, 2.3] };

const DAILY = [320, 180, 640, 210, 90, 1250, 420, 160, 310, 2400, 280, 140, 530, 111].map((k, i) => ({ d: i + 1, v: k * 1000 }));
/* Scrubbable daily bars: drag/hover to read a day; pixel-square tops (pixel core). */
function DailyBars({ data, onPick }) {
  const [sel, setSel] = useState(data.length - 1);
  const max = Math.max(...data.map((x) => x.v));
  const pick = (e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.max(0, Math.min(data.length - 1, Math.floor(((e.clientX - r.left) / r.width) * data.length))); if (i !== sel) { setSel(i); haptic("selection", "Scrub"); } };
  const d = data[sel];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)" }}><span>{String(d.d).padStart(2, "0")}/10</span><span style={{ font: "var(--type-mono-small)", color: "var(--text-primary)" }}>{formatMoney(d.v)}</span></div>
      <div onPointerMove={pick} onPointerDown={pick} role="img" aria-label="Chi tiêu theo ngày, kéo để xem từng ngày" style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 96, touchAction: "none", cursor: "ew-resize" }}>
        {data.map((x, i) => <span key={i} style={{ flex: 1, height: Math.max(4, Math.round((x.v / max) * 96 / 4) * 4), background: i === sel ? "var(--chart-ink)" : "var(--bg-tertiary)", transition: "height 200ms steps(4, end), background 80ms steps(2, end)" }} />)}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}><span>01</span><span>07</span><span>14</span></div>
    </div>
  );
}
function Disclosure({ title, summary, open, onToggle, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <button type="button" onClick={onToggle} aria-expanded={open} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 56, padding: "0 20px", background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", textAlign: "left" }}>
        <span style={{ flex: 1, font: "600 17px/22px var(--font-sans)" }}>{title}</span>
        <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>{summary}</span>
        <span style={{ display: "inline-flex", color: "var(--text-secondary)", transform: open ? "rotate(180deg)" : "none", transition: "transform var(--spring-snappy-dur) var(--spring-snappy)" }}><Icon name="chevron-down" size={18} /></span>
      </button>
      {open && <div style={{ animation: "mn-row-in var(--spring-smooth-dur) var(--spring-smooth) both" }}>{children}</div>}
    </div>
  );
}
/* Phân tích (compact) — no sub-tabs. pills · hero · one AI line · scrubbable daily bars · category rows with inline bars · collapsed Có đáng không / Xu hướng. */
export function Analysis({ app, nav }) {
  const [p, setP] = useState("Tháng");
  const [w, setW] = useState("Tất cả ví");
  const [sheet, setSheet] = useState(null);
  const [open, setOpen] = useState({});
  const [, spend, , k] = PERIODS[p];
  const total = BY_CAT.reduce((s, [, v]) => s + v, 0);
  const prev = 12.9e6;
  const c = cashflow(app.cfg);
  const rated = app.db.txs.filter((t) => t.worth);
  const pct = (v) => Math.round((rated.filter((t) => t.worth === v).length / Math.max(1, rated.length)) * 100);
  const worth = [["Đáng", pct("worth")], ["Ổn", pct("ok")], ["Phí", pct("waste")]];
  const label = p === "Tháng" ? "Tháng 10" : p === "Tuần" ? "Tuần 42" : p === "Quý" ? "Quý 4" : p === "Năm" ? "2026" : "01/09–14/10";
  return (
    <>
      <PillRow left={<><Pill caret onClick={() => setSheet("period")}>{label}</Pill><Pill caret onClick={() => setSheet("wallet")}>{w}</Pill></>}
        right={<><Pill icon="more-horizontal" label="Thêm" onClick={() => setSheet("more")} /><AvatarPill name={app.cfg.name} onClick={() => nav.push("profile")} /></>} />
      <Scroll>
        <div style={{ display: "flex", flexDirection: "column", gap: 32, paddingBottom: 100 }}>
          <Hero caption="Dòng tiền ròng" tone={netTone(c.net)} size={52} sub={<span>{c.net >= 0 ? "để dành " + Math.round(c.rate * 100) + "% thu nhập" : <span style={{ color: "var(--negative-text)", fontWeight: 600 }}>vượt chi</span>} · {c.up ? "↑" : "↓"} so với T9</span>} style={{ paddingTop: 20 }}>
            <span>{c.net >= 0 ? "+" : "\u2212"}</span><Amount value={Math.abs(c.net)} bare animate size="xl" style={{ fontSize: 52, lineHeight: 1.02, color: "inherit" }} /><Unit size={52} />
          </Hero>
          <InOutBars c={c} />
          {app.cfg.pro || (app.cfg.unlocked || {}).forecast ? <p style={{ margin: "-8px 20px 0", display: "flex", gap: 8, font: "400 16px/23px var(--font-sans)", textWrap: "pretty" }}><span style={{ display: "inline-flex", paddingTop: 2 }}><Icon name="sparkles" size={18} /></span><span>{c.forecast >= 0 ? "Đang đúng hướng để dành ~" + formatCompact(c.forecast) + " đến 31/10." : "Giữ nhịp này, bạn sẽ vượt chi ~" + formatCompact(-c.forecast) + " đến 31/10."}</span></p> : <div style={{ margin: "-8px 20px 0" }}><Locked value="Xem tháng này sẽ kết thúc ra sao" minHeight={56} onUnlock={() => app.reward({ title: "Mở dự báo tháng này", reward: "Xem 1 quảng cáo để mở dự báo cuối tháng 10. Pro luôn có dự báo.", onReward: () => { app.set("unlocked", (u) => ({ ...(u || {}), forecast: true })); app.toast("Đã mở dự báo tháng này"); } })}><p style={{ margin: 0, padding: "16px 0", font: "400 16px/23px var(--font-sans)" }}>Đang đúng hướng để dành ~2,8tr đến 31/10.</p></Locked></div>}
          <WeekNet weeks={c.weeks} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <GroupHead title="Tiền đi đâu" value={formatCompact(c.out)} />
            {BY_CAT.map(([cat, v]) => (
              <Row key={cat} category={cat} title={CATEGORIES[cat].label} value={formatCompact(Math.round(v * k))} onClick={() => nav.push("category", { category: cat })}>
                <Bar value={v / BY_CAT[0][1]} style={{ marginTop: 4 }} />
              </Row>
            ))}
          </div>
          {!app.cfg.pro && <AdCard slot={2} />}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <GroupHead title="Tiền từ đâu" value={formatCompact(c.in)} />
            {!app.cfg.payday && !app.cfg.salaryNo && <div style={{ padding: "4px 20px 8px" }}><SalaryCard guess={SALARY_GUESS} onYes={() => { app.set("payday", SALARY_GUESS.day); app.toast("Ngày lương: 13 · Được tiêu tính theo kỳ lương"); }} onNo={() => app.set("salaryNo", true)} /></div>}
            {c.sources.map(([id, l, sub, v]) => (
              <Row key={id} icon={id === "salary" ? "briefcase" : id === "freelance" ? "edit" : "plus"} title={l} sub={sub} value={formatCompact(v)} valueTone="var(--positive-text)">
                <Bar value={v / c.sources[0][3]} tone="var(--positive-signal)" style={{ marginTop: 4 }} />
              </Row>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <GroupHead title="Để riêng" value={formatCompact(c.setTotal)} />
            {c.setAside.map(([id, l, v]) => <Row key={id} icon={id === "goals" ? "bullseye-arrow" : "buildings"} title={l} value={formatCompact(v)} onClick={() => nav.push(id === "goals" ? "goals" : "assets")} />)}
            <span style={{ padding: "4px 20px 0", font: "400 13px/18px var(--font-sans)", color: "var(--text-tertiary)" }}>Chuyển giữa ví của bạn không tính vào Thu / Chi.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <Disclosure title="Có đáng không?" summary={worth[0][1] + "% đáng"} open={open.w} onToggle={() => setOpen({ ...open, w: !open.w })}>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 20px 8px" }}>
                <div style={{ display: "flex", height: 10, gap: 2 }}>{worth.map(([l, v], i) => <span key={l} style={{ width: v + "%", background: SERIES_FILLS[i], border: "1px solid var(--chart-ink)", boxSizing: "border-box" }} />)}</div>
                <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)" }}>{worth.map(([l, v]) => l + " " + v + "%").join(" · ")} · hối tiếc nhất: Mua sắm</span>
              </div>
            </Disclosure>
            <Disclosure title="Xu hướng" summary="6 tháng" open={open.t} onToggle={() => setOpen({ ...open, t: !open.t })}>
              <div style={{ padding: "0 20px 8px" }}><BarChart data={MONTHS} highlight={5} height={120} /></div>
            </Disclosure>
          </div>
        </div>
      </Scroll>
      {sheet === "period" && <FloatSheet title="Khoảng thời gian" onClose={() => setSheet(null)}>{(close) => <Group value={p} items={["Tuần", "Tháng", "Quý", "Năm", "Tuỳ chọn"].map((x) => ({ value: x, label: x, icon: !app.cfg.pro && (x === "Năm" || x === "Tuỳ chọn") ? "lock" : "calendar", meta: !app.cfg.pro && (x === "Năm" || x === "Tuỳ chọn") ? "PRO" : undefined }))} onPick={(v) => { if (!app.cfg.pro && (v === "Năm" || v === "Tuỳ chọn")) { close(() => app.pro("Bản Free xem được tháng này và tháng trước. Pro: toàn bộ lịch sử và khoảng tuỳ chọn.")); return; } setP(v); close(); }} />}</FloatSheet>}
      {sheet === "wallet" && <FloatSheet title="Ví" onClose={() => setSheet(null)}>{(close) => <Group value={w} items={["Tất cả ví", ...app.db.wallets.map((x) => x.name)].map((x) => ({ value: x, label: x, icon: "wallet" }))} onPick={(v) => { setW(v); close(); }} />}</FloatSheet>}
      {sheet === "more" && <FloatSheet title="Phân tích" onClose={() => setSheet(null)}>{(close) => <Group items={[{ value: "wrap", label: "Tổng kết năm 2026", icon: "sparkles" }, { value: "export", label: "Xuất Excel / PDF", icon: "download", meta: app.cfg.pro ? undefined : "PRO" }, { value: "forecast", label: "Dự báo cuối tháng", icon: "chart-bar", meta: app.cfg.pro ? undefined : "PRO" }]} onPick={(v) => { close(); if (v === "wrap") nav.push("wrap"); else app.needPro(() => app.toast(v === "export" ? "Đã xuất bao-cao-T10.xlsx" : "Dự kiến số dư 31/10: 34,6tr")); }} />}</FloatSheet>}
    </>
  );
}

export function CategoryDetail({ app, nav, params }) {
  const c = params.category || "food";
  const b = app.db.budgets.find((x) => x.category === c);
  const v = (BY_CAT.find(([k]) => k === c) || [0, 800000])[1];
  const months = MONTHS.map((m, i) => ({ ...m, value: Math.round(v * (0.7 + ((i * 37) % 5) / 8)) }));
  months[5].value = v;
  return (
    <Screen title={CATEGORIES[c].label} nav={nav}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}><CategoryIcon category={c} selected size={48} /><div style={{ display: "flex", flexDirection: "column" }}><span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Tháng 10 · đến 14/10</span><Amount value={v} size="m" /></div></div>
        <BarChart data={months} highlight={5} height={110} />
        {b && <BudgetBar label="Ngân sách" spent={b.spent} limit={b.limit} projected={b.projected} />}
      </Pad>
      <TransactionList groups={groupTxs(app.db.txs.filter((t) => t.category === c))} onSelect={(t) => nav.push("tx", { id: t.id })} />
    </Screen>
  );
}

const WRAP = [
  { k: "2026", s: "của bạn, gói gọn trong 4 trang." },
  { k: "1.284", s: "giao dịch đã ghi. 71% bằng giọng nói hoặc tin nhắn." },
  { k: "T9", s: "tầng Dự phòng đầy 100%. Bạn có 3 tháng an toàn." },
  { k: "9,8tr", s: "giữ lại được nhờ “Hỏi trước khi mua”: 7 món bạn đã bỏ qua." },
];
export function Wrap({ app, nav }) {
  const [i, setI] = useState(0);
  const last = i === WRAP.length - 1;
  return (
    <div data-theme="dark" style={{ flex: 1, display: "flex", flexDirection: "column", background: "var(--bg-primary)", color: "var(--text-primary)", padding: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 4 }}>{WRAP.map((_, j) => <span key={j} style={{ height: 4, background: j <= i ? "var(--text-primary)" : "var(--gray-700)" }} />)}</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "4px -12px 0" }}><span style={{ font: "var(--type-mono-small)", paddingLeft: 12 }}>MONSEY WRAP</span><IconButton icon="close" label="Đóng" onClick={() => nav.pop()} /></div>
      <div onClick={() => !last && setI(i + 1)} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16, cursor: last ? "default" : "pointer" }}>
        <span key={i} style={{ font: "400 96px/96px var(--font-pixel)", animation: "mn-step-in var(--dur-250) var(--ease-step-4)" }}>{WRAP[i].k}</span>
        <span style={{ font: "var(--type-title)", textWrap: "pretty" }}>{WRAP[i].s}</span>
      </div>
      {last ? <Button fullWidth size="lg" icon="reciept" onClick={() => nav.replace("receipt", { year: true })} style={{ background: "var(--bg-inverse)", color: "var(--text-inverse)" }}>Xem hoá đơn pixel năm</Button> : <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)", textAlign: "center" }}>Chạm để tiếp</span>}
    </div>
  );
}
