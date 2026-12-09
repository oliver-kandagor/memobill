import React, { useState } from "react";
import { Tabs } from "../../components/core/Tabs.jsx";
import { Button } from "../../components/core/Button.jsx";
import { Chip } from "../../components/core/Chip.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { Switch } from "../../components/core/Switch.jsx";
import { ListRow } from "../../components/core/ListRow.jsx";
import { CategoryIcon, CATEGORIES } from "../../components/core/CategoryIcon.jsx";
import { Amount, formatMoney, formatCompact , compactParts } from "../../components/money/Amount.jsx";
import { RecurringRow } from "../../components/planning/RecurringRow.jsx";
import { WorthRating } from "../../components/planning/WorthRating.jsx";
import { BarChart } from "../../components/dataviz/BarChart.jsx";
import { TextField } from "../../components/forms/TextField.jsx";
import { BottomSheet } from "../../components/overlays/BottomSheet.jsx";
import { Dialog } from "../../components/overlays/Dialog.jsx";
import { Illustration } from "../../components/feedback/Illustration.jsx";
import { PixelLoader } from "../../components/core/PixelLoader.jsx";
import { Screen, Pad, Section, KV, Muted, Card } from "./ui.jsx";
import { IconButton } from "../../components/core/IconButton.jsx";
import { HOURLY, monthly, cadenceText } from "./data.js";
import { Pill, TitleBar, Hero, Unit, Row, GroupHead, FloatSheet, Group } from "./compact.jsx";
import { Scroll } from "./ui.jsx";
import { Locked } from "./pro.jsx";

const TYPES = [{ value: "essential", label: "Thiết yếu" }, { value: "sub", label: "Subscription" }, { value: "installment", label: "Trả góp" }];
const MONTHS = ["T5", "T6", "T7", "T8", "T9", "T10"];
const active = (db) => db.recurring.filter((r) => !r.detected && !r.cancelled);
const sub = (r) => (r.installment ? "Kỳ " + r.installment.paid + "/" + r.installment.total + " · ngày " + r.day : cadenceText(r));

/** 30-day timeline: one cell per day; charged days solid, height ~ amount. */
function Timeline({ items, onPick }) {
  const days = Array.from({ length: 30 }, (_, i) => items.filter((r) => r.dueIn === i + 1 || (r.dueIn === 0 && i === 0)));
  const max = Math.max(1, ...days.map((d) => d.reduce((s, r) => s + r.amount, 0)));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(30, 1fr)", gap: 2, height: 56, alignItems: "end", borderBottom: "var(--border-1) solid var(--border-strong)" }}>
        {days.map((d, i) => { const v = d.reduce((s, r) => s + r.amount, 0); return (
          <button key={i} type="button" disabled={!v} onClick={() => onPick(d[0])} aria-label={v ? "Ngày " + (i + 1) + ": " + formatMoney(v) : undefined}
            style={{ height: v ? Math.max(8, Math.round((Math.sqrt(v / max) * 52) / 4) * 4) : 4, padding: 0, border: "none", background: v ? (d.some((r) => r.dueIn <= 3) ? "var(--chart-ink)" : "var(--pattern-dither-50)") : "var(--chart-track)", cursor: v ? "pointer" : "default" }} />
        ); })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", font: "var(--type-mono-small)", color: "var(--text-secondary)" }}><span>15/10</span><span>22/10</span><span>29/10</span><span>05/11</span><span>13/11</span></div>
    </div>
  );
}

/* Chi cố định (compact) — no tabs. hero /tháng · 30-day strip · one list grouped by type · one banner. */
export function FixedList({ app, nav }) {
  const [more, setMore] = useState(false);
  const items = active(app.db);
  const total = items.reduce((s, r) => s + monthly(r), 0);
  const cut = items.filter((r) => r.type === "sub" && r.worth === "waste");
  const save = Math.max(3800000, cut.reduce((s, r) => s + monthly(r), 0) * 12);
  return (
    <>
      <TitleBar title="Chi cố định" onBack={() => nav.pop()} right={<Pill icon="more-horizontal" label="Thêm" onClick={() => setMore(true)} style={{ background: "none" }} />} />
      <Scroll>
        <div style={{ display: "flex", flexDirection: "column", gap: 32, paddingBottom: 100 }}>
          <Hero caption="Mỗi tháng" sub={"≈ " + formatCompact(total * 12) + "/năm"} style={{ paddingTop: 12 }}>
            <span>{compactParts(total)[0]}</span><Unit>{compactParts(total)[1] + "/tháng"}</Unit>
          </Hero>
          <div style={{ padding: "0 20px" }}><Timeline items={items.filter((r) => !r.paid)} onPick={(r) => nav.push("fixed", { id: r.id })} /></div>
          {TYPES.map((t) => {
            const list = items.filter((r) => r.type === t.value).sort((a, b) => a.dueIn - b.dueIn);
            if (!list.length) return null;
            return (
              <div key={t.value} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <GroupHead title={t.label} value={formatCompact(list.reduce((s, r) => s + monthly(r), 0)) + "/tháng"} />
                {list.map((r) => <Row key={r.id} category={r.category} title={r.name} sub={!r.paid && r.dueIn <= 3 ? (r.dueIn === 1 ? "Trừ tiền ngày mai" : "Sau " + r.dueIn + " ngày") : undefined} value={formatCompact(monthly(r))} onClick={() => nav.push("fixed", { id: r.id })} />)}
              </div>
            );
          })}
          {app.cfg.pro || (app.cfg.unlocked || {}).ways ? (
          <button type="button" onClick={() => nav.push("fixedCut")} style={{ display: "flex", alignItems: "center", gap: 12, margin: "0 20px", minHeight: 56, padding: "0 16px", borderRadius: 16, border: "none", background: "var(--positive-bg)", color: "var(--text-primary)", font: "600 16px/22px var(--font-sans)", textAlign: "left", cursor: "pointer" }}>
            <span style={{ flex: 1 }}>Có thể tiết kiệm {formatCompact(save)}/năm</span><Icon name="arrow-right" />
          </button>
          ) : <div style={{ margin: "0 20px" }}><Locked value={"Có thể tiết kiệm " + formatCompact(save) + "/năm"} minHeight={56} onUnlock={() => app.pro("You could save " + (Math.round(save / 100000) * 100000).toLocaleString("en-US") + " ₫/year. Pro is 199,000 ₫.", { alt: { label: "Unlock 1 suggestion with an ad", onClick: () => app.reward({ title: "Mở 1 gợi ý tiết kiệm", reward: "Xem 1 quảng cáo để mở 1 gợi ý cắt giảm. Pro mở tất cả, kèm lịch sử giá.", onReward: () => { app.set("unlocked", (u) => ({ ...(u || {}), ways: true })); nav.push("fixedCut"); } }) } })}><div style={{ minHeight: 56, borderRadius: 16, background: "var(--positive-bg)" }} /></Locked></div>}
        </div>
      </Scroll>
      {more && <FloatSheet title="Chi cố định" onClose={() => setMore(false)}>{(close) => <Group items={[{ value: "add", label: "Thêm khoản", icon: "plus" }, { value: "remind", label: "Lịch nhắc", icon: "notification" }]} onPick={(v) => close(() => nav.push(v === "add" ? "fixedAdd" : "fixedRemind"))} />}</FloatSheet>}
    </>
  );
}
export const Fixed = FixedList;

const CANCEL = {
  "App Store": "Cài đặt → [Tên bạn] → Đăng ký → chọn gói → Huỷ đăng ký.",
  "Google Play": "Google Play → Ảnh hồ sơ → Thanh toán & gói thuê bao → Gói thuê bao → Huỷ.",
  Website: "Đăng nhập trang web → Tài khoản → Gói dịch vụ → Huỷ gói.",
  "Liên hệ": "Gói này cần huỷ trực tiếp tại quầy hoặc qua hotline. Mang theo CCCD.",
};
export function FixedDetail({ app, nav, params }) {
  const r = app.db.recurring.find((x) => x.id === params.id) || app.db.recurring[0];
  const [cancel, setCancel] = useState(false);
  const [done, setDone] = useState(false);
  const year = monthly(r) * 12;
  const hist = (r.cycle === "year" ? ["2026"] : MONTHS.slice(-r.history.length)).map((label, i) => ({ label, value: r.history[i] }));
  const rises = r.history.length > 1 && r.history[r.history.length - 1] > r.history[0];
  const upd = (patch) => app.up("recurring", (all) => all.map((x) => (x.id === r.id ? { ...x, ...patch } : x)));
  return (
    <Screen title={r.name} nav={nav} footer={r.cancelled ? <Button fullWidth variant="secondary" onClick={() => { upd({ cancelled: false }); app.toast("Đã khôi phục " + r.name); }}>Khôi phục khoản này</Button> : r.type === "sub" ? <><Button variant="secondary" icon="edit" style={{ flex: 1 }} onClick={() => app.toast("Sửa khoản")}>Sửa</Button><Button icon="close" style={{ flex: 1.4 }} onClick={() => setCancel(true)}>Cách huỷ</Button></> : <Button fullWidth variant="secondary" icon="edit" onClick={() => app.toast("Sửa khoản")}>Sửa</Button>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <CategoryIcon category={r.category} selected size={48} />
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}><span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{TYPES.find((x) => x.value === r.type).label}{r.cancelled ? " · Đã huỷ" : ""}</span><Amount value={r.amount} size="m" /><span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>/{r.cycle === "year" ? "năm" : "tháng"}{r.variable ? " · thay đổi theo tháng" : ""}</span></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", border: "var(--border-1) solid var(--border-strong)" }}>
          <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 2 }}><span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Quy năm</span><span style={{ font: "var(--type-mono-l)" }}>{formatCompact(year)}</span></div>
          <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 2, borderLeft: "var(--border-1) solid var(--border-strong)" }}><span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>= giờ làm việc / năm</span><span style={{ font: "var(--type-mono-l)" }}>{Math.round(year / HOURLY)} giờ</span></div>
        </div>
        <div>
          <KV k="Chu kỳ" v={cadenceText(r)} mono={false} />
          <KV k="Lần trừ tới" v={r.cancelled ? "—" : r.paid ? "Đã trả kỳ này" : r.dueIn === 0 ? "Hôm nay" : "Còn " + r.dueIn + " ngày"} />
          <KV k="Ví / thẻ" v={r.wallet} mono={false} />
          {r.installment && <KV k="Tiến độ trả góp" v={r.installment.paid + "/" + r.installment.total + " kỳ · còn " + formatCompact((r.installment.total - r.installment.paid) * r.amount)} />}
        </div>
        <Section title="Lịch sử giá">
          {hist.length > 1 ? <BarChart data={hist} highlight={hist.length - 1} height={88} /> : <Muted>Mới ghi nhận 1 kỳ.</Muted>}
          {rises && <div style={{ display: "flex", gap: 8, alignItems: "center", font: "var(--type-body-small)", fontWeight: 500, background: "var(--warning-fill)", color: "var(--warning-on)", padding: "6px 8px" }}><Icon name="trending-up" />Tăng {formatMoney(r.history[r.history.length - 1] - r.history[0])} so với 6 tháng trước</div>}
        </Section>
        {r.type === "sub" && <Section title="Tháng này có đáng không?">
          {r.usage && <Muted>{r.usage}</Muted>}
          <WorthRating value={r.worth} onChange={(v) => upd({ worth: v })} size="sm" />
        </Section>}
      </Pad>
      {cancel && <BottomSheet title={"Huỷ " + r.name} onClose={() => setCancel(false)} footer={<>
        {r.cancel !== "Liên hệ" && <Button fullWidth icon="external-link" onClick={() => { setDone(true); app.toast("Đã mở " + (r.cancel === "Website" ? "trang web" : r.cancel)); }}>Mở {r.cancel === "Website" ? "trang quản lý gói" : "trang đăng ký " + r.cancel}</Button>}
        <Button fullWidth variant={done || r.cancel === "Liên hệ" ? "primary" : "secondary"} icon="check" onClick={() => { upd({ cancelled: true, worth: r.worth }); setCancel(false); nav.push("fixedSaved", { id: r.id }); }}>Đánh dấu đã huỷ</Button>
      </>}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 8 }}>
          <div style={{ display: "flex", gap: 12 }}><Icon name="info-box" /><span style={{ flex: 1, font: "var(--type-body)", textWrap: "pretty" }}>{CANCEL[r.cancel || "Website"]}</span></div>
          <Muted>Monsey không thể huỷ thay bạn. Sau khi huỷ xong, quay lại và đánh dấu để ngừng nhắc thanh toán.</Muted>
        </div>
      </BottomSheet>}
    </Screen>
  );
}

/** After cut: move the saving into a goal or pyramid tier. */
export function FixedSaved({ app, nav, params }) {
  const ids = params.ids || [params.id];
  const items = app.db.recurring.filter((r) => ids.includes(r.id));
  const m = items.reduce((s, r) => s + monthly(r), 0);
  const [to, setTo] = useState("g3");
  const [auto, setAuto] = useState(true);
  const targets = [...app.db.goals.filter((g) => g.saved < g.target).map((g) => ({ id: g.id, label: g.name, icon: "bullseye-arrow" })), { id: "tier1", label: "Tháp · tầng Tích luỹ", icon: "buildings" }];
  return (
    <Screen title="Đã cắt" nav={nav} close footer={<Button fullWidth onClick={() => { if (to.startsWith("g")) app.up("goals", (all) => all.map((g) => (g.id === to ? { ...g, monthly: g.monthly + m } : g))); nav.reset("plan", { seg: "recurring" }); app.toast("+" + formatMoney(m) + "/tháng vào " + targets.find((x) => x.id === to).label); }}>Chuyển {formatCompact(m)}/tháng</Button>}>
      <Pad style={{ paddingTop: 24, paddingBottom: 16 }}>
        <Icon name="check" filled color="var(--positive-fill)" onColor="var(--positive-on)" />
        <span style={{ font: "var(--type-display-m)", color: "var(--positive-text)" }}>Giữ lại {formatCompact(m * 12)}/năm</span>
        <Muted>Từ {items.map((r) => r.name).join(", ")}. Đừng để số tiền này “bốc hơi” vào chi tiêu khác. Chuyển nó vào:</Muted>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>{targets.map((x) => <Chip key={x.id} icon={x.icon} selected={to === x.id} onClick={() => setTo(x.id)}>{x.label}</Chip>)}</div>
        <ListRow divider label="Tự chuyển mỗi tháng" description={"Vào ngày khoản cũ từng bị trừ"} trailing={<Switch checked={auto} onChange={setAuto} label="Tự chuyển" />} style={{ padding: "8px 0" }} />
      </Pad>
    </Screen>
  );
}

export function FixedCut({ app, nav }) {
  const subs = active(app.db).filter((r) => r.type === "sub");
  const sug = subs.filter((r) => r.worth === "waste" || r.worth === "ok");
  const [pick, setPick] = useState(sug.filter((r) => r.worth === "waste").map((r) => r.id));
  const m = sug.filter((r) => pick.includes(r.id)).reduce((s, r) => s + monthly(r), 0);
  const REASON = { waste: "Bạn chấm “Phí”", ok: "Bạn chấm “Ổn”" };
  return (
    <Screen title="Gợi ý cắt giảm" nav={nav} footer={<Button fullWidth disabled={!pick.length} onClick={() => { app.up("recurring", (all) => all.map((x) => (pick.includes(x.id) ? { ...x, cancelled: true } : x))); nav.replace("fixedSaved", { ids: pick }); }}>Cắt {pick.length} khoản · {formatCompact(m * 12)}/năm</Button>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <div style={{ display: "flex", gap: 12 }}><Icon name="zap" filled /><Muted style={{ flex: 1 }}>Dựa trên đánh giá “Có đáng không?” và tần suất bạn dùng. Monsey không tự huỷ: bạn sẽ được hướng dẫn huỷ từng khoản.</Muted></div>
        {sug.map((r) => { const on = pick.includes(r.id); return (
          <button key={r.id} type="button" onClick={() => setPick(on ? pick.filter((x) => x !== r.id) : [...pick, r.id])} style={{ display: "flex", gap: 12, alignItems: "center", padding: on ? 11 : 12, background: "var(--bg-primary)", color: "var(--text-primary)", border: (on ? "var(--border-2)" : "var(--border-1)") + " solid " + (on ? "var(--border-strong)" : "var(--border-control)"), textAlign: "left", cursor: "pointer" }}>
            <span style={{ width: 24, height: 24, flex: "none", boxSizing: "border-box", border: "var(--border-2) solid var(--border-strong)", background: on ? "var(--bg-inverse)" : "transparent", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{on && <Icon name="check" />}</span>
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}><span style={{ font: "var(--type-body)", fontWeight: 500 }}>{r.name}</span><span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{REASON[r.worth]}{r.usage ? " · " + r.usage : ""}</span></span>
            <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}><span style={{ font: "var(--type-mono-amount)" }}>{formatCompact(monthly(r) * 12)}</span><span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}>/năm</span></span>
          </button>
        ); })}
      </Pad>
    </Screen>
  );
}

export function FixedRemind({ app, nav }) {
  const items = active(app.db).filter((r) => !r.paid).sort((a, b) => a.dueIn - b.dueIn);
  const [lead, setLead] = useState(1);
  const [on, setOn] = useState(true);
  return (
    <Screen title="Lịch nhắc thanh toán" nav={nav}>
      <ListRow icon="notification" label="Nhắc trước khi trừ tiền" trailing={<Switch checked={on} onChange={setOn} label="Nhắc thanh toán" />} divider={false} />
      <Pad style={{ paddingBottom: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>{[[1, "1 ngày"], [3, "3 ngày"], [7, "7 ngày"]].map(([v, l]) => <Chip key={v} selected={lead === v} onClick={() => setLead(v)}>{l}</Chip>)}<Chip variant="code">08:00</Chip></div>
      </Pad>
      {items.map((r) => (
        <div key={r.id} style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 56, padding: "0 16px", borderTop: "var(--border-1) solid var(--border-default)" }}>
          <span style={{ width: 48, display: "flex", flexDirection: "column", alignItems: "center", border: "var(--border-1) solid " + (r.dueIn <= lead ? "var(--border-strong)" : "var(--border-default)"), background: r.dueIn <= lead ? "var(--bg-inverse)" : "transparent", color: r.dueIn <= lead ? "var(--text-inverse)" : "var(--text-primary)", padding: "4px 0" }}><span style={{ font: "var(--type-mono-amount)", fontWeight: 600 }}>{String(((14 + r.dueIn - 1) % 31) + 1).padStart(2, "0")}</span><span style={{ font: "var(--type-mono-small)" }}>{14 + r.dueIn > 31 ? "T11" : "T10"}</span></span>
          <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><span style={{ font: "var(--type-body)", fontWeight: 500 }}>{r.name}</span><span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{on ? "Nhắc " + (r.dueIn <= lead ? "hôm nay" : "trước " + lead + " ngày") : "Tắt nhắc"} · {r.wallet}</span></span>
          <span style={{ font: "var(--type-mono-amount)", fontWeight: 400 }}>−{formatMoney(r.amount)}</span>
        </div>
      ))}
    </Screen>
  );
}

export function FixedAdd({ app, nav }) {
  const [mode, setMode] = useState(null);
  const [scan, setScan] = useState(null);
  const [f, setF] = useState({ name: "", amount: "", type: "sub", cycle: "month", day: 1 });
  const detected = app.db.recurring.filter((r) => r.detected);
  const found = [{ name: "ChatGPT Plus", amount: 499000, category: "education" }, { name: "Apple Music", amount: 65000, category: "entertainment" }, { name: "iCloud+ 200GB", amount: 59000, category: "other", dup: true }];
  const [pick, setPick] = useState([0, 1]);
  const save = (rows) => { app.up("recurring", (all) => [...all, ...rows.map((x, i) => ({ id: "r" + Date.now() + i, type: "sub", cycle: "month", day: 1, dueIn: 17, wallet: "App Store", cancel: "App Store", history: [x.amount], category: "other", ...x }))]); nav.pop(); app.toast("Đã thêm " + rows.length + " khoản"); };
  if (mode === "screenshot") return (
    <Screen title="Chụp danh sách đăng ký" nav={nav} onBack={() => setMode(null)} footer={scan === "done" ? <Button fullWidth disabled={!pick.length} onClick={() => save(pick.map((i) => found[i]))}>Thêm {pick.length} khoản</Button> : null}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        {!scan && <><Muted>Mở Cài đặt → [Tên bạn] → Đăng ký (iOS) hoặc Google Play → Gói thuê bao, chụp màn hình rồi chọn ảnh ở đây.</Muted><Illustration size={160} label="ví dụ màn hình đăng ký" /><Button icon="image" onClick={() => { setScan("busy"); setTimeout(() => setScan("done"), 1100); }}>Chọn ảnh chụp màn hình</Button></>}
        {scan === "busy" && <div style={{ display: "flex", gap: 12, alignItems: "center", font: "var(--type-body)" }}><PixelLoader />Đang đọc ảnh…</div>}
        {scan === "done" && <>
          <span style={{ font: "var(--type-headline)" }}>AI tìm thấy 3 gói</span>
          {found.map((x, i) => { const on = pick.includes(i); return (
            <button key={i} type="button" disabled={x.dup} onClick={() => setPick(on ? pick.filter((y) => y !== i) : [...pick, i])} style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 56, padding: "0 12px", background: "var(--bg-primary)", color: x.dup ? "var(--text-disabled)" : "var(--text-primary)", border: "var(--border-1) solid " + (on ? "var(--border-strong)" : "var(--border-default)"), textAlign: "left", cursor: x.dup ? "default" : "pointer" }}>
              <span style={{ width: 24, height: 24, boxSizing: "border-box", border: "var(--border-2) solid " + (x.dup ? "var(--border-default)" : "var(--border-strong)"), background: on ? "var(--bg-inverse)" : "transparent", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{on && <Icon name="check" />}</span>
              <span style={{ flex: 1, display: "flex", flexDirection: "column" }}><span style={{ font: "var(--type-body)", fontWeight: 500 }}>{x.name}</span>{x.dup && <span style={{ font: "var(--type-caption)" }}>Đã có trong danh sách</span>}</span>
              <span style={{ font: "var(--type-mono-amount)", fontWeight: 400 }}>{formatMoney(x.amount)}</span>
            </button>
          ); })}
        </>}
      </Pad>
    </Screen>
  );
  if (mode === "manual") return (
    <Screen title="Nhập thủ công" nav={nav} onBack={() => setMode(null)} footer={<Button fullWidth disabled={!f.name || !f.amount} onClick={() => save([{ name: f.name, amount: parseInt(f.amount.replace(/\D/g, "")), type: f.type, cycle: f.cycle, day: f.day, cancel: f.type === "sub" ? "Website" : undefined }])}>Lưu khoản</Button>}>
      <Pad style={{ paddingTop: 16 }}>
        <div style={{ display: "flex", gap: 8 }}>{TYPES.map((x) => <Chip key={x.value} selected={f.type === x.value} onClick={() => setF({ ...f, type: x.value })}>{x.label}</Chip>)}</div>
        <TextField label="Tên khoản" placeholder="VD: Netflix, Tiền nhà" value={f.name} onChange={(v) => setF({ ...f, name: v })} />
        <TextField label="Số tiền mỗi kỳ" value={f.amount} onChange={(v) => setF({ ...f, amount: String(parseInt(v.replace(/\D/g, "")) || "").replace(/\B(?=(\d{3})+(?!\d))/g, ".") })} inputMode="numeric" trailing={<span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
        <span style={{ font: "var(--type-label)" }}>Chu kỳ</span>
        <div style={{ display: "flex", gap: 8 }}>{[["week", "Hằng tuần"], ["month", "Hằng tháng"], ["year", "Hằng năm"]].map(([v, l]) => <Chip key={v} selected={f.cycle === v} onClick={() => setF({ ...f, cycle: v })}>{l}</Chip>)}</div>
        <span style={{ font: "var(--type-label)" }}>Ngày trừ tiền</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{[1, 5, 10, 15, 20, 25].map((d) => <Chip key={d} selected={f.day === d} onClick={() => setF({ ...f, day: d })}>Ngày {d}</Chip>)}</div>
      </Pad>
    </Screen>
  );
  return (
    <Screen title="Thêm khoản cố định" nav={nav}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        {detected.length > 0 && <Section title={"AI phát hiện · " + detected.length}>
          {detected.map((r) => <RecurringRow key={r.id} {...r} cadence={cadenceText(r)} onConfirm={() => { app.up("recurring", (all) => all.map((x) => (x.id === r.id ? { ...x, detected: false, dueIn: 21 } : x))); app.toast("Đã thêm " + r.name); }} onDismiss={() => app.up("recurring", (all) => all.filter((x) => x.id !== r.id))} />)}
        </Section>}
        <Section title="Cách khác">
          <div style={{ margin: "0 -16px" }}>
            <ListRow icon="camera" label="Chụp màn hình danh sách đăng ký" description="App Store / Google Play · AI đọc tất cả gói" onClick={() => setMode("screenshot")} />
            <ListRow icon="edit" label="Nhập thủ công" description="Hoá đơn, tiền nhà, trả góp…" onClick={() => setMode("manual")} />
          </div>
        </Section>
      </Pad>
    </Screen>
  );
}
