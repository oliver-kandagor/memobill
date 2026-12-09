import React, { useRef, useState } from "react";
import { Icon } from "../../components/core/Icon.jsx";
import { Switch } from "../../components/core/Switch.jsx";
import { SegmentedControl } from "../../components/core/SegmentedControl.jsx";
import { Mon } from "../../components/ai/Mon.jsx";
import { haptic } from "../../components/core/motion.js";
import { TitleBar, FloatSheet, Group } from "./compact.jsx";
import { Scroll } from "./ui.jsx";
import { L } from "./i18n/i18n.js";

/* Notification system — one catalog drives push copy, the in-app center and the overview annotations.
   cat → Settings category toggle · state → signal colour (warn 80% · neg over/insufficient) · actions → inline buttons. */
export const NOTIF_CATS = [
  ["log", L("Nhắc ghi chép", "Logging reminders"), true], ["money", L("Cảnh báo tiền", "Money alerts"), true], ["bills", L("Hoá đơn & gói thuê bao", "Bills & subscriptions"), true],
  ["goals", L("Mục tiêu & tháp", "Goals & tower"), true], ["worth", L("Hỏi “Có đáng không?”", "Worth it? check-ins"), true], ["recap", L("Tổng kết tuần & tháng", "Weekly & monthly recaps"), true], ["offers", L("Ưu đãi & mẹo", "Offers & tips"), false],
];
export const seedNotifs = () => [
  { id: "n1", cat: "money", icon: "credit-card", title: L("Đã ghi −120.000 ₫", "Logged −120,000 ₫"), body: L("Grab · Di chuyển · từ thông báo Vietcombank", "Grab · Transport · from your Vietcombank alert"), time: "08:41", day: "today", unread: true, actions: [L("Đúng", "Correct"), L("Sửa", "Change")], to: ["tx", { id: "t2" }] },
  { id: "n2", cat: "money", icon: "warning", state: "neg", title: L("Vietcombank thiếu 150k", "Vietcombank is 150k short"), body: L("cho Tiền nhà ngày 1/11.", "for Rent on Nov 1."), time: "08:00", day: "today", unread: true, actions: [L("Chuyển tiền", "Move money")], to: ["fixed", { id: "r1" }] },
  { id: "n3", cat: "money", icon: "chart-bar", state: "warn", title: L("Ăn uống đã dùng 80%", "Food budget at 80%"), body: L("Còn 9 ngày. Khoảng 85k/ngày là vừa.", "9 days left. About 85k/day keeps you on track."), time: "07:30", day: "today", unread: true, actions: [L("Xem ngân sách", "See budget")], to: ["budget", { category: "food" }] },
  { id: "n4", cat: "worth", icon: "mood-neutral", title: L("Đôi giày (1,2tr) thế nào?", "How do you feel about the sneakers (1.2M)?"), body: L("Chấm một chạm để Mon hiểu bạn hơn.", "One tap helps Mon learn what matters to you."), time: L("Hôm qua", "Yesterday"), day: "earlier", unread: true, actions: [L("Đáng", "Worth it"), L("Ổn", "Okay"), L("Phí", "Regret")] },
  { id: "n5", cat: "goals", icon: "hourglass", title: L("Đã qua 48 giờ", "48h passed"), body: L("Vẫn muốn đôi giày? Bằng 8 giờ làm việc.", "Still want the sneakers? That's 8 hours of work."), time: L("Hôm qua", "Yesterday"), day: "earlier", actions: [L("Mua", "Buy"), L("Bỏ qua & để dành", "Skip & save")], to: ["wait", { id: "w2" }] },
  { id: "n6", cat: "goals", icon: "briefcase", title: L("Lương về! 20tr", "Payday! 20M landed"), body: L("Để riêng 2tr cho tầng Dự phòng?", "Set aside 2M for Safety tier?"), time: "13/10", day: "earlier", actions: [L("Để riêng", "Set aside"), L("Để sau", "Later")] },
  { id: "n7", cat: "recap", icon: "reciept", title: L("Tuần của bạn", "Your week"), body: L("Thu 5tr · Chi 3,4tr · +1,6tr. Hoá đơn pixel đã sẵn sàng.", "In 5M · Out 3.4M · +1.6M. Your pixel receipt is ready."), time: "12/10", day: "earlier", to: ["receipt", { period: "Tuần" }] },
];
const TONES = {
  friendly: [L("Thân thiện", "Friendly"), L("Trưa nay ăn gì? Kể Mon nghe nhé.", "Lunch today? Just tell Mon.")],
  straight: [L("Thẳng", "Straight"), L("Ghi bữa trưa: chạm để ghi.", "Log lunch: tap to record.")],
  roast: [L("Cà khịa", "Roast"), L("Lại cà phê “nhanh” à? Kể Mon trước khi quên.", "Another “quick” coffee? Tell Mon before you forget.")],
};
const dot = (st) => (st === "neg" ? "var(--negative-signal)" : st === "warn" ? "var(--warning-signal)" : null);

/** One row: 24px icon · title + body · time + unread dot · inline actions. Swipe left to dismiss; long-press → "Fewer like this". */
function NotifRow({ n, onOpen, onAction, onDismiss, onMenu }) {
  const [dx, setDx] = useState(0);
  const [done, setDone] = useState(null);
  const s = useRef(null), lp = useRef(null), moved = useRef(false);
  const down = (e) => { s.current = e.clientX; moved.current = false; lp.current = setTimeout(() => { haptic("medium", "Long press"); onMenu(n); s.current = null; }, 500); };
  const move = (e) => { if (s.current == null) return; const d = e.clientX - s.current; if (Math.abs(d) > 6) { moved.current = true; clearTimeout(lp.current); } if (moved.current) setDx(Math.min(0, d)); };
  const up = () => { clearTimeout(lp.current); if (s.current == null) return; s.current = null; if (dx < -120) { haptic("light", "Dismiss"); setDx(-420); setTimeout(() => onDismiss(n), 180); } else setDx(0); };
  return (
    <div style={{ position: "relative", overflow: "hidden" }}>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "0 24px", background: "var(--bg-secondary)", color: "var(--text-secondary)", font: "500 14px/18px var(--font-sans)" }}>{L("Xoá", "Dismiss")}</div>
      <div role="button" tabIndex={0} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onContextMenu={(e) => { e.preventDefault(); onMenu(n); }}
        onClick={() => { if (!moved.current && n.to) onOpen(n); }}
        style={{ position: "relative", display: "flex", gap: 14, padding: "14px 20px", background: "var(--bg-primary)", transform: "translateX(" + dx + "px)", transition: s.current == null ? "transform var(--spring-smooth-dur) var(--spring-smooth)" : "none", touchAction: "pan-y", cursor: n.to ? "pointer" : "default" }}>
        <span style={{ position: "relative", display: "inline-flex", flex: "none", paddingTop: 1 }}><Icon name={n.icon} />{dot(n.state) && <span style={{ position: "absolute", right: -3, top: -2, width: 8, height: 8, background: dot(n.state), boxShadow: "0 0 0 2px var(--bg-primary)" }} />}</span>
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span style={{ flex: 1, font: (n.unread ? "600" : "500") + " 16px/22px var(--font-sans)", textWrap: "pretty" }}>{n.title}</span>
            <span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)", whiteSpace: "nowrap" }}>{n.time}</span>
            {n.unread && <span aria-label={L("Chưa đọc", "Unread")} style={{ width: 8, height: 8, borderRadius: 4, background: "var(--text-primary)", flex: "none", alignSelf: "center" }} />}
          </span>
          <span style={{ font: "400 14px/19px var(--font-sans)", color: "var(--text-secondary)", textWrap: "pretty" }}>{n.body}</span>
          {n.actions && (done
            ? <span style={{ font: "500 14px/18px var(--font-sans)", color: "var(--text-secondary)", paddingTop: 6 }}>✓ {done}</span>
            : <span style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingTop: 8 }}>{n.actions.map((a) => <button key={a} type="button" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); haptic("selection", "Notif action"); setDone(a); onAction(n, a); }} style={{ minHeight: 36, padding: "0 14px", borderRadius: 9999, border: "none", background: "var(--bg-secondary)", color: "var(--text-primary)", font: "500 14px/18px var(--font-sans)", cursor: "pointer" }}>{a}</button>)}</span>)}
        </span>
      </div>
    </div>
  );
}

/** In-app Notification Center — grouped Today / Earlier, unread dots, inline actions, swipe to dismiss, long-press menu. */
export function NotificationCenter({ app, nav, params = {} }) {
  const [list, setList] = useState(() => (app.db.notifs2 || seedNotifs()).filter((n) => !(app.cfg.mutedCats || []).includes(n.cat)));
  const [menu, setMenu] = useState(params.menu ? list[3] : null);
  const save = (l) => { setList(l); app.up("notifs2", l); };
  const read = (n) => save(list.map((x) => (x.id === n.id ? { ...x, unread: false } : x)));
  const groups = [["today", L("Hôm nay", "Today")], ["earlier", L("Trước đó", "Earlier")]].map(([k, t]) => [t, list.filter((n) => n.day === k)]).filter((g) => g[1].length);
  const cat = menu && NOTIF_CATS.find((c) => c[0] === menu.cat);
  return (
    <>
      <TitleBar title={L("Thông báo", "Notifications")} onBack={() => nav.pop()} right={<button type="button" onClick={() => save(list.map((x) => ({ ...x, unread: false })))} style={{ minHeight: 44, padding: "0 4px", border: "none", background: "none", color: "var(--text-secondary)", font: "500 14px/18px var(--font-sans)", cursor: "pointer", whiteSpace: "nowrap" }}>{L("Đọc hết", "Mark read")}</button>} />
      <Scroll>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, paddingBottom: 100 }}>
          {groups.map(([t, items]) => (
            <div key={t} style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ padding: "8px 20px 4px", font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)" }}>{t}</span>
              {items.map((n, i) => (
                <React.Fragment key={n.id}>
                  {i > 0 && <span style={{ height: 1, marginLeft: 58, background: "var(--border-subtle)" }} />}
                  <NotifRow n={n} onMenu={setMenu} onOpen={(x) => { read(x); nav.push(...x.to); }} onAction={(x, a) => { read(x); app.toast(a); }} onDismiss={(x) => { save(list.filter((y) => y.id !== x.id)); app.toast(L("Đã xoá thông báo", "Notification dismissed"), L("Hoàn tác", "Undo"), () => save(list)); }} />
                </React.Fragment>
              ))}
            </div>
          ))}
          {!list.length && <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "80px 20px", textAlign: "center" }}><Mon state="idle" size={72} /><span style={{ font: "500 16px/22px var(--font-sans)", color: "var(--text-secondary)" }}>{L("Hết thông báo rồi.", "You're all caught up.")}</span></div>}
        </div>
      </Scroll>
      {menu && <FloatSheet title={menu.title} onClose={() => setMenu(null)}>{(close) => <Group items={[{ value: "fewer", label: L("Ít thông báo như thế này hơn", "Fewer like this"), icon: "volume-down" }, { value: "off", label: L("Tắt “", "Turn off “") + cat[1] + "”", icon: "notification" }, { value: "settings", label: L("Cài đặt thông báo", "Notification settings"), icon: "sliders" }]} onPick={(v) => close(() => {
        if (v === "settings") return nav.push("settingsPage", { page: "notif" });
        if (v === "off") { app.set("mutedCats", (m) => [...(m || []), menu.cat]); save(list.filter((x) => x.cat !== menu.cat)); return app.toast(L("Đã tắt “", "Turned off “") + cat[1] + "”", L("Hoàn tác", "Undo"), () => app.set("mutedCats", (m) => (m || []).filter((x) => x !== menu.cat))); }
        app.toast(L("Mon sẽ nhắc kiểu này ít hơn", "Mon will send fewer of these"));
      })} />}</FloatSheet>}
    </>
  );
}

/** Settings → Notifications: compact inset list. Hide amounts on lock screen is on by default; Offers & tips off by default. */
export function NotifSettings({ app, nav, params = {} }) {
  const c = app.cfg;
  const n = c.notif || { smart: true, hide: true, tone: "friendly", quiet: "22:00–07:00", cats: Object.fromEntries(NOTIF_CATS.map(([k, , on]) => [k, on])) };
  const set = (patch) => app.set("notif", { ...n, ...patch });
  const [sheet, setSheet] = useState(params.sheet || null);
  const sw = (on, fn, label) => <span onClick={(e) => e.stopPropagation()} style={{ display: "inline-flex" }}><Switch checked={on} onChange={fn} label={label} /></span>;
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-group-page)" }}>
      <TitleBar title={L("Thông báo", "Notifications")} onBack={() => nav.pop()} bg="var(--bg-group-page)" />
      <Scroll>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, padding: "8px 16px 100px" }}>
          <Group onPick={(v) => { if (v === "smart") set({ smart: !n.smart }); if (v === "hide") set({ hide: !n.hide }); if (v === "quiet" || v === "tone") setSheet(v); }} items={[
            { value: "smart", label: L("Thời điểm thông minh", "Smart timing"), icon: "sparkles", trailing: sw(n.smart, (x) => set({ smart: x }), "Smart timing") },
            { value: "quiet", label: L("Giờ yên lặng", "Quiet hours"), icon: "moon", meta: n.quiet },
            { value: "hide", label: L("Ẩn số tiền trên màn khoá", "Hide amounts on lock screen"), icon: "eye-closed", trailing: sw(n.hide, (x) => set({ hide: x }), "Hide amounts") },
            { value: "tone", label: L("Giọng của Mon", "Mon's tone"), icon: "message", meta: TONES[n.tone][0] },
          ]} />
          <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "0 4px" }}>
            <Mon state="idle" size={32} />
            <span style={{ flex: 1, padding: "10px 14px", borderRadius: 16, background: "var(--bg-primary)", font: "400 15px/20px var(--font-sans)", textWrap: "pretty" }}>{TONES[n.tone][1]}</span>
          </div>
          <Group onPick={(k) => set({ cats: { ...n.cats, [k]: !n.cats[k] } })} items={NOTIF_CATS.map(([k, l]) => ({ value: k, label: l, trailing: sw(!!n.cats[k], (x) => set({ cats: { ...n.cats, [k]: x } }), l) }))} />
        </div>
      </Scroll>
      {sheet === "tone" && <FloatSheet title={L("Giọng của Mon", "Mon's tone")} onClose={() => setSheet(null)} top={<div style={{ display: "flex", justifyContent: "center" }}><SegmentedControl options={Object.entries(TONES).map(([v, [l]]) => ({ value: v, label: l }))} value={n.tone} onChange={(v) => set({ tone: v })} style={{ width: 300 }} /></div>}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "4px 4px 8px" }}><Mon state={n.tone === "roast" ? "thinking" : "happy"} size={40} /><span style={{ flex: 1, padding: "12px 14px", borderRadius: 16, background: "var(--bg-primary)", font: "400 15px/20px var(--font-sans)", textWrap: "pretty" }}>{TONES[n.tone][1]}</span></div>
      </FloatSheet>}
      {sheet === "quiet" && <FloatSheet title={L("Giờ yên lặng", "Quiet hours")} onClose={() => setSheet(null)}>{(close) => <Group value={n.quiet} items={["Off", "22:00–07:00", "23:00–07:00", "21:00–08:00"].map((v) => ({ value: v, label: v === "Off" ? L("Tắt", "Off") : v, raw: v !== "Off" }))} onPick={(v) => { set({ quiet: v }); close(); }} />}</FloatSheet>}
    </div>
  );
}

/** Contextual permission ask when creating a budget. */
export function BudgetAlertPrimer({ onAllow, onLater }) {
  return (
    <FloatSheet onClose={onLater} top={<div style={{ display: "flex", justifyContent: "center", paddingTop: 4 }}><Mon state="idle" size={56} /></div>}>
      {(close) => (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "0 8px 4px", textAlign: "center" }}>
          <span style={{ font: "600 19px/24px var(--font-sans)", textWrap: "balance" }}>{L("Muốn được nhắc trước khi vượt?", "Want a heads-up before you go over?")}</span>
          <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>{L("Mon chỉ báo khi chạm 80% và trước khi vượt hạn mức.", "Mon only pings you at 80% and before you go over.")}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "10px 12px", borderRadius: 14, background: "var(--bg-primary)", textAlign: "left" }}><span style={{ width: 8, height: 8, background: "var(--warning-signal)", flex: "none" }} /><span style={{ font: "400 14px/19px var(--font-sans)" }}>{L("Ăn uống đã dùng 80%. Khoảng 85k/ngày là vừa.", "Food budget at 80%. About 85k/day keeps you on track.")}</span></div>
          <button type="button" onClick={() => close(onAllow)} style={{ width: "100%", minHeight: 52, borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 16px/20px var(--font-sans)", cursor: "pointer" }}>{L("Bật nhắc", "Turn on alerts")}</button>
          <button type="button" onClick={() => close(onLater)} style={{ minHeight: 40, border: "none", background: "none", color: "var(--text-secondary)", font: "500 15px/20px var(--font-sans)", cursor: "pointer" }}>{L("Để sau", "Not now")}</button>
        </div>
      )}
    </FloatSheet>
  );
}
