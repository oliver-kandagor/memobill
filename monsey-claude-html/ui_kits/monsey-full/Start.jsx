import React, { useEffect, useState } from "react";
import { Button } from "../../components/core/Button.jsx";
import { IconButton } from "../../components/core/IconButton.jsx";
import { PageDots } from "../../components/core/PageDots.jsx";
import { PixelLoader } from "../../components/core/PixelLoader.jsx";
import { Chip } from "../../components/core/Chip.jsx";
import { Switch } from "../../components/core/Switch.jsx";
import { ListRow } from "../../components/core/ListRow.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { Illustration } from "../../components/feedback/Illustration.jsx";
import { TextField } from "../../components/forms/TextField.jsx";
import { OTPField } from "../../components/forms/OTPField.jsx";
import { AIInputBar } from "../../components/ai/AIInputBar.jsx";
import { AIConfirmCard } from "../../components/ai/AIConfirmCard.jsx";
import { ChatBubble } from "../../components/ai/ChatBubble.jsx";
import { ConsentSheet } from "../../components/overlays/ConsentSheet.jsx";
import { WealthPyramid } from "../../components/wealth/WealthPyramid.jsx";
import { formatMoney } from "../../components/money/Amount.jsx";
import { parse, HOURLY } from "./data.js";
import { Onboarding as OnboardingStory } from "./Onboarding.jsx";

export function Splash({ nav }) {
  useEffect(() => { if (window.__MONSEY_STILL) return; const id = setTimeout(() => nav.reset("onboarding"), 1600); return () => clearTimeout(id); }, []);
  return (
    <div onClick={() => nav.reset("onboarding")} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, background: "var(--bg-inverse)", color: "var(--text-inverse)", cursor: "pointer" }}>
      <img src="../../assets/brand/monsey-icon-dark.svg" width={96} height={96} alt="" style={{ boxShadow: "0 0 0 1px #333", borderRadius: 24 }} />
      <span style={{ font: "var(--type-display-xl)" }}>monsey</span>
      <PixelLoader size={8} color="var(--text-inverse)" />
    </div>
  );
}

const SLIDES = [
  { title: "Ghi bằng lời", body: "Gõ hoặc nói “cà phê 35k, grab 80k hôm qua”. Chụp hoá đơn hay bill chuyển khoản. Monsey ghi giúp, bạn chỉ cần xác nhận.", art: "voice → giao dịch" },
  { title: "Hỏi trước khi mua", body: "Chụp món đồ hoặc dán link. Monsey cho biết nó bằng bao nhiêu giờ làm việc, rồi giữ lại 24 giờ để bạn nghĩ kỹ.", art: "món đồ + đồng hồ cát" },
  { title: "Tháp tài sản", body: "Xây từ dưới lên: Dự phòng, Tích luỹ, rồi Tăng trưởng. Mỗi tầng đầy là một cột mốc.", pyramid: true },
];
export const Onboarding = OnboardingStory;

export function Login({ nav }) {
  const [mode, setMode] = useState(null);
  const [v, setV] = useState("");
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: 16, gap: 12 }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 8 }}>
        <span style={{ font: "var(--type-display-xl)" }}>monsey</span>
        <span style={{ font: "var(--type-body)", color: "var(--text-secondary)" }}>Ghi chi tiêu bằng lời. Xây tài sản từng tầng.</span>
      </div>
      {mode === "phone" ? (
        <>
          <TextField label="Email hoặc số điện thoại" placeholder="0912 345 678" value={v} onChange={setV} inputMode="text" helper="Mình sẽ gửi mã 6 số để đăng nhập." />
          <Button fullWidth disabled={v.length < 6} onClick={() => nav.push("otp", { to: v })}>Gửi mã</Button>
          <Button fullWidth variant="tertiary" onClick={() => setMode(null)}>Cách khác</Button>
        </>
      ) : (
        <>
          <Button fullWidth size="lg" onClick={() => nav.reset("setup")}>Tiếp tục với Apple</Button>
          <Button fullWidth size="lg" variant="secondary" onClick={() => nav.reset("setup")}>Tiếp tục với Google</Button>
          <Button fullWidth size="lg" variant="secondary" icon="mail" onClick={() => setMode("phone")}>Email / Số điện thoại</Button>
          <Button fullWidth variant="tertiary" onClick={() => nav.reset("setup", { guest: true })}>Dùng thử không cần tài khoản</Button>
        </>
      )}
      <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)", textAlign: "center", textWrap: "pretty" }}>Khi tiếp tục, bạn đồng ý với <a href="#">Điều khoản</a> và <a href="#">Chính sách quyền riêng tư</a>.</span>
    </div>
  );
}

export function Otp({ nav, params }) {
  const [c, setC] = useState("");
  const [left, setLeft] = useState(42);
  useEffect(() => { const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { if (c.length === 6) setTimeout(() => nav.reset("setup"), 400); }, [c]);
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "0 16px 16px", gap: 16 }}>
      <div style={{ margin: "0 -12px" }}><IconButton icon="arrow-left" label="Quay lại" onClick={() => nav.pop()} /></div>
      <h2 style={{ margin: 0, font: "var(--type-display-m)" }}>Nhập mã</h2>
      <span style={{ font: "var(--type-body)", color: "var(--text-secondary)" }}>Mã 6 số đã gửi tới <b style={{ color: "var(--text-primary)" }}>{params.to || "0912 345 678"}</b>.</span>
      <OTPField value={c} onChange={setC} autoFocus />
      <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>{left ? "Gửi lại mã sau 00:" + String(left).padStart(2, "0") : <a href="#" onClick={(e) => { e.preventDefault(); setLeft(42); }}>Gửi lại mã</a>}</span>
      <span style={{ font: "var(--type-caption)", color: "var(--text-tertiary)" }}>Prototype: gõ 6 số bất kỳ.</span>
    </div>
  );
}

const STEPS = ["Tiền tệ", "Ví đầu tiên", "Thu nhập", "AI", "Quyền", "Ghi thử"];
export function Setup({ app, nav, params = {} }) {
  const [st, setSt] = useState(params.step || 0);
  const [cur, setCur] = useState("VND");
  const [wtype, setWtype] = useState("Tiền mặt");
  const [wname, setWname] = useState("Tiền mặt");
  const [wbal, setWbal] = useState("1.250.000");
  const [inc, setInc] = useState("18.500.000");
  const [perm, setPerm] = useState({ notif: true, mic: true, cam: true, bank: false });
  const [ai, setAi] = useState({ state: "idle", text: "" });
  const [parsed, setParsed] = useState(null);
  const next = () => setSt(st + 1);
  const incNum = parseInt(inc.replace(/\D/g, "")) || 0;
  const done = (items) => { app.addTxs(items); app.set("income", incNum || 18500000); nav.reset("home"); app.toast("Xong! Giao dịch đầu tiên đã được ghi"); };
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 4px 0 4px", height: 56, flex: "none" }}>
        <IconButton icon="arrow-left" label="Quay lại" onClick={() => (st ? setSt(st - 1) : nav.reset("login"))} />
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 4 }}>{STEPS.map((s, i) => <span key={s} style={{ height: 4, background: i <= st ? "var(--text-primary)" : "var(--chart-track)" }} />)}</div>
        <span style={{ font: "var(--type-mono-small)", width: 44, textAlign: "center" }}>{st + 1}/6</span>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 16px 16px", display: "flex", flexDirection: "column", gap: 16, scrollbarWidth: "none" }}>
        {st === 0 && <>
          <h2 style={{ margin: 0, font: "var(--type-display-m)" }}>Tiền tệ mặc định</h2>
          <div style={{ margin: "0 -16px" }}>{[["VND", "Việt Nam đồng · 12.864.000 ₫", true], ["USD", "Đô la Mỹ · $1,204.50"], ["EUR", "Euro · €1.204,50"]].map(([c, d, sug]) => <ListRow key={c} label={<>{c}{sug && <Chip variant="code">GỢI Ý</Chip>}</>} description={d} onClick={() => setCur(c)} trailing={cur === c ? <Icon name="check" /> : <span style={{ width: 24 }} />} />)}</div>
          <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Ví khác tiền tệ sẽ được quy đổi khi tính tổng.</span>
        </>}
        {st === 1 && <>
          <h2 style={{ margin: 0, font: "var(--type-display-m)" }}>Tạo ví đầu tiên</h2>
          <span style={{ font: "var(--type-label)" }}>Loại ví</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{[["Tiền mặt", "wallet"], ["Ngân hàng", "credit-card"], ["Ví điện tử", "device-phone"]].map(([x, ic]) => <Chip key={x} icon={ic} selected={wtype === x} onClick={() => { setWtype(x); setWname(x === "Ngân hàng" ? "Vietcombank" : x === "Ví điện tử" ? "MoMo" : "Tiền mặt"); }}>{x}</Chip>)}</div>
          <TextField label="Tên ví" value={wname} onChange={setWname} />
          <TextField label="Số dư hiện tại" value={wbal} onChange={(v) => setWbal(String(parseInt(v.replace(/\D/g, "")) || "").replace(/\B(?=(\d{3})+(?!\d))/g, "."))} inputMode="numeric" trailing={<span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
        </>}
        {st === 2 && <>
          <h2 style={{ margin: 0, font: "var(--type-display-m)" }}>Thu nhập hằng tháng</h2>
          <span style={{ font: "var(--type-body)", color: "var(--text-secondary)", textWrap: "pretty" }}>Tuỳ chọn. Dùng để quy đổi giá món đồ thành “giờ làm việc” và tính “Hôm nay được tiêu”.</span>
          <TextField label="Thu nhập sau thuế / tháng" value={inc} onChange={(v) => setInc(String(parseInt(v.replace(/\D/g, "")) || "").replace(/\B(?=(\d{3})+(?!\d))/g, "."))} inputMode="numeric" trailing={<span style={{ font: "var(--type-mono-amount)" }}>₫</span>} />
          <div style={{ border: "var(--border-1) solid var(--border-strong)", padding: 16, display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>1 giờ làm việc của bạn ≈</span>
            <span style={{ font: "var(--type-display-s)" }}>{formatMoney(Math.round(incNum / 176 / 1000) * 1000)}</span>
            <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)" }}>Tính theo 176 giờ / tháng</span>
          </div>
        </>}
        {st === 3 && <div style={{ margin: "0 -16px" }}><ConsentSheet inline kind="ai" onAccept={next} onDecline={next} /></div>}
        {st === 4 && <>
          <h2 style={{ margin: 0, font: "var(--type-display-m)" }}>Cho phép truy cập</h2>
          <span style={{ font: "var(--type-body)", color: "var(--text-secondary)" }}>Bạn có thể đổi lại bất cứ lúc nào trong Cài đặt.</span>
          <div style={{ margin: "0 -16px" }}>
            <ListRow icon="notification" label="Thông báo" description="Nhắc ghi chép, ngân sách, hết giờ chờ mua" trailing={<Switch checked={perm.notif} onChange={(x) => setPerm({ ...perm, notif: x })} label="Thông báo" />} />
            <ListRow icon="mic" label="Micro" description="Ghi chi tiêu bằng giọng nói" trailing={<Switch checked={perm.mic} onChange={(x) => setPerm({ ...perm, mic: x })} label="Micro" />} />
            <ListRow icon="camera" label="Camera" description="Chụp hoá đơn, bill chuyển khoản, VietQR" trailing={<Switch checked={perm.cam} onChange={(x) => setPerm({ ...perm, cam: x })} label="Camera" />} />
            <ListRow icon="message" label="Đọc thông báo ngân hàng" description="Android · tự ghi giao dịch từ biến động số dư" trailing={<Switch checked={perm.bank} onChange={(x) => setPerm({ ...perm, bank: x })} label="Đọc thông báo ngân hàng" />} />
          </div>
        </>}
        {st === 5 && <>
          <h2 style={{ margin: 0, font: "var(--type-display-m)" }}>Ghi thử một khoản</h2>
          <ChatBubble>Hôm nay bạn đã chi gì? Gõ tự nhiên như nhắn tin nhé.</ChatBubble>
          {parsed ? <AIConfirmCard source="text" transactions={parsed} onSave={done} onEdit={() => setParsed(null)} /> : <>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{["cà phê 35k", "cà phê 35k, grab 80k hôm qua"].map((x) => <Chip key={x} onClick={() => setAi({ state: "idle", text: x })}>{x}</Chip>)}</div>
            <AIInputBar state={ai.state} value={ai.text} transcript={ai.transcript} onChange={(t) => setAi({ ...ai, text: t })} onMic={() => setAi({ state: "listening", text: "" })} onStop={() => { setAi({ state: "processing", transcript: "cà phê 35k sáng nay" }); setTimeout(() => setParsed(parse("cà phê 35k")), 900); }}
              onSubmit={(t) => { setAi({ state: "processing", transcript: t }); setTimeout(() => setParsed(parse(t)), 900); }} />
          </>}
        </>}
      </div>
      {st < 5 && st !== 3 && (
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8, flex: "none" }}>
          <Button fullWidth onClick={next}>Tiếp tục</Button>
          {st === 2 && <Button fullWidth variant="tertiary" onClick={next}>Bỏ qua</Button>}
        </div>
      )}
      {st === 5 && !parsed && <div style={{ padding: 16, flex: "none" }}><Button fullWidth variant="tertiary" onClick={() => { nav.reset("home"); }}>Để sau</Button></div>}
    </div>
  );
}
