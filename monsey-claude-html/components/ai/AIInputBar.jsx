import React, { useState } from "react";
import { IconButton } from "../core/IconButton.jsx";
import { Icon } from "../core/Icon.jsx";
import { PixelLoader } from "../core/PixelLoader.jsx";
import { BlockCursor } from "./BlockCursor.jsx";
import { PixelWaveform } from "./PixelWaveform.jsx";

/** Natural-language entry: text + mic + camera. state: idle · focused · listening · processing · error. */
export function AIInputBar({ state = "idle", value, onChange, onSubmit, onMic, onCamera, onStop, onRetry, placeholder = "Hôm nay bạn đã chi gì?", transcript, error = "Không nghe rõ. Thử nói lại hoặc gõ bằng tay.", style }) {
  const [inner, setInner] = useState("");
  const [focus, setFocus] = useState(false);
  const v = value != null ? value : inner;
  const set = (x) => { onChange ? onChange(x) : setInner(x); };
  const focused = state === "focused" || focus;
  const strong = focused || state === "listening" || state === "error";
  const frame = { display: "flex", alignItems: "center", gap: 4, minHeight: 56, padding: "6px 6px 6px 16px", boxSizing: "border-box", background: "var(--bg-primary)", border: (strong ? "var(--border-2)" : "var(--border-1)") + " solid " + (state === "error" ? "var(--negative-text)" : strong ? "var(--focus-ring)" : state === "processing" ? "var(--info-signal)" : "var(--border-control)"), margin: strong ? 0 : 1 };
  let body;
  if (state === "listening") {
    body = <>
      <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 12 }}>
        <PixelWaveform bars={20} rows={5} />
        <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)", whiteSpace: "nowrap" }}>Đang nghe…</span>
      </div>
      <IconButton icon="check" label="Xong" variant="filled" onClick={onStop} />
    </>;
  } else if (state === "processing") {
    body = <>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <span style={{ font: "var(--type-body)", color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{transcript || v}</span>
        <span style={{ font: "var(--type-caption)", color: "var(--text-secondary)", display: "inline-flex", alignItems: "center", gap: 8 }}><PixelLoader color="var(--info-signal)" /> Đang phân tích</span>
      </div>
      <IconButton icon="close" label="Huỷ" onClick={onStop} />
    </>;
  } else {
    body = <>
      <div style={{ flex: 1, minWidth: 0, position: "relative", display: "flex", alignItems: "center" }}>
        <input value={v} onChange={(e) => set(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          onKeyDown={(e) => { if (e.key === "Enter" && v.trim() && onSubmit) onSubmit(v); }}
          aria-label="Nhập chi tiêu bằng lời" placeholder={focused && !v ? "" : placeholder}
          style={{ width: "100%", border: "none", outline: "none", background: "transparent", font: "var(--type-body)", color: "var(--text-primary)", padding: 0, caretColor: "transparent" }} />
        {focused && <span style={{ position: "absolute", left: 0, pointerEvents: "none", font: "var(--type-body)", whiteSpace: "pre", color: "transparent" }}>{v}<BlockCursor height={20} color="var(--text-primary)" /></span>}
      </div>
      {v && onSubmit ? <IconButton icon="arrow-right" label="Gửi" variant="filled" onClick={() => onSubmit(v)} /> : <>
        <IconButton icon="camera" label="Chụp hoá đơn" onClick={onCamera} />
        <IconButton icon="mic" label="Nói" variant="filled" onClick={onMic} />
      </>}
    </>;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, ...style }}>
      <div style={frame}>{body}</div>
      {state === "error" && (
        <div role="alert" style={{ display: "flex", alignItems: "center", gap: 8, font: "var(--type-body-small)", color: "var(--negative-text)", fontWeight: 500 }}>
          <Icon name="alert" /><span style={{ flex: 1 }}>{error}</span>
          {onRetry && <button type="button" onClick={onRetry} style={{ background: "none", border: "none", font: "var(--type-label)", textDecoration: "underline", color: "var(--text-primary)", cursor: "pointer", minHeight: 44 }}>Thử lại</button>}
        </div>
      )}
    </div>
  );
}
