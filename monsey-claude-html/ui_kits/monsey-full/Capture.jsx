import React, { useState, useEffect, useLayoutEffect, useRef, useContext } from "react";
import { Mon } from "../../components/ai/Mon.jsx";
import { IconButton } from "../../components/core/IconButton.jsx";
import { animate, haptic, relRect } from "../../components/core/motion.js";
import { ScreenCtx } from "./ui.jsx";
import { L } from "./i18n/i18n.js";
import { QuotaMeter } from "./pro.jsx";
import { ManualEntry } from "./Manual.jsx";
import { TopAppBar } from "../../components/navigation/TopAppBar.jsx";
import { SegmentedControl } from "../../components/core/SegmentedControl.jsx";
import { Button } from "../../components/core/Button.jsx";
import { Chip } from "../../components/core/Chip.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { Switch } from "../../components/core/Switch.jsx";
import { CategoryIcon, CATEGORIES } from "../../components/core/CategoryIcon.jsx";
import { AIInputBar } from "../../components/ai/AIInputBar.jsx";
import { AIConfirmCard } from "../../components/ai/AIConfirmCard.jsx";
import { ChatBubble } from "../../components/ai/ChatBubble.jsx";
import { AmountField } from "../../components/forms/AmountField.jsx";
import { Keypad, applyKey } from "../../components/forms/Keypad.jsx";
import { PickerSheet } from "../../components/forms/PickerSheet.jsx";
import { DatePicker } from "../../components/forms/DatePicker.jsx";
import { TextField } from "../../components/forms/TextField.jsx";
import { BottomSheet } from "../../components/overlays/BottomSheet.jsx";
import { Illustration } from "../../components/feedback/Illustration.jsx";
import { BudgetBar } from "../../components/dataviz/BudgetBar.jsx";
import { formatMoney } from "../../components/money/Amount.jsx";
import { parse, HOURLY } from "./data.js";

const PHOTOS = {
  receipt: { label: "Hoá đơn", icon: "reciept", text: "[Ảnh hoá đơn WinMart]", items: [{ title: "Sữa tươi TH", amount: 32000, category: "food", wallet: "Vietcombank", date: "14/10" }, { title: "Bột giặt OMO", amount: 129000, category: "shopping", wallet: "Vietcombank", date: "14/10" }, { title: "Pin AA", amount: 45000, category: "other", wallet: "Vietcombank", date: "14/10" }] },
  transfer: { label: "Bill chuyển khoản", icon: "arrows-horizontal", text: "[Ảnh bill chuyển khoản MB Bank]", items: [{ title: "CK cho Nguyễn Văn An", amount: 1500000, category: "other", wallet: "Vietcombank", date: "14/10/2026", note: "Tiền học bơi T10" }] },
  qr: { label: "VietQR", icon: "image", text: "[Ảnh VietQR]", items: [{ title: "Bún chả Hương Liên", amount: 120000, category: "food", wallet: "Vietcombank", date: "14/10/2026" }] },
  multi: { label: "Nhiều ảnh", icon: "image", text: "[3 ảnh]", items: [{ title: "Grab đi làm", amount: 46000, category: "transport", wallet: "MoMo", date: "14/10" }, { title: "Highlands", amount: 59000, category: "food", wallet: "MoMo", date: "14/10" }, { title: "Tiền điện T10", amount: 684000, category: "bills", wallet: "MoMo", date: "13/10" }] },
};

function AIMode({ app, nav, preset, voice, shot, onBuy }) {
  const [ai, setAi] = useState({ state: app.cfg.aiError ? "error" : voice ? "listening" : "idle", text: preset || "" });
  const [turns, setTurns] = useState([]);
  const [joy, setJoy] = useState(false);
  useEffect(() => { if (!joy) return; const id = setTimeout(() => setJoy(false), 1800); return () => clearTimeout(id); }, [joy]);
  /* Hold-⊕ voice: speech ends ~2s after the push-to-talk release. */
  useEffect(() => { if (!voice || window.__MONSEY_STILL) return; const id = setTimeout(() => run("cà phê 35k với Lan sáng nay", "voice"), 2000); return () => clearTimeout(id); }, []);
  useEffect(() => { if (shot) run(PHOTOS[shot].text, shot === "receipt" || shot === "multi" ? "receipt" : "screenshot", PHOTOS[shot].items); }, []);
  const monState = joy ? "happy" : ai.state === "listening" ? "listening" : ai.state === "processing" ? "thinking" : ai.state === "error" ? "worried" : "idle";
  const run = (text, source, items) => {
    if (!app.cfg.pro && app.cfg.aiCount >= app.cfg.aiLimit + (app.cfg.aiBonus || 0)) return app.reward({ title: "Hết lượt AI tháng này", reward: "Xem 1 quảng cáo để nhận +5 lượt AI. Ghi tay và từ thông báo ngân hàng vẫn không giới hạn.", onReward: () => { app.set("aiBonus", (b) => (b || 0) + 5); app.toast("+5 lượt AI"); } });
    app.set("aiCount", (c) => c + 1);
    setAi({ state: "processing", text: "", transcript: text });
    setTimeout(() => {
      if (app.cfg.aiError) { setAi({ state: "error", text }); return; }
      const res = items || parse(text);
      setTurns((t) => [...t, { text, source, items: res, saved: {} }]);
      setAi({ state: "idle", text: "" });
    }, 1000);
  };
  const save = (ti, ci, items) => {
    app.addTxs(items.map(({ uncertain, ...x }) => x));
    setTurns((t) => t.map((x, i) => (i === ti ? { ...x, saved: { ...x.saved, [ci]: true } } : x)));
    const total = items.reduce((s, x) => s + x.amount, 0);
    setJoy(true);
    app.toast("Đã lưu " + formatMoney(-total, "VND", { sign: true }));
  };
  return (
    <>
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16, scrollbarWidth: "none" }}>
        {turns.length === 0 && <>
          <ChatBubble>Gõ một hoặc nhiều khoản, ví dụ “cà phê 35k, grab 80k hôm qua”.</ChatBubble>
        </>}
        {turns.map((t, ti) => (
          <React.Fragment key={ti}>
            <ChatBubble from="user" time="08:4" >{t.text}</ChatBubble>
            {t.items.some((x) => x.uncertain) ? <>
              <ChatBubble>Mình cần hỏi thêm một chút:</ChatBubble>
              {t.saved[0] ? <Saved /> : <AIConfirmCard source={t.source} question={"“" + t.text + "” là đi xe hay đặt đồ ăn?"} options={["Di chuyển", "Ăn uống"]} transactions={t.items}
                onAnswer={(o) => setTurns((all) => all.map((x, i) => (i === ti ? { ...x, items: x.items.map((it) => ({ ...it, uncertain: false, category: o === "Di chuyển" ? "transport" : "food" })) } : x)))} onSave={(items) => save(ti, 0, items)} />}
            </> : t.source === "receipt" ? <>
              <ChatBubble>Mình đọc được {t.items.length} món. Kiểm tra rồi lưu nhé.</ChatBubble>
              {t.saved[0] ? <Saved n={t.items.length} /> : <AIConfirmCard source="receipt" transactions={t.items} onSave={(items) => save(ti, 0, items)} onEdit={() => nav.replace("capture", { mode: "manual" })} />}
            </> : <>
              <ChatBubble>{t.items.length > 1 ? "Mình tách thành " + t.items.length + " giao dịch. Lưu hoặc sửa từng thẻ:" : "Mình hiểu như sau:"}</ChatBubble>
              {t.items.map((it, ci) => t.saved[ci] ? <Saved key={ci} /> : <AIConfirmCard key={ci} source={t.source} transactions={[it]} onSave={(items) => save(ti, ci, items)} onEdit={() => nav.replace("capture", { mode: "manual" })} />)}
            </>}
          </React.Fragment>
        ))}
        {turns.length > 0 && Object.keys(turns[turns.length - 1].saved).length > 0 && <Button variant="secondary" onClick={() => nav.pop()}>Xong</Button>}
      </div>
      <div style={{ padding: "8px 16px 12px", borderTop: "var(--border-1) solid var(--border-default)", flex: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, minHeight: 26 }}>
          <span data-mn-mon-target="" style={{ display: "inline-flex" }}><Mon state={monState} glasses={app.cfg.pro} size={28} /></span>
          {monState === "idle" && !app.cfg.pro ? <QuotaMeter compact used={app.cfg.aiCount} limit={app.cfg.aiLimit + (app.cfg.aiBonus || 0)} label="Lượt AI" />
            : <span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}>{monState === "listening" ? "Mon đang nghe" : monState === "thinking" ? "Mon đang nghĩ" : monState === "worried" ? "Mon gặp sự cố" : monState === "happy" ? "Đã lưu" : "Monsey Pro · không giới hạn"}</span>}
        </div>
        <AIInputBar state={ai.state} value={ai.text} transcript={ai.transcript} onChange={(t) => setAi({ ...ai, text: t })} onSubmit={(t) => run(t, "text")}
          onMic={() => setAi({ state: "listening", text: "" })} onStop={() => (ai.state === "listening" ? run("cà phê 35k với Lan sáng nay", "voice") : setAi({ state: "idle", text: "" }))}
          onCamera={() => run(PHOTOS.receipt.text, "receipt", PHOTOS.receipt.items)} onRetry={() => { app.set("aiError", false); setAi({ state: "idle", text: "" }); }}
          error="AI đang gặp sự cố. Thử lại, hoặc nhập tay." />
      </div>
    </>
  );
}
const Saved = ({ n }) => <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 12, border: "var(--border-1) solid var(--positive-signal)", background: "var(--positive-bg)", font: "var(--type-body-small)", animation: "mn-pop var(--spring-bouncy-dur) var(--spring-bouncy) both" }}><Icon name="check" filled color="var(--positive-fill)" onColor="var(--positive-on)" />Đã lưu{n ? " " + n + " giao dịch" : ""}</div>;

function BuyMode({ app, nav, photo }) {
  const [src, setSrc] = useState(photo ? "photo" : null);
  const [link, setLink] = useState("https://shopee.vn/tai-nghe-sony-wh-1000xm5");
  const [wait, setWait] = useState(48);
  const [loading, setLoading] = useState(false);
  const item = { name: "Tai nghe Sony WH-1000XM5", price: 6490000, source: src === "photo" ? "Ảnh chụp" : "Shopee" };
  const hours = item.price / HOURLY;
  const b = app.db.budgets.find((x) => x.category === "shopping");
  const analyse = (s) => { setLoading(true); setTimeout(() => { setSrc(s); setLoading(false); }, 900); };
  if (!src) return (
    <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
      <h2 style={{ margin: 0, font: "var(--type-display-s)" }}>Muốn mua gì?</h2>
      <span style={{ font: "var(--type-body)", color: "var(--text-secondary)", textWrap: "pretty" }}>Chụp món đồ hoặc dán link. Monsey quy ra giờ làm việc, xem tác động lên ngân sách và mục tiêu, rồi giữ món đó lại một thời gian để bạn nghĩ kỹ.</span>
      <Button variant="secondary" icon="camera" fullWidth onClick={() => analyse("photo")} loading={loading}>Chụp / chọn ảnh món đồ</Button>
      <TextField label="Hoặc dán link sản phẩm" value={link} onChange={setLink} icon="link" />
      <Button fullWidth disabled={!link} onClick={() => analyse("link")} loading={loading}>Phân tích</Button>
    </div>
  );
  return (
    <>
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 16, scrollbarWidth: "none" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <Illustration size={96} label="ảnh sản phẩm" />
          <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
            <span style={{ font: "var(--type-headline)" }}>{item.name}</span>
            <span style={{ font: "var(--type-mono-l)" }}>{formatMoney(item.price)}</span>
            <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>{item.source}</span>
          </div>
        </div>
        <div style={{ background: "var(--bg-inverse)", color: "var(--text-inverse)", padding: 16, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ font: "var(--type-body-small)" }}>Món này bằng</span>
          <span style={{ font: "var(--type-display-l)" }}>{hours.toFixed(0)} giờ làm việc</span>
          <span style={{ font: "var(--type-body-small)" }}>≈ {(hours / 8).toFixed(1).replace(".", ",")} ngày công · với thu nhập {formatMoney(app.cfg.income)}/tháng</span>
        </div>
        <span style={{ font: "var(--type-headline)" }}>Tác động nếu mua</span>
        <BudgetBar label="Ngân sách Mua sắm" spent={b.spent + item.price} limit={b.limit} />
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", font: "var(--type-body-small)" }}><Icon name="bullseye-arrow" /><span style={{ flex: 1, textWrap: "pretty" }}>Mục tiêu <b>Laptop mới</b> chậm thêm khoảng <b>3 tháng</b>.</span></div>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", font: "var(--type-body-small)" }}><Icon name="shield" /><span style={{ flex: 1, textWrap: "pretty" }}>Tầng <b>Dự phòng</b> vẫn đầy: không ảnh hưởng.</span></div>
        <span style={{ font: "var(--type-headline)" }}>Chờ bao lâu?</span>
        <div style={{ display: "flex", gap: 8 }}>{[[24, "24 giờ"], [48, "48 giờ"], [168, "7 ngày"]].map(([h, l]) => <Chip key={h} selected={wait === h} onClick={() => setWait(h)}>{l}</Chip>)}</div>
      </div>
      <div style={{ padding: "12px 16px", borderTop: "var(--border-1) solid var(--border-default)", display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 8, flex: "none" }}>
        <Button variant="secondary" onClick={() => { app.addTxs([{ title: item.name, amount: item.price, category: "shopping", wallet: "Vietcombank" }]); nav.pop(); app.toast("Đã ghi −6.490.000 ₫ vào Mua sắm"); }}>Mua luôn</Button>
        <Button icon="hourglass" onClick={() => { app.up("waitlist", (w) => [{ id: "w" + Date.now(), ...item, endsAt: Date.now() + wait * 3.6e6, totalHours: wait }, ...w]); nav.replace("plan", { seg: "wait" }); app.toast("Đã thêm vào danh sách chờ " + (wait === 168 ? "7 ngày" : wait + " giờ")); }}>Chờ {wait === 168 ? "7 ngày" : wait + " giờ"}</Button>
      </div>
    </>
  );
}

/* ⊕ morph target: full-screen camera. The ⊕ circle becomes the shutter (FLIP from the tab-bar rect, ink → white ring, spring/smooth). */
/* Log (camera-first): full-screen camera · mode text Receipt · Bill/QR · Item · gallery · shutter · mic · "Type" / "Manual entry". The mic only listens after the user presses it. */
function CameraView({ nav, onShot, onType, onItem, onVoice, onManual, initial }) {
  const host = useContext(ScreenCtx);
  const shutter = useRef(null);
  const [flash, setFlash] = useState(false);
  const [doc, setDoc] = useState(initial || "receipt");
  useLayoutEffect(() => {
    const o = host.entry && host.entry.origin, n = shutter.current;
    if (!o || !n) return;
    const b = relRect(n);
    const inv = "translate(" + (o.x + o.w / 2 - (b.x + b.w / 2)) + "px," + (o.y + o.h / 2 - (b.y + b.h / 2)) + "px) scale(" + o.w / b.w + ")";
    animate(n, [{ transform: inv, background: "var(--black)", boxShadow: "0 0 0 0 var(--white)" }, { transform: "none", background: "var(--white)", boxShadow: "0 0 0 4px var(--black), 0 0 0 6px var(--white)" }], "smooth", { duration: 450 });
  }, []);
  /* Status + home bars go dark with the viewfinder. */
  useEffect(() => {
    const content = shutter.current && shutter.current.closest("[data-mn-content]");
    if (!content) return;
    const bars = [content.firstElementChild, content.lastElementChild];
    bars.forEach((b) => { b.style.transition = "background 200ms var(--ease-fade), color 200ms var(--ease-fade)"; b.style.background = "var(--black)"; b.style.color = "var(--white)"; });
    return () => bars.forEach((b) => { b.style.background = ""; b.style.color = ""; });
  }, []);
  const shoot = () => { haptic("medium", "Shutter"); setFlash(true); setTimeout(() => (doc === "item" ? onItem() : onShot(doc === "bill" ? "transfer" : "receipt")), 260); };
  /* Rule 8 — camera keeps camera-style mode text switching. */
  const DOCS = [["receipt", L("Hoá đơn", "Receipt")], ["bill", "Bill/QR"], ["item", L("Món đồ", "Item")]];
  const di = DOCS.findIndex((d) => d[0] === doc);
  return (
    <div data-theme="dark" style={{ flex: 1, display: "flex", flexDirection: "column", background: "var(--black)", color: "var(--white)", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 4px", flex: "none" }}>
        <IconButton icon="close" label="Đóng" onClick={() => nav.pop()} />
        <IconButton icon="zap" label="Đèn flash" />
      </div>
      <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
        <div style={{ position: "absolute", inset: "16px 32px 40px" }}>
          {[["0", "0", "Top", "Left"], ["0", "auto", "Top", "Right"], ["auto", "0", "Bottom", "Left"], ["auto", "auto", "Bottom", "Right"]].map(([t, l, v, h], i) => (
            <span key={i} style={{ position: "absolute", top: t === "0" ? 0 : undefined, bottom: t === "auto" ? 0 : undefined, left: l === "0" ? 0 : undefined, right: l === "auto" ? 0 : undefined, width: 28, height: 28, ["border" + v]: "4px solid var(--white)", ["border" + h]: "4px solid var(--white)" }} />
          ))}
        </div>
      </div>
      <div style={{ position: "relative", height: 36, overflow: "hidden", flex: "none" }}>
        <div style={{ position: "absolute", left: "50%", top: 0, display: "flex", gap: 24, transform: "translateX(calc(" + -(di * 96 + 36) + "px))", transition: "transform var(--spring-smooth-dur) var(--spring-smooth)" }}>
          {DOCS.map(([k, l]) => <button key={k} type="button" data-haptic="selection" onClick={() => { haptic("selection", "Camera mode"); setDoc(k); }} style={{ width: 72, height: 36, padding: 0, border: "none", background: "none", color: doc === k ? "var(--warning-signal)" : "var(--gray-400)", font: (doc === k ? "600" : "500") + " 14px/20px var(--font-sans)", letterSpacing: "0.02em", textTransform: "uppercase", cursor: "pointer", whiteSpace: "nowrap" }}>{l}</button>)}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", padding: "12px 24px 20px", flex: "none" }}>
        <div><button type="button" aria-label="Chọn ảnh từ thư viện" onClick={() => onShot("multi")} style={{ width: 48, height: 48, borderRadius: 12, border: "2px solid var(--white)", background: "var(--pattern-dither-25), var(--gray-700)", cursor: "pointer", padding: 0 }} /></div>
        <button ref={shutter} type="button" aria-label="Chụp" data-haptic="medium" onClick={shoot} style={{ width: 64, height: 64, borderRadius: 9999, border: "none", background: "var(--white)", boxShadow: "0 0 0 4px var(--black), 0 0 0 6px var(--white)", cursor: "pointer", transition: "transform var(--spring-snappy-dur) var(--spring-snappy)" }} onPointerDown={(e) => { e.currentTarget.style.transform = "scale(.92)"; }} onPointerUp={(e) => { e.currentTarget.style.transform = ""; }} onPointerLeave={(e) => { e.currentTarget.style.transform = ""; }} />
        <div style={{ display: "flex", justifyContent: "flex-end" }}><button type="button" aria-label="Nói" data-haptic="light" onClick={onVoice} style={{ width: 48, height: 48, borderRadius: 9999, border: "1.5px solid var(--white)", background: "rgba(255,255,255,.08)", color: "var(--white)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 }}><Icon name="mic" /></button></div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 24, padding: "0 24px 14px", flex: "none" }}>
        {[[L("Gõ", "Type"), onType], [L("Nhập tay", "Manual entry"), onManual]].map(([l, fn]) => <button key={l} type="button" onClick={fn} style={{ minHeight: 36, padding: "0 4px", border: "none", background: "none", color: "var(--gray-300)", font: "500 14px/18px var(--font-sans)", textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer" }}>{l}</button>)}
      </div>
      {flash && <span style={{ position: "absolute", inset: 0, background: "var(--white)", animation: "mn-step-in 120ms steps(2, end) reverse both", pointerEvents: "none" }} />}
    </div>
  );
}

/* Ghi — no mode tabs. Camera (from ⊕) → AI conversation; "Nhập tay" and "Hỏi trước khi mua" are reached from inside the flow, each with a back arrow. */
export function Capture({ app, nav, params }) {
  const [mode, setMode] = useState(params.mode || "camera");
  const [voiceOn, setVoiceOn] = useState(!!params.voice);
  const [from, setFrom] = useState(params.mode === "camera" ? "camera" : "ai");
  const [shot, setShot] = useState(null);
  const [photo, setPhoto] = useState(false);
  const go = (m) => { setFrom(mode); setMode(m); };
  if (mode === "manual") return <ManualEntry app={app} nav={nav} params={params} />;
  if (mode === "camera") return <CameraView nav={nav} initial={params.doc} onShot={(k) => { setShot(k); setVoiceOn(false); setMode("ai"); }} onType={() => { setVoiceOn(false); setMode("ai"); }} onVoice={() => { setVoiceOn(true); setMode("ai"); }} onManual={() => nav.push("manual")} onItem={() => { setPhoto(true); go("buy"); }} />;
  const title = mode === "buy" ? "Hỏi trước khi mua" : mode === "manual" ? "Nhập tay" : "Ghi";
  return (
    <>
      <TopAppBar title={title} onBack={() => setMode(mode === "ai" ? "camera" : from === mode ? "camera" : from)}
        actions={mode === "ai" ? <Button size="sm" variant="tertiary" onClick={() => nav.push("manual")}>Nhập tay</Button> : null} />
      {mode === "ai" && <AIMode app={app} nav={nav} preset={params.text} voice={voiceOn} shot={shot} />}
      {mode === "buy" && <BuyMode app={app} nav={nav} photo={photo} />}
    </>
  );
}
