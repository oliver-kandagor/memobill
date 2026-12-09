import React, { useEffect, useState } from "react";
import { haptic } from "../../components/core/motion.js";
import { AppHeader } from "../../components/navigation/AppHeader.jsx";
import { Button } from "../../components/core/Button.jsx";
import { Chip } from "../../components/core/Chip.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { ListRow } from "../../components/core/ListRow.jsx";
import { Avatar } from "../../components/core/Avatar.jsx";
import { Amount, formatMoney, formatCompact , compactParts } from "../../components/money/Amount.jsx";
import { WealthPyramid } from "../../components/wealth/WealthPyramid.jsx";
import { AssetRow } from "../../components/wealth/AssetRow.jsx";
import { BarChart } from "../../components/dataviz/BarChart.jsx";
import { LineChart } from "../../components/dataviz/LineChart.jsx";
import { TextField } from "../../components/forms/TextField.jsx";
import { Dialog } from "../../components/overlays/Dialog.jsx";
import { Screen, Scroll, Pad, Section, Gap, KV, Muted, useCollapse } from "./ui.jsx";
import { LargeTitle } from "../../components/navigation/LargeTitle.jsx";
import { Pill, PillRow, AvatarPill, Hero, Unit, Row, Bar, GroupHead, FloatSheet, Group } from "./compact.jsx";
import { TIER_META, FX, NETWORTH } from "./data.js";
import { cashflow, signed, netTone, addWallet } from "./cashflow.jsx";

const num = (s) => parseInt(String(s).replace(/\D/g, "")) || 0;
const dots = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const wv = (w) => (w.currency ? Math.round(w.balance * FX[w.currency]) : w.balance);
export function tiersOf(db) {
  return TIER_META.map((m, i) => {
    const holdings = db.assets.filter((a) => a.tier === i).reduce((s, a) => s + a.value, 0);
    const wal = i === 0 ? db.wallets.filter((w) => w.balance > 0).reduce((s, w) => s + wv(w), 0) : 0;
    return { label: m.label, value: holdings + wal, target: m.target };
  });
}
const debtOf = (db) => db.debts.filter((d) => d.direction === "borrow").reduce((s, d) => s + d.total - d.paid, 0) + db.wallets.filter((w) => w.balance < 0).reduce((s, w) => s - w.balance, 0);

/* Tài sản (compact) — hero net worth · the pixel tower is the centerpiece · tier tap → sheet · wallets/assets as plain rows · "Thêm tài sản" in ⋯. */
export function Assets({ app, nav }) {
  const { db } = app;
  const tiers = tiersOf(db);
  const gross = tiers.reduce((s, t) => s + t.value, 0);
  const debt = debtOf(db);
  const net = gross - debt;
  const [sel, setSel] = useState(null);
  const [more, setMore] = useState(false);
  const T = sel != null ? tiers[sel] : null;
  const cf = cashflow(app.cfg);
  return (
    <>
      <PillRow left={<Pill caret onClick={() => nav.push("networth")}>Hôm nay</Pill>} right={<><Pill icon="more-horizontal" label="Thêm" onClick={() => setMore(true)} /><AvatarPill name={app.cfg.name} onClick={() => nav.push("profile")} /></>} />
      <Scroll>
        <div style={{ display: "flex", flexDirection: "column", gap: 32, paddingBottom: 100 }}>
          <Hero caption="Tài sản ròng" sub={<span><span style={{ color: netTone(cf.netWorthDelta), fontWeight: 600 }}>{signed(cf.netWorthDelta, true)}</span> tháng này · đã trừ nợ {formatCompact(debt)}</span>} style={{ paddingTop: 20 }}>
            {app.cfg.hide ? "•••••" : <><span>{compactParts(net)[0]}</span><Unit>{compactParts(net)[1]}</Unit></>}
          </Hero>
          <div style={{ padding: "0 20px", display: "flex", justifyContent: "center" }}>
            <WealthPyramid tiers={tiers} block={10} selected={sel} onSelect={(i) => setSel(i)} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <GroupHead title="Tài khoản" value={formatCompact(db.wallets.reduce((s, w) => s + wv(w), 0))} onClick={() => nav.push("wallets")} />
            {db.wallets.map((w) => <Row key={w.id} icon={w.icon || "wallet"} title={w.name} sub={w.type === "credit" ? "Dư nợ thẻ" : undefined} value={w.currency ? "$" + w.balance.toLocaleString("en-US", { minimumFractionDigits: 2 }) : (w.balance < 0 ? "\u2212" : "") + formatMoney(Math.abs(w.balance))} valueTone={w.balance < 0 ? "var(--negative-text)" : undefined} onClick={() => nav.push("wallet", { id: w.id })} />)}
            <Row icon="plus" title="Thêm tài khoản" onClick={() => addWallet(app, nav)} style={{ color: "var(--text-secondary)" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <GroupHead title="Tài sản khác" value={formatCompact(db.assets.reduce((s, a) => s + a.value, 0))} />
            {db.assets.map((a) => <Row key={a.id} icon={a.icon || "buildings"} title={a.name} sub={TIER_META[a.tier].label} value={formatCompact(a.value)} onClick={() => nav.push("asset", { id: a.id })} />)}
          </div>
        </div>
      </Scroll>
      {T && <FloatSheet title={"Tầng " + T.label} onClose={() => setSel(null)}>{(close) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "0 4px 4px" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 6, font: "400 44px/1 var(--font-pixel)" }}>{compactParts(T.value)[0]}<Unit size={44}>{compactParts(T.value)[1]}</Unit></div>
          <Bar value={T.value / T.target} />
          <span style={{ textAlign: "center", font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)" }}>{T.value >= T.target ? "Đã đầy · mục tiêu " + formatCompact(T.target) : "Còn " + formatCompact(T.target - T.value) + " để đầy tầng"}</span>
          <Group items={[{ value: "open", label: "Xem chi tiết tầng", icon: "buildings" }, ...(T.value >= T.target ? [{ value: "share", label: "Chia sẻ cột mốc", icon: "trophy" }] : [])]} onPick={(v) => { const i = sel; close(() => nav.push(v === "share" ? "fullTier" : "tier", { i })); }} />
        </div>)}</FloatSheet>}
      {more && <FloatSheet title="Tài sản" onClose={() => setMore(false)}>{(close) => <Group items={[{ value: "assetNew", label: "Thêm tài sản", icon: "plus" }, { value: "networth", label: "Lịch sử tài sản ròng", icon: "chart-bar" }, { value: "debts", label: "Sổ nợ", icon: "users" }]} onPick={(v) => close(() => nav.push(v))} />}</FloatSheet>}
    </>
  );
}


export function TierDetail({ app, nav, params }) {
  const i = params.i || 0;
  const m = TIER_META[i];
  const t = tiersOf(app.db)[i];
  const tiers = tiersOf(app.db);
  return (
    <Screen title={"Tầng " + m.label} nav={nav}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <WealthPyramid tiers={tiers} selected={i} showLabels={false} block={8} style={{ alignSelf: "center" }} />
        <Amount value={t.value} size="m" />
        <span style={{ font: "var(--type-mono-small)" }}>{Math.round((t.value / t.target) * 100)}% · mục tiêu {formatMoney(t.target)}</span>
        <Muted>{m.desc}</Muted>
        <KV k="Mục tiêu tầng" v={m.targetText} mono={false} />
        {i === 2 && <div style={{ border: "var(--border-1) dashed var(--border-strong)", padding: 12, display: "flex", gap: 8, alignItems: "center" }}><Icon name="link" /><span style={{ flex: 1, font: "var(--type-body-small)" }}>Liên kết tài khoản chứng khoán / sàn crypto để tự cập nhật.</span><Chip variant="code">SẮP CÓ</Chip></div>}
      </Pad>
      <div>
        {i === 0 && app.db.wallets.map((w) => <AssetRow key={w.id} kind={w.type} name={w.name} sub="Tự động từ ví" value={w.balance} currency={w.currency || "VND"} onClick={() => nav.push("wallet", { id: w.id })} />)}
        {app.db.assets.filter((a) => a.tier === i).map((a) => <AssetRow key={a.id} {...a} onClick={() => nav.push("asset", { id: a.id })} />)}
      </div>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}><Button variant="secondary" icon="plus" onClick={() => nav.push("assetNew", { tier: i })}>Thêm vào tầng này</Button></Pad>
    </Screen>
  );
}

export function Wallets({ app, nav }) {
  const total = app.db.wallets.reduce((s, w) => s + wv(w), 0);
  return (
    <Screen title="Ví & tài khoản" nav={nav} footer={<Button fullWidth icon="plus" variant="secondary" onClick={() => nav.push("wallet", { id: "new" })}>Thêm ví</Button>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 8 }}><span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>Tổng (quy đổi VND · 1 USD = 25.400 ₫)</span><Amount value={total} size="m" /></Pad>
      {app.db.wallets.map((w) => <AssetRow key={w.id} kind={w.type} name={w.name} sub={w.currency ? "≈ " + formatMoney(wv(w)) : w.type === "bank" ? "Tài khoản thanh toán" : w.type === "ewallet" ? "Ví điện tử" : "Tiền mặt"} value={w.balance} currency={w.currency || "VND"} onClick={() => nav.push("wallet", { id: w.id })} />)}
      <Gap />
      <ListRow icon="users" label="Ví chung" description="Mời người thân cùng ghi, phân quyền xem / sửa" pro onClick={() => app.needPro(() => app.toast("Đã gửi lời mời qua Zalo"))} />
      <ListRow icon="link" label="Liên kết ngân hàng" description="Open API · tự đồng bộ giao dịch" value="Sắp có" onClick={() => app.toast("Bạn sẽ được báo khi có")} />
    </Screen>
  );
}
export function WalletEdit({ app, nav, params }) {
  const isNew = params.id === "new";
  const w = isNew ? { name: "", type: "bank", balance: 0 } : app.db.wallets.find((x) => x.id === params.id) || app.db.wallets[0];
  const [name, setName] = useState(w.name);
  const [type, setType] = useState(w.type);
  const [bal, setBal] = useState(w.balance);
  const [del, setDel] = useState(false);
  const [move, setMove] = useState("move");
  const save = () => { if (isNew) app.up("wallets", (all) => [...all, { id: "w" + Date.now(), name, type, balance: bal }]); else app.up("wallets", (all) => all.map((x) => (x.id === w.id ? { ...x, name, type, balance: bal } : x))); nav.pop(); app.toast(isNew ? "Đã thêm ví " + name : "Đã lưu"); };
  return (
    <Screen title={isNew ? "Thêm ví" : "Sửa ví"} nav={nav} footer={<Button fullWidth disabled={!name} onClick={save}>Lưu</Button>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <span style={{ font: "var(--type-label)" }}>Loại</span>
        <div style={{ display: "flex", gap: 8 }}>{[["cash", "Tiền mặt", "wallet"], ["bank", "Ngân hàng", "credit-card"], ["ewallet", "Ví điện tử", "device-phone"]].map(([k, l, ic]) => <Chip key={k} icon={ic} selected={type === k} onClick={() => setType(k)}>{l}</Chip>)}</div>
        <TextField label="Tên ví" value={name} onChange={setName} error={name && name !== w.name && app.db.wallets.some((x) => x.name === name) ? "Tên ví đã tồn tại" : undefined} />
        <TextField label="Số dư" value={w.currency ? String(bal) : dots(bal)} onChange={(v) => setBal(num(v))} inputMode="numeric" trailing={w.currency ? <Chip variant="code">{w.currency}</Chip> : <span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
        {!isNew && <Button variant="destructive" onClick={() => setDel(true)} style={{ marginTop: 24 }}>Xoá ví</Button>}
      </Pad>
      <Dialog open={del} destructive title={"Xoá ví “" + w.name + "”?"} confirmLabel="Xoá ví" onCancel={() => setDel(false)} onConfirm={() => { app.up("wallets", (all) => all.filter((x) => x.id !== w.id)); if (move === "delete") app.up("txs", (t) => t.filter((x) => x.wallet !== w.name)); else app.up("txs", (t) => t.map((x) => (x.wallet === w.name ? { ...x, wallet: "Tiền mặt" } : x))); nav.pop(); app.toast("Đã xoá ví " + w.name); }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span>{app.db.txs.filter((x) => x.wallet === w.name).length} giao dịch cũ trong ví này sẽ:</span>
          <Chip selected={move === "move"} onClick={() => setMove("move")}>Chuyển sang “Tiền mặt”</Chip>
          <Chip selected={move === "delete"} onClick={() => setMove("delete")}>Xoá vĩnh viễn</Chip>
        </div>
      </Dialog>
    </Screen>
  );
}

const TYPES = [["savings", "Sổ tiết kiệm", "archive", 1], ["gold", "Vàng", "coin", 1], ["stock", "Cổ phiếu", "chart", 2], ["fund", "Chứng chỉ quỹ", "analytics", 2], ["crypto", "Crypto", "bitcoin", 2], ["other", "Khác", "card-stack", 1]];
export function AssetNew({ app, nav }) {
  const [k, setK] = useState("savings");
  const [scan, setScan] = useState(false);
  const [f, setF] = useState({ bank: "Techcombank", principal: 30000000, rate: "5,5", term: 6, gold: "SJC", qty: 1 });
  const set = (x) => setF({ ...f, ...x });
  const interest = Math.round((f.principal * parseFloat(String(f.rate).replace(",", ".")) / 100) * (f.term / 12));
  const goldPrice = f.gold === "SJC" ? 8420000 : 8180000;
  const save = () => {
    const tier = TYPES.find((t) => t[0] === k)[3];
    const a = k === "savings" ? { name: "Sổ tiết kiệm " + f.bank, sub: f.rate + "%/năm · " + f.term + " tháng", value: f.principal, change: 0 } : k === "gold" ? { name: f.gold === "SJC" ? "Vàng SJC" : "Nhẫn 9999", sub: f.qty + " chỉ", value: f.qty * goldPrice, live: true, change: 0 } : { name: TYPES.find((t) => t[0] === k)[1], value: 5000000 };
    app.up("assets", (all) => [...all, { id: "a" + Date.now(), tier, kind: k, ...a }]); nav.pop(); app.toast("Đã thêm " + a.name);
  };
  return (
    <Screen title="Thêm tài sản" nav={nav} footer={<Button fullWidth onClick={save}>Thêm tài sản</Button>}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>{TYPES.map(([key, l, ic]) => <button key={key} type="button" onClick={() => setK(key)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: 12, background: k === key ? "var(--bg-inverse)" : "var(--bg-primary)", color: k === key ? "var(--text-inverse)" : "var(--text-primary)", border: "var(--border-1) solid " + (k === key ? "var(--bg-inverse)" : "var(--border-control)"), cursor: "pointer", font: "var(--type-caption)" }}><Icon name={ic} />{l}</button>)}</div>
        {(k === "savings" || k === "gold") && <Button variant="secondary" icon="camera" loading={scan} onClick={() => { setScan(true); setTimeout(() => { setScan(false); set(k === "savings" ? { bank: "BIDV", principal: 100000000, rate: "6,1", term: 12 } : { gold: "Nhẫn 9999", qty: 3 }); app.toast("AI đã đọc " + (k === "savings" ? "sổ tiết kiệm" : "hoá đơn vàng")); }, 1000); }}>{k === "savings" ? "Chụp sổ tiết kiệm" : "Chụp hoá đơn vàng"}</Button>}
        {k === "savings" && <>
          <TextField label="Ngân hàng" value={f.bank} onChange={(v) => set({ bank: v })} />
          <TextField label="Tiền gốc" value={dots(f.principal)} onChange={(v) => set({ principal: num(v) })} inputMode="numeric" trailing={<span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
          <TextField label="Lãi suất %/năm" value={f.rate} onChange={(v) => set({ rate: v })} inputMode="decimal" />
          <span style={{ font: "var(--type-label)" }}>Kỳ hạn</span>
          <div style={{ display: "flex", gap: 8 }}>{[1, 3, 6, 12, 24].map((m) => <Chip key={m} selected={f.term === m} onClick={() => set({ term: m })}>{m} th</Chip>)}</div>
          <div style={{ border: "var(--border-1) solid var(--border-strong)", padding: 12 }}><KV k="Lãi khi đáo hạn" v={"+" + formatMoney(interest)} /><KV k="Nhận về" v={formatMoney(f.principal + interest)} /></div>
        </>}
        {k === "gold" && <>
          <div style={{ display: "flex", gap: 8 }}>{["SJC", "Nhẫn 9999"].map((g) => <Chip key={g} selected={f.gold === g} onClick={() => set({ gold: g })}>{g}</Chip>)}</div>
          <TextField label="Số lượng (chỉ)" value={String(f.qty)} onChange={(v) => set({ qty: num(v) })} inputMode="numeric" helper="1 lượng = 10 chỉ" />
          <div style={{ border: "var(--border-1) solid var(--border-strong)", padding: 12 }}><KV k="Giá mua vào hôm nay" v={formatMoney(goldPrice) + "/chỉ"} /><KV k="Giá trị" v={formatMoney(f.qty * goldPrice)} /></div>
        </>}
        {!["savings", "gold"].includes(k) && <Muted>Nhập tay giá trị hiện tại. Liên kết tự động cho tầng Tăng trưởng đang được phát triển.</Muted>}
      </Pad>
    </Screen>
  );
}

export function AssetDetail({ app, nav, params }) {
  const a = app.db.assets.find((x) => x.id === params.id) || app.db.assets[1];
  const [p, setP] = useState(8420000);
  useEffect(() => { if (a.kind !== "gold") return; const id = setInterval(() => setP((x) => x + (Math.random() > 0.5 ? 10000 : -10000)), 3000); return () => clearInterval(id); }, []);
  const [del, setDel] = useState(false);
  return (
    <Screen title={a.name} nav={nav} footer={<><Button variant="secondary" icon="edit" style={{ flex: 1 }} onClick={() => app.toast("Chế độ sửa")}>Sửa</Button><Button variant="destructive" style={{ flex: 1 }} onClick={() => setDel(true)}>Xoá tài sản</Button></>}>
      <div style={{ margin: "0" }}><AssetRow {...a} style={{ borderTop: "none" }} /></div>
      <Pad style={{ paddingTop: 8, paddingBottom: 16 }}>
        {a.kind === "savings" && <>
          <div><KV k="Tiền gốc" v={formatMoney(a.value)} /><KV k="Lãi suất" v="5,8%/năm" /><KV k="Kỳ hạn" v="12 tháng · 12/03/2026 → 12/03/2027" /><KV k="Lãi tích luỹ đến nay" v={"+" + formatMoney(a.change)} /><KV k="Lãi khi đáo hạn" v="+2.900.000 ₫" /></div>
          <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Đã qua 216/365 ngày</span>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(24,1fr)", gap: 2 }}>{Array.from({ length: 24 }).map((_, i) => <span key={i} style={{ height: 8, background: i < 14 ? "var(--chart-ink)" : "var(--chart-track)" }} />)}</div>
          <Button variant="tertiary" icon="notification" onClick={() => app.toast("Sẽ nhắc 7 ngày trước đáo hạn")}>Nhắc trước ngày đáo hạn</Button>
        </>}
        {a.kind === "gold" && <>
          <Section title="Giá trực tiếp">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", font: "var(--type-mono-small)" }}>
              {[["Loại", "Mua vào", "Bán ra"], ["SJC", formatCompact(p * 10), formatCompact(p * 10 + 2e6)], ["Nhẫn 9999", formatCompact((p - 240000) * 10), formatCompact((p - 240000) * 10 + 1.5e6)]].map((r, i) => r.map((c, j) => <span key={i + "" + j} style={{ padding: "8px 0", borderTop: i ? "var(--border-1) solid var(--border-default)" : "none", fontWeight: i === 0 ? 600 : 400, textAlign: j ? "right" : "left" }}>{c}</span>))}
            </div>
            <span style={{ font: "var(--type-caption)", color: "var(--text-tertiary)" }}>Đơn vị: lượng · cập nhật mỗi 3 giây (mô phỏng)</span>
            <LineChart series={[[7.6, 7.7, 7.75, 7.9, 8.0, 8.05, 8.2, 8.3, p / 1e6].map((x) => x * 1e6)]} labels={["T3", "T5", "T7", "T9", "Nay"]} height={100} width={358} />
          </Section>
          <div><KV k="Số lượng" v="5 chỉ" /><KV k="Giá vốn" v="38.000.000 ₫" /><KV k="Lãi / lỗ" v={"+" + formatMoney(a.change)} /></div>
        </>}
        {!["savings", "gold"].includes(a.kind) && <div><KV k="Giá trị" v={formatMoney(a.value)} /><KV k="Lãi / lỗ" v={(a.change >= 0 ? "+" : "−") + formatMoney(Math.abs(a.change || 0))} /><KV k="Tầng" v={TIER_META[a.tier].label} mono={false} /></div>}
      </Pad>
      <Dialog open={del} destructive title={"Xoá “" + a.name + "”?"} confirmLabel="Xoá tài sản" onCancel={() => setDel(false)} onConfirm={() => { app.up("assets", (all) => all.filter((x) => x.id !== a.id)); nav.pop(); app.toast("Đã xoá tài sản"); }}>Tài sản ròng sẽ giảm {formatMoney(a.value)}.</Dialog>
    </Screen>
  );
}

export function NetWorth({ app, nav }) {
  const [hi, setHi] = useState(5);
  const debt = debtOf(app.db);
  return (
    <Screen title="Tài sản ròng" nav={nav}>
      <Pad style={{ paddingTop: 16, paddingBottom: 16 }}>
        <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{NETWORTH[hi].label}/2026</span>
        <Amount value={NETWORTH[hi].value} size="l" animate />
        <BarChart data={NETWORTH} highlight={hi} onSelect={setHi} height={140} />
        <div>{NETWORTH.slice().reverse().map((m, i, arr) => { const prev = arr[i + 1]; const d = prev ? m.value - prev.value : 0; return <KV key={m.label} k={m.label} v={<span>{formatMoney(m.value)} <span style={{ fontWeight: d >= 0 ? 600 : 400, color: "var(--text-secondary)" }}>{prev ? (d >= 0 ? "+" : "−") + formatCompact(Math.abs(d)) : ""}</span></span>} />; })}</div>
        <Muted>Tài sản ròng = tổng 3 tầng − khoản đi vay ({formatMoney(debt)}).</Muted>
      </Pad>
    </Screen>
  );
}

export function FullTier({ app, nav, params }) {
  const t = TIER_META[params.i || 0];
  useEffect(() => { if (!window.__MONSEY_STILL) haptic("heavy", "Tier filled"); }, []);
  return (
    <div data-theme="dark" style={{ flex: 1, display: "flex", flexDirection: "column", background: "var(--bg-primary)", color: "var(--text-primary)", padding: 16, gap: 16 }}>
      <div style={{ display: "flex", justifyContent: "flex-end", margin: "0 -12px" }}><Button variant="tertiary" size="sm" onClick={() => nav.pop()}>Đóng</Button></div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, textAlign: "center" }}>
        <div style={{ border: "var(--border-2) solid var(--border-strong)", padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 16, animation: "mn-pop var(--spring-bouncy-dur) var(--spring-bouncy) 150ms both" }}>
          <WealthPyramid tiers={[{ label: "", value: 1, target: 1 }, { label: "", value: 0, target: 1 }, { label: "", value: 0, target: 1 }]} showLabels={false} block={14} />
          <span style={{ font: "var(--type-mono-small)" }}>MONSEY · 14/10/2026</span>
        </div>
        <span style={{ font: "var(--type-display-l)" }}>Đầy tầng {t.label}</span>
        <span style={{ font: "var(--type-body)", color: "var(--text-secondary)", maxWidth: 300, textWrap: "pretty" }}>Bạn đã có 3 tháng chi tiêu dự phòng. Tầng tiếp theo: Tích luỹ.</span>
      </div>
      <Button fullWidth size="lg" icon="external-link" onClick={() => app.toast("Đã mở chia sẻ thẻ pixel")} style={{ background: "var(--bg-inverse)", color: "var(--text-inverse)" }}>Chia sẻ thẻ pixel</Button>
    </div>
  );
}
