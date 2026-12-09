import React, { useState } from "react";
import { AppHeader } from "../../components/navigation/AppHeader.jsx";
import { Button } from "../../components/core/Button.jsx";
import { Chip } from "../../components/core/Chip.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { SegmentedControl } from "../../components/core/SegmentedControl.jsx";
import { CategoryIcon, CATEGORIES } from "../../components/core/CategoryIcon.jsx";
import { Amount, formatMoney, formatCompact , compactParts } from "../../components/money/Amount.jsx";
import { TransactionList } from "../../components/money/TransactionList.jsx";
import { BudgetBar } from "../../components/dataviz/BudgetBar.jsx";
import { ProgressRing } from "../../components/dataviz/ProgressRing.jsx";
import { WaitItem } from "../../components/planning/WaitItem.jsx";
import { RecurringRow } from "../../components/planning/RecurringRow.jsx";
import { DebtRow } from "../../components/planning/DebtRow.jsx";
import { TextField } from "../../components/forms/TextField.jsx";
import { BottomSheet } from "../../components/overlays/BottomSheet.jsx";
import { Illustration } from "../../components/feedback/Illustration.jsx";
import { EmptyState } from "../../components/feedback/EmptyState.jsx";
import { Screen, Scroll, Pad, Section, Gap, KV, Muted, Card, useCollapse } from "./ui.jsx";
import { LargeTitle } from "../../components/navigation/LargeTitle.jsx";
import { Pill, PillRow, AvatarPill, Hero, Unit, Row, Bar } from "./compact.jsx";
import { AdCard } from "./pro.jsx";
import { IconButton } from "../../components/core/IconButton.jsx";
import { groupTxs, HOURLY, TIER_META, monthly, cadenceText } from "./data.js";


const SEGS = [{ value: "budget", label: "Ngân sách" }, { value: "goals", label: "Mục tiêu" }, { value: "wait", label: "Chờ mua" }, { value: "recurring", label: "Chi cố định" }, { value: "debts", label: "Vay nợ" }, { value: "soon", label: "Sắp có" }];
const num = (s) => parseInt(String(s).replace(/\D/g, "")) || 0;
const dots = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/* Kế hoạch (compact) — hero "còn tiêu được" · tools as rows with one mini figure each. No cards. */
export function Plan({ app, nav }) {
  const { db } = app;
  const limit = db.budgets.reduce((s, b) => s + b.limit, 0), spent = db.budgets.reduce((s, b) => s + b.spent, 0);
  const fixed = db.recurring.filter((r) => !r.detected && !r.cancelled).reduce((s, r) => s + monthly(r), 0);
  const owed = db.debts.filter((d) => d.direction === "lend").reduce((s, d) => s + d.total - d.paid, 0), owe = db.debts.filter((d) => d.direction === "borrow").reduce((s, d) => s + d.total - d.paid, 0);
  const net = owed - owe;
  const running = db.goals.filter((g) => g.saved < g.target).length;
  const left = Math.max(0, limit - spent);
  return (
    <>
      <PillRow left={<Pill caret>Tháng 10</Pill>} right={<><Pill icon="more-horizontal" label="Thêm" onClick={() => nav.push("soon")} /><AvatarPill name={app.cfg.name} onClick={() => nav.push("profile")} /></>} />
      <Scroll>
        <div style={{ display: "flex", flexDirection: "column", gap: 32, paddingBottom: 100 }}>
          <Hero caption="Tháng này còn tiêu được" sub={"≈ " + formatCompact(Math.round(left / 17 / 1000) * 1000) + "/ngày · còn 17 ngày"} style={{ paddingTop: 20 }}>
            <span>{compactParts(left)[0]}</span><Unit>{compactParts(left)[1]}</Unit>
          </Hero>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Row icon="chart-bar" title="Ngân sách" value={Math.round((spent / limit) * 100) + "%"} onClick={() => nav.push("budgets")}><Bar value={spent / limit} style={{ marginTop: 4 }} /></Row>
            <Row icon="calendar-month" title="Chi cố định" value={formatCompact(fixed) + "/tháng"} onClick={() => nav.push("fixedList")} />
            <Row icon="bullseye-arrow" title="Mục tiêu" value={String(running)} onClick={() => nav.push("goals")} />
            <Row icon="hourglass" title="Chờ mua" value={String(db.waitlist.length)} onClick={() => nav.push("waitlist")} />
            <Row icon="users" title="Sổ nợ" value={(net >= 0 ? "+" : "\u2212") + formatCompact(Math.abs(net))} valueTone={net >= 0 ? "var(--positive-text)" : undefined} onClick={() => nav.push("debts")} />
          </div>
          {!app.cfg.pro && <AdCard slot={1} />}
        </div>
      </Scroll>
    </>
  );
}

export function Budgets({ app, nav }) {
  const { db } = app;
  const limit = db.budgets.reduce((s, b) => s + b.limit, 0), spent = db.budgets.reduce((s, b) => s + b.spent, 0);
  return (
    <Screen title="Ngân sách" nav={nav} actions={<IconButton icon="plus" label="Tạo ngân sách" onClick={() => nav.push("budgetNew")} />}>
      <Pad gap={28} style={{ paddingBottom: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>Đã dùng tháng 10</span><Amount value={spent} size="xl" /><span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>/ {formatMoney(limit)}</span></div>
        <Section title="Theo danh mục">
          <div style={{ display: "flex", flexDirection: "column" }}>{db.budgets.map((b, i) => <button key={b.category} type="button" onClick={() => nav.push("budget", { category: b.category })} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 0", background: "none", border: "none", borderTop: i ? "var(--border-1) solid var(--border-subtle)" : "none", color: "var(--text-primary)", textAlign: "left", cursor: "pointer" }}><CategoryIcon category={b.category} /><BudgetBar label={CATEGORIES[b.category].label} spent={b.spent} limit={b.limit} projected={b.projected} style={{ flex: 1 }} /></button>)}</div>
        </Section>
        <Button variant="secondary" icon="plus" onClick={() => nav.push("budgetNew")}>Tạo ngân sách</Button>
      </Pad>
    </Screen>
  );
}
export function Goals({ app, nav }) {
  const { db } = app;
  return (
    <Screen title="Mục tiêu" nav={nav} actions={<IconButton icon="plus" label="Tạo mục tiêu" onClick={() => nav.push("goalNew")} />}>
      <Pad gap={28} style={{ paddingBottom: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>Đã để dành cho mục tiêu</span><Amount value={db.goals.reduce((s, g) => s + g.saved, 0)} size="xl" /></div>
        <Section title={db.goals.length + " mục tiêu"}>
          {db.goals.map((g) => (
            <Card key={g.id} strong={g.saved >= g.target} onClick={() => nav.push("goal", { id: g.id })} style={{ flexDirection: "row", alignItems: "center", gap: 16, padding: 12 }}>
              <ProgressRing value={g.saved / g.target} size={64} />
              <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ font: "var(--type-headline)" }}>{g.name}</span>
                <span style={{ font: "var(--type-mono-small)" }}>{formatMoney(g.saved)} / {formatCompact(g.target)}</span>
                <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Tầng {TIER_META[g.tier].label} · {g.monthly ? formatCompact(g.monthly) + "/tháng · xong " + g.due : g.due}</span>
              </span>
              <Icon name="chevron-right" />
            </Card>
          ))}
        </Section>
      </Pad>
    </Screen>
  );
}
export function Waitlist({ app, nav }) {
  const { db } = app;
  return (
    <Screen title="Chờ mua" nav={nav} subtitle="Hỏi trước khi mua · giữ món lại để nghĩ kỹ">
      <Pad gap={28} style={{ paddingBottom: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ font: "var(--type-body-small)", display: "inline-flex", alignItems: "center", gap: 6, color: "var(--text-secondary)" }}><span style={{ width: 6, height: 6, background: "var(--positive-signal)" }} />Đã giữ lại nhờ bỏ qua</span>
          <Amount value={db.saved} size="xl" animate />
          <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>7 món · {Math.round(db.saved / HOURLY)} giờ làm việc</span>
        </div>
        <Section title="Đang chờ">
          {db.waitlist.length ? db.waitlist.map((w) => <WaitItem key={w.id} {...w} hourlyRate={HOURLY} onClick={() => nav.push("wait", { id: w.id })} style={{ borderRadius: 16, overflow: "hidden" }} />) : <EmptyState compact title="Không có món nào chờ">Thêm món từ ⊕ → camera → Món đồ.</EmptyState>}
        </Section>
        <Button variant="secondary" icon="camera" onClick={() => nav.push("capture", { mode: "camera", doc: "item" })}>Chụp món muốn mua</Button>
      </Pad>
    </Screen>
  );
}
export function Debts({ app, nav }) {
  const { db } = app;
  const owed = db.debts.filter((d) => d.direction === "lend").reduce((s, d) => s + d.total - d.paid, 0), owe = db.debts.filter((d) => d.direction === "borrow").reduce((s, d) => s + d.total - d.paid, 0);
  return (
    <Screen title="Sổ nợ" nav={nav} actions={<IconButton icon="plus" label="Thêm khoản" onClick={() => nav.push("debtNew")} />}>
      <Pad gap={28} style={{ paddingBottom: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}><span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>Ròng · người khác nợ bạn trừ bạn nợ</span><Amount value={owed - owe} kind={owed - owe >= 0 ? "income" : "expense"} size="xl" /><span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>Được nợ {formatMoney(owed)} · đang nợ {formatMoney(owe)}</span></div>
        <Section title={db.debts.length + " khoản"}><div style={{ margin: "0 -16px" }}>{db.debts.map((d) => <DebtRow key={d.id} {...d} onClick={() => nav.push("debt", { id: d.id })} />)}</div></Section>
        <Button variant="secondary" icon="plus" onClick={() => nav.push("debtNew")}>Thêm khoản vay / cho vay</Button>
      </Pad>
    </Screen>
  );
}
export function Soon({ app, nav }) {
  return (
    <Screen title="Sắp có" nav={nav} subtitle="Bấm “Tôi cần” để Monsey ưu tiên.">
      <Pad gap={12} style={{ paddingBottom: 24 }}>
        {[["gift", "Sổ tiền mừng có đi có lại", "Ghi đám cưới, sinh nhật, mừng tuổi: ai mừng bao nhiêu, nhắc khi đến lượt bạn."], ["users", "Sổ hụi / họ", "Theo dõi kỳ góp, kỳ hốt, lãi hụi và các thành viên."], ["calendar-month", "Mùa chi tiêu âm lịch", "Dự trù Tết, rằm, giỗ theo lịch âm, nhắc để dành trước."]].map(([ic, t, d]) => <SoonItem key={t} icon={ic} title={t} body={d} app={app} />)}
      </Pad>
    </Screen>
  );
}
function SoonItem({ icon, title, body, app }) {
  const [v, setV] = useState(false);
  return <div style={{ border: "var(--border-1) dashed var(--border-strong)", borderRadius: 16, padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}><Icon name={icon} /><span style={{ font: "var(--type-headline)", flex: 1 }}>{title}</span><Chip variant="code">P2</Chip></div>
    <Muted>{body}</Muted>
    <Button size="sm" variant={v ? "primary" : "secondary"} icon={v ? "check" : "heart"} onClick={() => { setV(!v); !v && app.toast("Cảm ơn! Đã ghi nhận"); }} style={{ alignSelf: "flex-start" }}>{v ? "Đã bình chọn" : "Tôi cần"}</Button>
  </div>;
}

export function BudgetDetail({ app, nav, params }) {
  const b = app.db.budgets.find((x) => x.category === params.category) || app.db.budgets[0];
  const [edit, setEdit] = useState(false);
  const [lim, setLim] = useState(dots(b.limit));
  const over = b.spent > b.limit;
  return (
    <Screen title={"Ngân sách " + CATEGORIES[b.category].label} nav={nav} actions={<Button size="sm" variant="tertiary" onClick={() => setEdit(true)}>Sửa</Button>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <span style={{ font: "var(--type-body-small)", color: over ? "var(--negative-text)" : "var(--text-secondary)", fontWeight: over ? 600 : 400 }}>{over ? "✕ Đã vượt" : "Còn lại"} · 17 ngày</span>
        <Amount value={Math.abs(b.limit - b.spent)} size="l" kind={over ? "expense" : undefined} style={over ? { color: "var(--negative-text)", fontFamily: "var(--font-pixel-warn)" } : undefined} />
        <BudgetBar spent={b.spent} limit={b.limit} projected={b.projected} label="Đã dùng" />
        <div style={{ display: "flex", gap: 12 }}><Icon name="zap" filled /><Muted style={{ flex: 1 }}>{over ? "Để về lại mức, mỗi ngày còn lại nên chi tối đa 0 ₫ cho Mua sắm. Hoặc tăng hạn mức lấy từ Giải trí (còn 540k)." : "Giữ nhịp hiện tại, bạn sẽ còn dư khoảng " + formatMoney(b.limit - (b.projected || b.spent)) + " cuối tháng."}</Muted></div>
      </Pad>
      <TransactionList groups={groupTxs(app.db.txs.filter((t) => t.category === b.category))} onSelect={(t) => nav.push("tx", { id: t.id })} />
      {edit && <BottomSheet title="Hạn mức tháng" onClose={() => setEdit(false)} footer={<Button fullWidth onClick={() => { app.up("budgets", (all) => all.map((x) => (x.category === b.category ? { ...x, limit: num(lim) } : x))); setEdit(false); app.toast("Đã cập nhật ngân sách"); }}>Lưu</Button>}>
        <TextField label="Hạn mức" value={lim} onChange={(v) => setLim(dots(num(v)))} inputMode="numeric" trailing={<span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
      </BottomSheet>}
    </Screen>
  );
}
export function BudgetNew({ app, nav }) {
  const [cat, setCat] = useState("health");
  const [lim, setLim] = useState(500000);
  const avg = { health: 420000, education: 1100000, bills: 960000, housing: 6500000, other: 300000, savings: 2000000 }[cat] || 600000;
  const sug = [Math.round(avg * 0.9 / 50000) * 50000, Math.round(avg * 1.05 / 50000) * 50000, Math.round(avg * 1.25 / 50000) * 50000];
  return (
    <Screen title="Tạo ngân sách" nav={nav} footer={<Button fullWidth onClick={() => { app.up("budgets", (all) => [...all.filter((x) => x.category !== cat), { category: cat, limit: lim, spent: 0 }]); nav.pop(); app.toast("Đã tạo ngân sách " + CATEGORIES[cat].label); setTimeout(() => app.askNotify(), 700); }}>Tạo ngân sách</Button>}>
      <Pad style={{ paddingTop: 16 }}>
        <span style={{ font: "var(--type-label)" }}>Danh mục</span>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>{Object.keys(CATEGORIES).filter((k) => !["income", "transfer"].includes(k)).map((k) => <button key={k} type="button" onClick={() => setCat(k)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, background: "none", border: "none", cursor: "pointer", color: "var(--text-primary)", font: "var(--type-caption)" }}><CategoryIcon category={k} selected={cat === k} size={44} />{CATEGORIES[k].label}</button>)}</div>
        <div style={{ border: "var(--border-1) solid var(--border-strong)", padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}><Icon name="zap" filled /><span style={{ font: "var(--type-body-small)" }}>3 tháng qua bạn chi trung bình <b style={{ font: "var(--type-mono-amount)" }}>{formatMoney(avg)}</b>/tháng cho {CATEGORIES[cat].label}.</span></div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{sug.map((s, i) => <Chip key={s} selected={lim === s} onClick={() => setLim(s)}>{["Siết", "Vừa", "Thoải mái"][i]} · {formatCompact(s)}</Chip>)}</div>
        </div>
        <TextField label="Hoặc tự nhập" value={dots(lim)} onChange={(v) => setLim(num(v))} inputMode="numeric" trailing={<span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
      </Pad>
    </Screen>
  );
}

export function GoalDetail({ app, nav, params }) {
  const g = app.db.goals.find((x) => x.id === params.id) || app.db.goals[1];
  const [sheet, setSheet] = useState(false);
  const [amt, setAmt] = useState(500000);
  const [src, setSrc] = useState("vcb");
  const full = g.saved >= g.target;
  return (
    <Screen title="Mục tiêu" nav={nav} footer={<Button fullWidth icon="plus" onClick={() => setSheet(true)}>Nạp tiền</Button>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16, alignItems: "center" }}>
        <ProgressRing value={g.saved / g.target} size={160} sublabel={full ? "Đã đủ" : "Còn " + formatCompact(g.target - g.saved)} />
        <span style={{ font: "var(--type-display-s)", textAlign: "center" }}>{g.name}</span>
        <span style={{ font: "var(--type-mono-amount)" }}>{formatMoney(g.saved)} / {formatMoney(g.target)}</span>
      </Pad>
      <Pad style={{ paddingBottom: 16 }}>
        <div><KV k="Tầng trong tháp" v={TIER_META[g.tier].label} mono={false} /><KV k="Cần để dành" v={g.monthly ? formatMoney(g.monthly) + "/tháng" : "—"} /><KV k="Dự kiến xong" v={g.due} /></div>
        {!full && <div style={{ display: "flex", gap: 12 }}><Icon name="zap" filled /><Muted style={{ flex: 1 }}>Nếu nạp thêm 300.000 ₫/tháng, bạn xong sớm hơn 1 tháng. Khoản “Phí” tháng này (420k) vừa đủ.</Muted></div>}
        <Section title="Lịch sử nạp">
          <div>{[["13/10", 2000000, "Vietcombank"], ["13/09", 1800000, "Vietcombank"], ["02/09", 600000, "Tiền mặt"]].map(([d, v, w]) => <KV key={d} k={d + " · " + w} v={"+" + formatMoney(v)} />)}</div>
        </Section>
      </Pad>
      {sheet && <BottomSheet title="Nạp vào mục tiêu" onClose={() => setSheet(false)} footer={<Button fullWidth onClick={() => { app.up("goals", (all) => all.map((x) => (x.id === g.id ? { ...x, saved: x.saved + amt } : x))); setSheet(false); app.toast("Đã nạp " + formatMoney(amt) + " vào " + g.name); }}>Nạp {formatMoney(amt)}</Button>}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 8 }}>
          <span style={{ font: "var(--type-label)" }}>Số tiền</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{[200000, 500000, 1000000, 1800000].map((v) => <Chip key={v} selected={amt === v} onClick={() => setAmt(v)}>{formatCompact(v)}</Chip>)}</div>
          <span style={{ font: "var(--type-label)" }}>Từ ví</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{app.db.wallets.filter((w) => !w.currency).map((w) => <Chip key={w.id} selected={src === w.id} onClick={() => setSrc(w.id)}>{w.name} · {formatCompact(w.balance)}</Chip>)}</div>
        </div>
      </BottomSheet>}
    </Screen>
  );
}
export function GoalNew({ app, nav }) {
  const [name, setName] = useState("Mua xe máy");
  const [target, setTarget] = useState(35000000);
  const [months, setMonths] = useState(12);
  const [tier, setTier] = useState(1);
  const monthly = Math.ceil(target / months / 10000) * 10000;
  return (
    <Screen title="Tạo mục tiêu" nav={nav} footer={<Button fullWidth onClick={() => { app.up("goals", (all) => [...all, { id: "g" + Date.now(), name, tier, saved: 0, target, monthly, due: months + " tháng" }]); nav.pop(); app.toast("Đã tạo mục tiêu " + name); }}>Tạo mục tiêu</Button>}>
      <Pad style={{ paddingTop: 16 }}>
        <TextField label="Tên mục tiêu" value={name} onChange={setName} />
        <TextField label="Số tiền cần" value={dots(target)} onChange={(v) => setTarget(num(v))} inputMode="numeric" trailing={<span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
        <span style={{ font: "var(--type-label)" }}>Trong bao lâu</span>
        <div style={{ display: "flex", gap: 8 }}>{[6, 12, 24].map((m) => <Chip key={m} selected={months === m} onClick={() => setMonths(m)}>{m} tháng</Chip>)}</div>
        <span style={{ font: "var(--type-label)" }}>Gắn với tầng</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{TIER_META.map((t, i) => <Chip key={i} selected={tier === i} onClick={() => setTier(i)}>{t.label}</Chip>)}</div>
        <div style={{ background: "var(--bg-inverse)", color: "var(--text-inverse)", padding: 16, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ font: "var(--type-body-small)", display: "inline-flex", gap: 6, alignItems: "center" }}><Icon name="zap" />AI tính: cần để dành</span>
          <Amount value={monthly} size="m" />
          <span style={{ font: "var(--type-caption)" }}>mỗi tháng · = {Math.round((monthly / app.cfg.income) * 100)}% thu nhập</span>
        </div>
      </Pad>
    </Screen>
  );
}

export function WaitDetail({ app, nav, params }) {
  const w = app.db.waitlist.find((x) => x.id === params.id) || app.db.waitlist[0];
  const [skip, setSkip] = useState(false);
  const [goal, setGoal] = useState("g3");
  if (!w) return <Screen title="Chờ mua" nav={nav}><EmptyState compact title="Món này đã được xử lý" /></Screen>;
  const hours = w.price / HOURLY;
  const ready = w.endsAt <= Date.now();
  const remove = () => app.up("waitlist", (all) => all.filter((x) => x.id !== w.id));
  return (
    <Screen title="Hỏi trước khi mua" nav={nav} footer={<><Button variant="secondary" style={{ flex: 1 }} onClick={() => { app.addTxs([{ title: w.name, amount: w.price, category: "shopping", wallet: "Vietcombank", discretionary: true }]); remove(); nav.pop(); app.toast("Đã ghi −" + formatMoney(w.price)); }}>Mua</Button><Button style={{ flex: 1.4 }} icon="bullseye-arrow" onClick={() => setSkip(true)}>Bỏ qua</Button></>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <div style={{ display: "flex", gap: 12 }}><Illustration size={112} label="ảnh sản phẩm" /><div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}><span style={{ font: "var(--type-headline)" }}>{w.name}</span><span style={{ font: "var(--type-mono-l)" }}>{formatMoney(w.price)}</span><span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{w.source}</span></div></div>
        <WaitItem {...w} hourlyRate={HOURLY} />
        <div style={{ border: "var(--border-2) solid var(--border-strong)", padding: 16, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>Giá =</span>
          <span style={{ font: "var(--type-display-l)" }}>{hours.toFixed(0)} giờ làm việc</span>
          <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{ready ? "Hết thời gian chờ. Bạn vẫn muốn nó chứ?" : "Đang trong thời gian chờ. Bạn vẫn có thể quyết định ngay."}</span>
        </div>
        <Section title="Tác động">
          <BudgetBar label="Ngân sách Mua sắm" spent={1620000 + w.price} limit={1500000} />
          <div style={{ display: "flex", gap: 12, font: "var(--type-body-small)" }}><Icon name="bullseye-arrow" /><span style={{ flex: 1 }}>Laptop mới: chậm thêm ~{Math.max(1, Math.round(w.price / 2100000))} tháng</span></div>
          <div style={{ display: "flex", gap: 12, font: "var(--type-body-small)" }}><Icon name="shield" /><span style={{ flex: 1 }}>Tầng Dự phòng: vẫn đầy</span></div>
        </Section>
      </Pad>
      {skip && <BottomSheet title="Chuyển tiền vào mục tiêu" onClose={() => setSkip(false)} footer={<Button fullWidth onClick={() => { app.up("goals", (all) => all.map((x) => (x.id === goal ? { ...x, saved: x.saved + w.price } : x))); app.up("saved", (s) => s + w.price); remove(); nav.pop(); app.toast("Đã bỏ qua. +" + formatMoney(w.price) + " vào mục tiêu"); }}>Bỏ qua & chuyển {formatCompact(w.price)}</Button>}>
        <Muted>Bỏ qua món này và chuyển số tiền tương đương vào:</Muted>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 0" }}>{app.db.goals.filter((g) => g.saved < g.target).map((g) => <Chip key={g.id} selected={goal === g.id} onClick={() => setGoal(g.id)} icon="bullseye-arrow">{g.name}</Chip>)}</div>
      </BottomSheet>}
    </Screen>
  );
}

export function DebtDetail({ app, nav, params }) {
  const d = app.db.debts.find((x) => x.id === params.id) || app.db.debts[0];
  const [sheet, setSheet] = useState(false);
  const [amt, setAmt] = useState(500000);
  const lend = d.direction === "lend";
  const left = d.total - d.paid;
  return (
    <Screen title={d.person} nav={nav} footer={<Button fullWidth icon="check" disabled={!left} onClick={() => setSheet(true)}>Ghi nhận trả</Button>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{lend ? d.person + " còn nợ bạn" : "Bạn còn nợ " + d.person}</span>
        <Amount value={left} size="l" kind={lend ? "income" : "expense"} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(20,1fr)", gap: 2 }}>{Array.from({ length: 20 }).map((_, i) => <span key={i} style={{ height: 8, background: i < Math.round((d.paid / d.total) * 20) ? "var(--chart-ink)" : "var(--chart-track)" }} />)}</div>
        <div><KV k="Tổng" v={formatMoney(d.total)} /><KV k="Đã trả" v={formatMoney(d.paid)} />{d.due && <KV k="Hạn" v={d.due + "/2026"} />}{d.note && <KV k="Ghi chú" v={d.note} mono={false} />}</div>
        <Button variant="tertiary" icon="notification" onClick={() => app.toast("Đã gửi nhắc nhẹ qua Zalo")}>{lend ? "Nhắc " + d.person : "Nhắc tôi trước hạn"}</Button>
        <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Khoản đi vay được trừ vào tài sản ròng ở tab Tài sản.</span>
      </Pad>
      {sheet && <BottomSheet title="Ghi nhận trả" onClose={() => setSheet(false)} footer={<Button fullWidth onClick={() => { app.up("debts", (all) => all.map((x) => (x.id === d.id ? { ...x, paid: Math.min(x.total, x.paid + amt) } : x))); setSheet(false); app.toast("Đã ghi nhận " + formatMoney(amt)); }}>Lưu</Button>}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", paddingBottom: 8 }}>{[200000, 500000, 1000000, left].map((v, i) => <Chip key={i} selected={amt === v} onClick={() => setAmt(v)}>{i === 3 ? "Trả hết · " + formatCompact(v) : formatCompact(v)}</Chip>)}</div>
      </BottomSheet>}
    </Screen>
  );
}
export function DebtNew({ app, nav }) {
  const [dir, setDir] = useState("lend");
  const [p, setP] = useState("");
  const [amt, setAmt] = useState(0);
  const [due, setDue] = useState("30/11");
  return (
    <Screen title="Khoản vay mới" nav={nav} footer={<Button fullWidth disabled={!p || !amt} onClick={() => { app.up("debts", (all) => [{ id: "d" + Date.now(), person: p, direction: dir, total: amt, paid: 0, due }, ...all]); nav.pop(); app.toast("Đã thêm khoản " + (dir === "lend" ? "cho vay" : "đi vay")); }}>Lưu</Button>}>
      <Pad style={{ paddingTop: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>{[["lend", "Cho vay"], ["borrow", "Đi vay"]].map(([v, l]) => <Chip key={v} selected={dir === v} onClick={() => setDir(v)}>{l}</Chip>)}</div>
        <TextField label={dir === "lend" ? "Người vay" : "Người cho vay"} placeholder="VD: Trần Huy" value={p} onChange={setP} icon="user" />
        <TextField label="Số tiền" value={amt ? dots(amt) : ""} onChange={(v) => setAmt(num(v))} inputMode="numeric" trailing={<span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
        <span style={{ font: "var(--type-label)" }}>Hạn trả</span>
        <div style={{ display: "flex", gap: 8 }}>{["30/10", "30/11", "31/12", "Không hạn"].map((x) => <Chip key={x} selected={due === x} onClick={() => setDue(x)}>{x}</Chip>)}</div>
      </Pad>
    </Screen>
  );
}
