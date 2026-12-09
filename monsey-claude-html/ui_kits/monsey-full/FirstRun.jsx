import React, { useEffect, useRef, useState } from "react";
import { Mon } from "../../components/ai/Mon.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { CategoryIcon } from "../../components/core/CategoryIcon.jsx";
import { haptic, reduced } from "../../components/core/motion.js";
import { FloatSheet, Group } from "./compact.jsx";
import { L } from "./i18n/i18n.js";

/* First run, after "Get started" — never the real Log screen. Target: first transaction in < 60 s, no sign-in.
   1 Quick setup → 2 AI & privacy (inset sheet, no skip) → 3 Try it (guided voice) → 4 Reminder primer → Home with the first transaction highlighted.
   params.step / params.state freeze a frame for the overview. */
const black = { minHeight: 56, padding: "8px 24px", borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 17px/22px var(--font-sans)", cursor: "pointer", width: "100%", textWrap: "balance" };
const textBtn = { minHeight: 44, padding: "0 8px", border: "none", background: "none", color: "var(--text-secondary)", font: "500 15px/20px var(--font-sans)", cursor: "pointer" };
const H = ({ children }) => <h1 style={{ margin: 0, font: "400 30px/1.15 var(--font-pixel)", letterSpacing: "-0.01em", textWrap: "balance" }}>{children}</h1>;

/** Neutral stand-in for the OS permission alert. */
export function SystemAlert({ title, body, onAllow, onDeny, allow = "OK", deny = L("Không cho phép", "Don't Allow") }) {
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 40, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,.28)" }}>
      <div role="alertdialog" aria-label={title} style={{ width: 270, borderRadius: 14, background: "rgba(245,245,245,.98)", color: "#000", overflow: "hidden", textAlign: "center", boxShadow: "0 10px 40px rgba(0,0,0,.25)" }}>
        <div style={{ padding: "18px 16px 14px", display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ font: "600 17px/22px -apple-system, var(--font-sans)" }}>{title}</span>
          <span style={{ font: "400 13px/17px -apple-system, var(--font-sans)" }}>{body}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: "0.5px solid rgba(0,0,0,.2)" }}>
          <button type="button" onClick={onDeny} style={{ minHeight: 44, border: "none", borderRight: "0.5px solid rgba(0,0,0,.2)", background: "none", color: "#0a63d6", font: "400 17px/22px -apple-system, var(--font-sans)", cursor: "pointer" }}>{deny}</button>
          <button type="button" onClick={onAllow} style={{ minHeight: 44, border: "none", background: "none", color: "#0a63d6", font: "600 17px/22px -apple-system, var(--font-sans)", cursor: "pointer" }}>{allow}</button>
        </div>
      </div>
    </div>
  );
}

/* ── 1 · Quick setup ─────────────────────────────── */
const PLACES = [["cash", L("Tiền mặt", "Cash"), "wallet"], ["bank", L("Ngân hàng", "Bank"), "credit-card"], ["momo", "MoMo", "device-phone"], ["credit", L("Thẻ tín dụng", "Credit card"), "credit-card"]];
function Setup({ onNext, frozenSheet }) {
  const [sel, setSel] = useState(["cash", "bank"]);
  const [cur, setCur] = useState("VND");
  const [sheet, setSheet] = useState(frozenSheet || null);
  const toggle = (k) => { haptic("selection", "Place"); setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k])); };
  return (
    <>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 28, padding: "24px 20px 0" }}>
        <span data-mn-mon-target="" style={{ display: "inline-flex", alignSelf: "flex-start" }}><Mon state="idle" size={56} /></span>
        <H>{L("Bạn để tiền ở đâu?", "Where do you keep your money?")}</H>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {PLACES.map(([k, l, ic]) => {
            const on = sel.includes(k);
            return <button key={k} type="button" aria-pressed={on} onClick={() => toggle(k)} style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, padding: "0 16px 0 12px", borderRadius: 9999, border: "none", background: on ? "var(--bg-inverse)" : "var(--bg-secondary)", color: on ? "var(--text-inverse)" : "var(--text-primary)", font: "500 16px/20px var(--font-sans)", cursor: "pointer", transition: "background var(--spring-snappy-dur) var(--spring-snappy)" }}><Icon name={on ? "check" : ic} size={20} />{l}</button>;
          })}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ display: "flex", alignItems: "baseline", gap: 8, font: "400 16px/22px var(--font-sans)", color: "var(--text-secondary)" }}>{L("Tiền tệ", "Currency")}
            <button type="button" onClick={() => setSheet("cur")} style={{ padding: 0, border: "none", background: "none", font: "500 16px/22px var(--font-sans)", color: "var(--text-primary)", textDecoration: "underline", textDecorationColor: "var(--border-control)", textUnderlineOffset: 5, cursor: "pointer" }}>{cur === "VND" ? "VND ₫" : "USD $"}</button>
            <span style={{ font: "var(--type-mono-small)", color: "var(--text-tertiary)" }}>{L("theo khu vực", "from your region")}</span>
          </span>
          <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-tertiary)" }}>{L("Thêm số dư sau cũng được.", "Add balances later.")}</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "0 20px 12px" }}>
        <button type="button" onClick={() => onNext(sel, cur)} disabled={!sel.length} style={{ ...black, opacity: sel.length ? 1 : 0.4 }}>{L("Tiếp tục", "Continue")}</button>
        <button type="button" onClick={() => onNext(["cash"], cur)} style={textBtn}>{L("Bỏ qua", "Skip")}</button>
      </div>
      {sheet === "cur" && <FloatSheet title={L("Tiền tệ", "Currency")} onClose={() => setSheet(null)}>{(close) => <Group value={cur} items={[{ value: "VND", label: "VND · ₫", raw: true }, { value: "USD", label: "USD · $", raw: true }]} onPick={(v) => { setCur(v); close(); }} />}</FloatSheet>}
    </>
  );
}
/* ── 2 · AI & privacy (inset sheet, no skip) ─────── */
function Privacy({ onAgree }) {
  const rows = [
    ["sparkles", L("Gửi cho AI", "What goes to AI"), L("Chỉ câu nói, chữ hoặc ảnh bạn chọn ghi — không gì khác.", "Only the words, text or photo you choose to log — nothing else.")],
    ["mic", L("Giọng nói không được lưu", "Voice isn't stored"), L("Mặc định, âm thanh bị xoá ngay sau khi thành chữ.", "By default, audio is deleted as soon as it's turned into text.")],
    ["lock", L("Che thông tin nhạy cảm", "Sensitive info is masked"), L("Số thẻ, số tài khoản, số điện thoại được che trước khi gửi.", "Card, account and phone numbers are masked before anything is sent.")],
  ];
  return (
    <FloatSheet dismissible={false} maxHeight="86%" title={L("AI & quyền riêng tư", "AI & privacy")}>
      {(close) => (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "4px 8px 4px" }}>
          {rows.map(([ic, t, d]) => <div key={t} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}><span style={{ display: "inline-flex", paddingTop: 1 }}><Icon name={ic} /></span><span style={{ display: "flex", flexDirection: "column", gap: 2 }}><span style={{ font: "600 16px/22px var(--font-sans)" }}>{t}</span><span style={{ font: "400 14px/19px var(--font-sans)", color: "var(--text-secondary)", textWrap: "pretty" }}>{d}</span></span></div>)}
          <button type="button" onClick={() => close(onAgree)} style={{ ...black, marginTop: 4 }}>{L("Đồng ý", "Agree")}</button>
          <a href="#privacy" style={{ textAlign: "center", font: "500 14px/18px var(--font-sans)", color: "var(--text-secondary)" }}>{L("Chính sách quyền riêng tư", "Privacy policy")}</a>
        </div>
      )}
    </FloatSheet>
  );
}
/* ── 3 · Try it ──────────────────────────────────── */
const Confetti = () => (
  <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
    {Array.from({ length: 18 }, (_, i) => <span key={i} style={{ position: "absolute", left: (8 + ((i * 37) % 84)) + "%", top: -10, width: 6, height: 6, background: "var(--positive-signal)", animation: "mn-confetti " + (900 + (i % 5) * 160) + "ms steps(8, end) " + (i % 6) * 60 + "ms both" }} />)}
  </div>
);
function TryIt({ onDone, onSkip, frozen }) {
  const [st, setSt] = useState(frozen || "idle"); // idle · primer · system · ready · listening · thinking · done · denied · typing
  const [perm, setPerm] = useState(frozen && !["idle", "primer", "system"].includes(frozen) ? (frozen === "denied" || frozen === "typing" ? "denied" : "granted") : null);
  const [typed, setTyped] = useState("");
  const [lines, setLines] = useState(frozen === "done" ? 3 : 0);
  const t0 = useRef(0);
  useEffect(() => {
    if (st !== "thinking" || frozen) return;
    const id = setTimeout(() => setSt("done"), 700); return () => clearTimeout(id);
  }, [st]);
  useEffect(() => {
    if (st !== "done" || frozen) return;
    if (reduced()) { setLines(3); haptic("success", "First transaction"); return; }
    let n = 0; const id = setInterval(() => { n++; setLines(n); haptic("selection", "Receipt line"); if (n >= 3) { clearInterval(id); haptic("success", "First transaction"); } }, 260);
    return () => clearInterval(id);
  }, [st]);
  const down = () => {
    if (st === "done" || st === "thinking") return;
    if (!perm) { setSt("primer"); return; }
    if (perm === "denied") return;
    t0.current = Date.now(); haptic("medium", "Listening"); setSt("listening");
  };
  const up = () => { if (st === "listening") setSt("thinking"); };
  const mon = st === "listening" ? "listening" : st === "thinking" ? "thinking" : st === "done" ? "happy" : st === "denied" ? "worried" : "idle";
  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", padding: "4px 12px 0", flex: "none" }}><button type="button" onClick={onSkip} style={textBtn}>{L("Bỏ qua", "Skip")}</button></div>
      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, padding: "8px 20px 0", textAlign: "center" }}>
        {st === "done" && <Confetti />}
        <Mon state={mon} size={112} />
        <H>{st === "done" ? L("Xong! Ghi được rồi.", "Done! That's logged.") : st === "denied" || st === "typing" ? L("Không sao, thử cách khác nhé.", "No problem — try another way.") : L("Kể mình nghe một món bạn mua hôm nay.", "Tell me something you bought today.")}</H>
        {st === "listening" && <span style={{ display: "flex", alignItems: "center", gap: 3, height: 28 }}>{[0, 1, 2, 3, 4, 5, 6].map((i) => <span key={i} style={{ width: 4, height: 6 + ((i * 5) % 4) * 6, background: "var(--text-primary)", animation: "mn-loader 600ms steps(2, end) " + i * 80 + "ms infinite" }} />)}</span>}
        {["idle", "ready", "primer", "system"].includes(st) && <span style={{ font: "400 18px/24px var(--font-sans)", color: "var(--text-tertiary)" }}>“{L("cà phê 35k", "coffee 35k")}”</span>}
        {st === "thinking" && <span style={{ font: "500 16px/22px var(--font-mono)", color: "var(--text-secondary)" }}>“{L("cà phê 35k", "coffee 35k")}”</span>}
        {st === "done" && (
          <div style={{ width: 248, padding: "12px 16px 14px", boxSizing: "border-box", background: "var(--bg-primary)", boxShadow: "0 0 0 1px var(--border-default), var(--shadow-card, 0 8px 20px rgba(0,0,0,.08))", display: "flex", flexDirection: "column", gap: 8, textAlign: "left", animation: "mn-step-in 240ms steps(4, end) both" }}>
            {lines >= 1 && <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)", borderBottom: "1px dashed var(--border-control)", paddingBottom: 6, animation: "mn-step-in 160ms steps(3, end) both" }}>{L("GIAO DỊCH", "TRANSACTION")} #0001</span>}
            {lines >= 2 && <span style={{ font: "500 24px/28px var(--font-mono)", animation: "mn-step-in 160ms steps(3, end) both" }}>{L("−35.000 ₫", "−35,000 ₫")}</span>}
            {lines >= 3 && <span style={{ display: "flex", alignItems: "center", gap: 8, font: "500 15px/20px var(--font-sans)", animation: "mn-step-in 160ms steps(3, end) both" }}><CategoryIcon category="food" size={24} />{L("Ăn uống", "Food")}</span>}
          </div>
        )}
        {(st === "denied" || st === "typing") && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", maxWidth: 320 }}>
            {st === "typing"
              ? <div style={{ display: "flex", alignItems: "center", gap: 8, height: 52, padding: "0 6px 0 16px", borderRadius: 9999, background: "var(--bg-secondary)", boxShadow: "inset 0 0 0 1.5px var(--focus-ring)" }}>
                  <input autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === "Enter" && setSt("thinking")} placeholder={L("cà phê 35k", "coffee 35k")} aria-label={L("Gõ một khoản", "Type a purchase")} style={{ flex: 1, minWidth: 0, border: "none", outline: "none", background: "transparent", font: "var(--type-body)", color: "var(--text-primary)" }} />
                  <button type="button" onClick={() => setSt("thinking")} aria-label={L("Gửi", "Send")} style={{ width: 40, height: 40, borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Icon name="arrow-right" size={20} /></button>
                </div>
              : <>
                  <button type="button" onClick={() => setSt("thinking")} style={{ ...black, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Icon name="camera" />{L("Chụp hoá đơn", "Snap a receipt")}</button>
                  <button type="button" onClick={() => setSt("typing")} style={{ ...black, background: "var(--bg-secondary)", color: "var(--text-primary)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Icon name="keyboard" />{L("Gõ", "Type it")}</button>
                </>}
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "0 20px 16px", flex: "none" }}>
        {st === "done"
          ? <button type="button" onClick={onDone} style={black}>{L("Xong", "Done")}</button>
          : st !== "denied" && st !== "typing" && <>
              <button type="button" aria-label={L("Giữ để nói", "Hold to talk")} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onContextMenu={(e) => e.preventDefault()}
                style={{ width: 96, height: 96, borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", touchAction: "none", transform: st === "listening" ? "scale(var(--hold-scale))" : "none", boxShadow: st === "listening" ? "0 0 0 10px var(--bg-tertiary)" : "0 8px 22px rgba(0,0,0,.2)", transition: "transform var(--spring-smooth-dur) var(--spring-smooth), box-shadow var(--spring-smooth-dur) var(--spring-smooth)" }}><Icon name="mic" size={40} /></button>
              <span style={{ font: "400 14px/18px var(--font-sans)", color: "var(--text-tertiary)" }}>{st === "listening" ? L("Thả ra khi nói xong", "Release when you're done") : L("Giữ để nói", "Hold to talk")}</span>
            </>}
      </div>
      {st === "primer" && <FloatSheet title={L("Cho phép micro", "Allow microphone")} onClose={() => setSt("idle")} top={<div style={{ display: "flex", justifyContent: "center" }}><span style={{ width: 56, height: 56, borderRadius: 9999, background: "var(--bg-inverse)", color: "var(--text-inverse)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><Icon name="mic" size={28} /></span></div>}>
        {(close) => <div style={{ display: "flex", flexDirection: "column", gap: 14, padding: "0 8px 4px", textAlign: "center" }}>
          <span style={{ font: "600 18px/24px var(--font-sans)", textWrap: "balance" }}>{L("Monsey chỉ nghe khi bạn giữ nút", "Monsey only listens while you hold the button")}</span>
          <span style={{ font: "400 15px/20px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>{L("Thả ra là dừng. Âm thanh không được lưu.", "Let go and it stops. Audio isn't stored.")}</span>
          <button type="button" onClick={() => close(() => setSt("system"))} style={black}>{L("Tiếp tục", "Continue")}</button>
        </div>}
      </FloatSheet>}
      {st === "system" && <SystemAlert title={L("“Monsey” muốn dùng micro", "“Monsey” would like to access the microphone")} body={L("Để ghi chi tiêu bằng giọng nói.", "To log spending by voice.")} onAllow={() => { setPerm("granted"); setSt("ready"); }} onDeny={() => { setPerm("denied"); setSt("denied"); }} />}
    </>
  );
}
/* ── 4 · Reminder primer ─────────────────────────── */
function Remind({ onDone, frozen }) {
  const [sys, setSys] = useState(frozen === "system");
  return (
    <>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, padding: "0 24px", textAlign: "center" }}>
        <span style={{ position: "relative", display: "inline-flex" }}><Mon state="idle" size={96} /><span style={{ position: "absolute", right: -18, top: -8, padding: "4px 8px", borderRadius: 10, background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "500 14px/18px var(--font-mono)" }}>21:00</span></span>
        <H>{L("Nhắc mình ghi lúc 21:00 nhé?", "Remind me to log at 9 PM?")}</H>
        <span style={{ font: "400 16px/22px var(--font-sans)", color: "var(--text-secondary)", textWrap: "balance" }}>{L("Một lời nhắc nhẹ mỗi tối, chỉ khi hôm đó bạn chưa ghi gì.", "One quiet nudge each evening — only if you haven't logged that day.")}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "0 20px 12px" }}>
        <button type="button" onClick={() => setSys(true)} style={black}>{L("Cho phép", "Allow")}</button>
        <button type="button" onClick={() => onDone(false)} style={textBtn}>{L("Để sau", "Not now")}</button>
      </div>
      {sys && <SystemAlert title={L("“Monsey” muốn gửi thông báo", "“Monsey” would like to send you notifications")} body={L("Thông báo có thể gồm lời nhắc và âm thanh.", "Notifications may include alerts and sounds.")} allow={L("Cho phép", "Allow")} onAllow={() => onDone(true)} onDeny={() => onDone(false)} />}
    </>
  );
}

export function FirstRun({ app, nav, params = {} }) {
  const [step, setStep] = useState(params.step || "setup");
  const [privacy, setPrivacy] = useState(params.step === "privacy");
  const logged = useRef(false);
  useEffect(() => { if (!window.__mnFirstRunT) window.__mnFirstRunT = Date.now(); }, []);
  const finish = (reminder) => {
    if (reminder) app.set("remind", "21:00");
    const secs = Math.round((Date.now() - (window.__mnFirstRunT || Date.now())) / 1000);
    window.__mnFirstRunT = 0;
    nav.reset("home");
    if (logged.current) setTimeout(() => {
      app.addTxs([{ category: "food", title: L("Cà phê", "Coffee"), note: L("Ghi thử", "First log"), amount: 35000, kind: "expense", wallet: "Tiền mặt" }]);
      app.toast(L("Giao dịch đầu tiên · " + secs + " giây", "First transaction · " + secs + "s"));
      setTimeout(() => nav.push("pro", { from: "onboarding" }), 1700);
    }, 380);
  };
  return (
    <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)", color: "var(--text-primary)" }}>
      <div role="progressbar" aria-label="Setup" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step === "setup" || step === "privacy" ? 1 : step === "try" ? 2 : 3} style={{ display: "flex", gap: 4, padding: "8px 20px 0", flex: "none" }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= (step === "try" ? 1 : step === "remind" ? 2 : 0) ? "var(--text-primary)" : "var(--bg-tertiary)" }} />)}
      </div>
      {(step === "setup" || step === "privacy") && <Setup onNext={() => setPrivacy(true)} />}
      {privacy && <Privacy onAgree={() => { setPrivacy(false); app.set("aiConsent", true); setStep("try"); }} />}
      {step === "try" && <TryIt frozen={params.state} onSkip={() => setStep("remind")} onDone={() => { logged.current = true; setStep("remind"); }} />}
      {step === "remind" && <Remind frozen={params.state} onDone={finish} />}
    </div>
  );
}
