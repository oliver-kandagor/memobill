import React, { useState } from "react";
import { Avatar } from "../../components/core/Avatar.jsx";
import { ListRow } from "../../components/core/ListRow.jsx";
import { Switch } from "../../components/core/Switch.jsx";
import { Chip } from "../../components/core/Chip.jsx";
import { Button } from "../../components/core/Button.jsx";
import { SegmentedControl } from "../../components/core/SegmentedControl.jsx";
import { CategoryIcon, CATEGORIES } from "../../components/core/CategoryIcon.jsx";
import { PaywallCard } from "../../components/premium/PaywallCard.jsx";
import { Dialog } from "../../components/overlays/Dialog.jsx";
import { formatMoney } from "../../components/money/Amount.jsx";
import { Screen, Pad, Section, Muted, Gap, Scroll } from "./ui.jsx";
import { TitleBar, Group, FloatSheet } from "./compact.jsx";
import { QuotaMeter, AdCard, ProChip, PixelLock } from "./pro.jsx";
import { Mon } from "../../components/ai/Mon.jsx";
import { Icon } from "../../components/core/Icon.jsx";

/* Cài đặt (compact) — inset grouped lists, monochrome icons, no descriptions. Pro is one highlighted row on top. Sign-out / delete use undo toasts, not dialogs. */
/* Settings → Appearance. Dark is free and follows the system. LED (dot-matrix glow, indicator lights) and alternate app icons are Pro. */
const ICONS_ALT = [["paper", "Paper", "assets/brand/icon-paper.png"], ["dark", "Dark", "assets/brand/icon-dark.png"], ["led", "LED", "assets/brand/icon-led.png"], ["receipt", "Receipt", "assets/brand/icon-receipt.png"]];
function Appearance({ app, nav }) {
  const pro = app.cfg.pro;
  const mode = app.cfg.theme || "system";
  const lockRow = (fn) => (pro ? fn() : app.pro("LED glow, indicator lights and app icons come with Pro. Dark mode stays free."));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, padding: "8px 16px 100px" }}>
      <Group value={mode} onPick={(v) => app.set("theme", v)} items={[{ value: "system", label: "Theo hệ thống", icon: "device-phone" }, { value: "light", label: "Sáng", icon: "sun" }, { value: "dark", label: "Tối", icon: "moon" }]} />
      <Group onPick={() => lockRow(() => app.set("led", !app.cfg.led))} items={[{ value: "led", label: "Hiệu ứng LED", icon: "sparkles", meta: pro ? undefined : "PRO", trailing: pro ? <span onClick={(e) => e.stopPropagation()} style={{ display: "inline-flex" }}><Switch checked={!!app.cfg.led} onChange={(x) => app.set("led", x)} label="LED" /></span> : <PixelLock px={2.4} /> }]} />
      <span style={{ marginTop: -14, padding: "0 4px", font: "400 13px/18px var(--font-sans)", color: "var(--text-tertiary)", textWrap: "pretty" }}>Chỉ hiện ở chế độ Tối: số phát sáng kiểu ma trận điểm, đèn báo trạng thái, tháp phát sáng.</span>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "14px 16px", borderRadius: 20, background: "var(--bg-group)" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, font: "500 15px/20px var(--font-sans)" }}>Biểu tượng app{!pro && <ProChip />}</span>
        <div style={{ display: "flex", gap: 14 }}>
          {ICONS_ALT.map(([id, l, src], i) => {
            const on = (app.cfg.icon || "paper") === id;
            return <button key={id} type="button" onClick={() => (i === 0 ? app.set("icon", id) : lockRow(() => app.set("icon", id)))} aria-pressed={on} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: 0, border: "none", background: "none", color: "var(--text-primary)", cursor: "pointer" }}>
              <span style={{ position: "relative", display: "inline-flex", borderRadius: 14, boxShadow: on ? "0 0 0 2px var(--bg-group), 0 0 0 4px var(--text-primary)" : "0 0 0 1px var(--border-default)" }}><img src={src} alt="" width="56" height="56" style={{ width: 56, height: 56, borderRadius: 14, display: "block", opacity: !pro && i ? 0.55 : 1 }} />{!pro && i > 0 && <span style={{ position: "absolute", right: -4, bottom: -4, color: "var(--text-primary)", background: "var(--bg-group)", borderRadius: 9999, padding: 3 }}><PixelLock px={2} /></span>}</span>
              <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-secondary)" }}>{l}</span>
            </button>;
          })}
        </div>
      </div>
    </div>
  );
}

const LANGS = [["system", "Theo hệ thống"], ["en", "English"], ["vi", "Tiếng Việt"]];
const NUMS = [["auto", "Theo ngôn ngữ", "35,000 ₫ · 1.2M"], ["en", "35,000 ₫", "1.2M · 3.5%"], ["vi", "35.000 ₫", "1,2tr · 3,5%"]];
export function Profile({ app, nav }) {
  const [sheet, setSheet] = useState(null);
  const go = (v) => {
    if (v === "lang" || v === "num") return setSheet(v);
    if (v === "invite") return nav.push("referral");
    if (v === "renew") return app.cfg.autoRenew === false ? (app.set("autoRenew", true), app.toast("Auto-renew is on")) : app.offer("retention");
    if (v === "pro") return nav.push("pro");
    if (v === "out") { nav.reset("login"); return app.toast("Đã đăng xuất", "Hoàn tác", () => nav.reset("home"), "warning"); }
    if (v === "del") return app.toast("Tài khoản sẽ bị xoá sau 30 ngày", "Hoàn tác", () => app.toast("Đã giữ lại tài khoản"), "warning");
    if (PAGES[v]) return nav.push("settingsPage", { page: v });
    nav.push(v);
  };
  const ini = app.cfg.name.split(" ").slice(-1)[0][0];
  return (
    <>
      <TitleBar title="Cài đặt" onBack={() => nav.pop()} />
      <Scroll>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, padding: "8px 16px 100px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 4px" }}>
            <span style={{ width: 56, height: 56, borderRadius: 9999, background: "var(--bg-tertiary)", display: "inline-flex", alignItems: "center", justifyContent: "center", font: "600 22px/1 var(--font-sans)", flex: "none" }}>{ini}</span>
            <span style={{ font: "600 20px/26px var(--font-sans)" }}>{app.cfg.name}</span>
          </div>
          <Group onPick={go} items={[{ value: "pro", label: app.cfg.pro ? "Monsey Pro · đang dùng" : "Nâng cấp Monsey Pro", icon: "trophy", highlight: true }]} />
          <Group onPick={go} items={[...(app.cfg.pro ? [{ value: "renew", label: "Auto-renew", icon: "repeat", meta: app.cfg.autoRenew === false ? "Off" : "On · 14 Nov", raw: true }] : []), { value: "invite", label: "Invite friends · give 1 month", icon: "users", raw: true }]} />
          {!app.cfg.pro && <div style={{ padding: "14px 16px", borderRadius: 20, background: "var(--bg-primary)" }}><QuotaMeter used={app.cfg.aiCount} limit={app.cfg.aiLimit + (app.cfg.aiBonus || 0)} /></div>}
          <Group onPick={go} items={[{ value: "categories", label: "Danh mục", icon: "label" }, { value: "autorecord", label: "Tự động ghi chép", icon: "zap" }, { value: "data", label: "Dữ liệu", icon: "archive" }]} />
          <Group onPick={go} items={Object.entries(PAGES).map(([k, l]) => ({ value: k, label: l, icon: { general: "sliders", appearance: "sun", notif: "notification", security: "lock", ai: "shield" }[k] }))} />
          <Group onPick={go} items={[{ value: "lang", label: "Ngôn ngữ", icon: "globe", meta: (LANGS.find((l) => l[0] === (app.cfg.lang || "en")) || LANGS[1])[1] }, { value: "num", label: "Định dạng số", icon: "hash", meta: (NUMS.find((n) => n[0] === (app.cfg.numfmt || "auto")) || NUMS[0])[1] }]} />
          <Group onPick={go} items={[{ value: "help", label: "Trợ giúp & góp ý", icon: "message" }, { value: "out", label: "Đăng xuất", icon: "logout" }, { value: "del", label: "Xoá tài khoản", icon: "trash", danger: true }]} />
          {!app.cfg.pro && <AdCard slot={1} style={{ margin: 0 }} />}
        </div>
      </Scroll>
      {sheet === "lang" && <FloatSheet title="Ngôn ngữ" onClose={() => setSheet(null)}>{(close) => <Group value={app.cfg.lang || "en"} items={LANGS.map(([v, l]) => ({ value: v, label: l, raw: v !== "system" }))} onPick={(v) => close(() => app.set("lang", v))} />}</FloatSheet>}
      {sheet === "num" && <FloatSheet title="Định dạng số" onClose={() => setSheet(null)}>{(close) => <Group value={app.cfg.numfmt || "auto"} items={NUMS.map(([v, l, m]) => ({ value: v, label: l, meta: m, raw: v !== "auto" }))} onPick={(v) => close(() => app.set("numfmt", v))} />}</FloatSheet>}
    </>
  );
}
export function Categories({ app, nav }) {
  return (
    <Screen title="Danh mục" nav={nav} footer={<><Button variant="secondary" icon="sort" style={{ flex: 1 }} onClick={() => app.toast("Kéo để sắp xếp")}>Sắp xếp</Button><Button icon="plus" style={{ flex: 1 }} onClick={() => app.toast("Đã thêm danh mục")}>Thêm</Button></>}>
      {Object.entries(CATEGORIES).map(([k, c]) => <ListRow key={k} label={c.label} value={k === "food" ? "Gộp…" : ""} trailing={<CategoryIcon category={k} size={32} />} onClick={() => app.toast("Sửa " + c.label)} />)}
    </Screen>
  );
}
export function AutoRecord({ app, nav }) {
  const [a, setA] = useState({ bank: true, share: true });
  return (
    <Screen title="Tự động ghi chép" nav={nav}>
      <ListRow icon="message" label="Đọc thông báo ngân hàng" description="Android · VCB, MB, Techcombank, MoMo" trailing={<Switch checked={a.bank} onChange={(x) => setA({ ...a, bank: x })} label="Đọc thông báo" />} />
      <ListRow icon="external-link" label="Shortcut / Share Sheet" description="iOS · chia sẻ ảnh bill vào Monsey" trailing={<Switch checked={a.share} onChange={(x) => setA({ ...a, share: x })} label="Share Sheet" />} />
      <Pad style={{ paddingTop: 16 }}><Section title="Quy tắc AI đã học">{[["“Grab” buổi sáng", "Di chuyển"], ["“Baemin”, “ShopeeFood”", "Ăn uống"], ["CK “Nguyen Van An”", "Giáo dục"]].map(([r, c]) => <div key={r} style={{ display: "flex", justifyContent: "space-between", minHeight: 44, alignItems: "center", borderTop: "var(--border-1) solid var(--border-default)", font: "var(--type-body-small)" }}><span>{r}</span><Chip onRemove={() => app.toast("Đã xoá quy tắc")}>{c}</Chip></div>)}</Section></Pad>
    </Screen>
  );
}
/* Paywall — Mon with glasses · three benefits · monthly 49k / yearly 199k (7-day trial) · Restore · Terms · Privacy. No ads here. */
export function Pro({ app, nav, params }) {
  const [plan, setPlan] = useState("year");
  const B = [["sparkles", "AI không giới hạn", "Ghi và hỏi Monsey bao nhiêu cũng được"], ["chart-bar", "Biết trước cuối tháng", "Dự báo số dư, toàn bộ lịch sử, khoảng tuỳ chọn"], ["close", "Không quảng cáo", "Và giao diện LED, icon app riêng"]];
  const card = (id, title, price, sub, badge) => {
    const on = plan === id;
    return (
      <button type="button" onClick={() => setPlan(id)} aria-pressed={on} style={{ position: "relative", flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4, padding: "16px 14px", borderRadius: 16, border: "none", background: "var(--bg-secondary)", boxShadow: on ? "inset 0 0 0 2px var(--text-primary)" : "none", color: "var(--text-primary)", cursor: "pointer", textAlign: "left" }}>
        {badge && <span style={{ position: "absolute", top: -9, right: 12, padding: "2px 8px", borderRadius: 9999, background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 11px/14px var(--font-sans)" }}>{badge}</span>}
        <span style={{ font: "500 14px/18px var(--font-sans)", color: "var(--text-secondary)" }}>{title}</span>
        <span style={{ font: "400 26px/1.1 var(--font-pixel)" }}>{price}</span>
        <span style={{ font: "400 13px/18px var(--font-sans)", color: "var(--text-secondary)", textWrap: "pretty" }}>{sub}</span>
      </button>
    );
  };
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)" }}>
      <TitleBar onClose={() => nav.pop()} />
      <Scroll>
        <div style={{ display: "flex", flexDirection: "column", gap: 28, padding: "0 20px 16px" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
            <Mon state="happy" glasses size={96} />
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, font: "400 32px/1.1 var(--font-pixel)" }}>Monsey <ProChip style={{ height: 22, font: "400 15px/1 var(--font-pixel)", padding: "0 6px" }} /></span>
            {params.reason && <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>{params.reason}</span>}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {B.map(([ic, t, d]) => <div key={t} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}><span style={{ display: "inline-flex", paddingTop: 1 }}><Icon name={ic} /></span><span style={{ display: "flex", flexDirection: "column", gap: 2 }}><span style={{ font: "600 16px/22px var(--font-sans)" }}>{t}</span><span style={{ font: "400 14px/19px var(--font-sans)", color: "var(--text-secondary)" }}>{d}</span></span></div>)}
          </div>
          <div style={{ display: "flex", gap: 10, paddingTop: 6 }}>
            {card("month", "Hằng tháng", "49k", "49.000 ₫ / tháng")}
            {card("year", "Hằng năm", "199k", "≈ 16.600 ₫ / tháng · dùng thử 7 ngày", "−66%")}
          </div>
        </div>
      </Scroll>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "8px 20px 10px", flex: "none" }}>
        <button type="button" onClick={() => { app.set("pro", true); nav.pop(); app.toast("Chào mừng đến Monsey Pro"); }} style={{ minHeight: 56, borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 17px/22px var(--font-sans)", cursor: "pointer" }}>{plan === "year" ? "Dùng thử 7 ngày miễn phí" : "Đăng ký 49.000 ₫ / tháng"}</button>
        <div style={{ display: "flex", justifyContent: "center", gap: 18, font: "400 13px/18px var(--font-sans)" }}>
          {[["Khôi phục giao dịch mua", () => app.toast("Không tìm thấy giao dịch mua trước đó")], ["Điều khoản", () => {}], ["Quyền riêng tư", () => {}]].map(([l, fn]) => <button key={l} type="button" onClick={fn} style={{ minHeight: 36, border: "none", background: "none", color: "var(--text-secondary)", font: "inherit", cursor: "pointer", padding: 0 }}>{l}</button>)}
        </div>
      </div>
    </div>
  );
}

const PAGES = { general: "Chung", appearance: "Giao diện", notif: "Thông báo", security: "Bảo mật", ai: "AI & quyền riêng tư" };
export function Settings({ app, nav }) { return <Profile app={app} nav={nav} />; }
export function SettingsPage({ app, nav, params }) {
  const p = params.page || "general";
  const [n, setN] = useState({ remind: true, budget: true, insight: true, worth: true, bill: true, maturity: true });
  const [v, setV] = useState(true);
  const sw = (k, l) => <ListRow key={k} label={l} trailing={<Switch checked={n[k]} onChange={(x) => setN({ ...n, [k]: x })} label={l} />} />;
  return (
    <Screen title={PAGES[p]} nav={nav}>
      {p === "general" && <><ListRow label="Ngôn ngữ" value="Tiếng Việt" onClick={() => {}} /><ListRow label="Tiền tệ mặc định" value="VND" onClick={() => {}} /><ListRow label="Định dạng số" value="12.864.000 ₫" onClick={() => {}} /><ListRow label="Ngày đầu kỳ" value="Ngày 1" onClick={() => {}} /></>}
      {p === "appearance" && <Appearance app={app} nav={nav} />}
      {p === "notif" && <>{sw("remind", "Nhắc ghi chép 21:00")}{sw("budget", "Ngân sách")}{sw("insight", "Insight AI")}{sw("worth", "Có đáng không?")}{sw("bill", "Hoá đơn đến hạn")}{sw("maturity", "Sổ tiết kiệm đáo hạn")}</>}
      {p === "security" && <><ListRow icon="lock" label="Khoá app" description="Face ID / PIN khi mở" trailing={<Switch checked={app.cfg.lock} onChange={(x) => app.set("lock", x)} label="Khoá app" />} /><ListRow icon="eye-closed" label="Ẩn số dư mặc định" trailing={<Switch checked={app.cfg.hide} onChange={(x) => app.set("hide", x)} label="Ẩn số dư" />} /></>}
      {p === "ai" && <><ListRow label="Đồng ý xử lý dữ liệu bằng AI" description="Bắt buộc để dùng tính năng ghi bằng lời" trailing={<Switch checked label="Đồng ý AI" />} /><ListRow label="Lưu bản ghi giọng nói" description="Tắt: âm thanh bị xoá ngay sau khi xử lý" trailing={<Switch checked={v} onChange={setV} label="Lưu giọng nói" />} /><ListRow icon="trash" label="Xoá lịch sử chat" onClick={() => app.toast("Đã xoá lịch sử chat")} /></>}
    </Screen>
  );
}
export function DataPage({ app, nav }) {
  return (
    <Screen title="Dữ liệu" nav={nav}>
      <ListRow icon="cloud-upload" label="Sao lưu & đồng bộ" pro description="Lần cuối: chưa bật" onClick={() => app.needPro(() => { app.set("syncing", true); setTimeout(() => app.set("syncing", false), 2500); })} />
      <ListRow icon="download" label="Xuất dữ liệu (CSV)" onClick={() => app.toast("Đã xuất monsey-2026.csv")} />
      <ListRow icon="upload" label="Nhập từ app khác" description="Money Lover, Misa, Excel" onClick={() => app.toast("Chọn tệp để nhập")} />
    </Screen>
  );
}
export function Help({ app, nav }) {
  return (
    <Screen title="Trợ giúp & góp ý" nav={nav}>
      <ListRow icon="book-open" label="Hướng dẫn sử dụng" onClick={() => {}} />
      <ListRow icon="message" label="Chat với đội Monsey" onClick={() => {}} />
      <ListRow icon="mail" label="Gửi góp ý" onClick={() => app.toast("Cảm ơn góp ý của bạn")} />
      <Pad style={{ paddingTop: 24 }}><span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}>Monsey 1.0.0 (prototype)</span></Pad>
    </Screen>
  );
}
