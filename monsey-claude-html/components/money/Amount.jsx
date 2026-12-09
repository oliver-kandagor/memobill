import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { reduced } from "../core/motion.js";

const MINUS = "\u2212";
const NB = "\u00A0";
/* Number format follows window.__mnNum ("en" → 35,000 ₫ · 1.2M · 1.2B; "vi" → 35.000 ₫ · 1,2tr · 1,2 tỷ). Currency stays VND. */
const NUMF = () => (typeof window !== "undefined" && window.__mnNum) || "vi";
function groupVN(n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, NUMF() === "en" ? "," : "."); }

/** "12.864.000 ₫" · "$1,204.50" · sign: "+"/"−" when requested. */
export function formatMoney(value, currency = "VND", opts = {}) {
  const sign = opts.sign ? (value > 0 ? "+" : value < 0 ? MINUS : "") : value < 0 ? MINUS : "";
  if (currency === "VND") return sign + groupVN(value) + NB + "₫";
  const s = new Intl.NumberFormat(opts.locale || "en-US", { style: "currency", currency }).format(Math.abs(value));
  return sign + s;
}
/** [number, unit] for hero layouts: ["1,7", "tr"] / ["1.7", "M"]. */
export function compactParts(value) { const m = formatCompact(value).match(/^(.*?)\s?(tr|tỷ|M|B|k)?$/); return [m[1], m[2] || ""]; }
/** Chart/axis form: 12,9tr · 350k · 1,2 tỷ */
export function formatCompact(value) {
  const a = Math.abs(value), s = value < 0 ? MINUS : "";
  const en = NUMF() === "en";
  const f = (x) => { const r = (Math.round(x * 10) / 10).toString(); return en ? r : r.replace(".", ","); };
  if (a >= 1e9) return s + f(a / 1e9) + (en ? "B" : NB + "tỷ");
  if (a >= 1e6) return s + f(a / 1e6) + (en ? "M" : "tr");
  if (a >= 1e3) return s + Math.round(a / 1e3) + "k";
  return s + a;
}

const SIZES = {
  xl: ["var(--type-display-xl)", "var(--ls-display-xl)"],
  l: ["var(--type-display-l)", "var(--ls-display-l)"],
  m: ["var(--type-display-m)", "var(--ls-display-m)"],
  s: ["var(--type-display-s)", "var(--ls-display-s)"],
  "mono-l": ["var(--type-mono-l)", "0"],
  mono: ["var(--type-mono-amount)", "0"],
  "mono-small": ["var(--type-mono-small)", "0"],
};
const isDigit = (c) => c >= "0" && c <= "9";

/** Odometer: each changed digit rolls in steps(6) — up when the value increases, down when it decreases. Tabular figures keep columns still. */
function Odometer({ text, dir, version }) {
  const chars = text.split("");
  const out = [];
  let run = "", runKey = null;
  const flush = () => { if (run) out.push(<span key={"s" + runKey} style={{ whiteSpace: "pre" }}>{run}</span>); run = ""; runKey = null; };
  chars.forEach((c, i) => {
    const fromRight = chars.length - 1 - i;
    const roll = version.changed[fromRight];
    if (!roll) { if (runKey == null) runKey = fromRight; run += c; return; }
    flush();
    const stack = dir > 0 ? [roll, c] : [c, roll];
    out.push(
      <span key={"r" + fromRight + "-" + version.n} style={{ position: "relative", display: "inline-block", overflow: "hidden", whiteSpace: "pre", verticalAlign: "top" }}>
        <span style={{ visibility: "hidden" }}>{c}</span>
        <span aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, height: "200%", display: "flex", flexDirection: "column", animation: (dir > 0 ? "mn-roll-up" : "mn-roll-down") + " var(--step-digital) var(--step-6) " + fromRight * 25 + "ms both" }}>
          <span style={{ height: "50%" }}>{stack[0]}</span><span style={{ height: "50%" }}>{stack[1]}</span>
        </span>
      </span>
    );
  });
  flush();
  return out;
}

const DECODE_KEY = "mn-decode-day";
/** Pixel decode (first open of the day): glyphs scramble, then settle left → right in 10 steps. */
function useDecode(text, on) {
  const [out, setOut] = useState(null);
  useEffect(() => {
    if (!on || window.__MONSEY_STILL) return;
    const today = new Date().toDateString();
    try { if (localStorage.getItem(DECODE_KEY) === today && on !== "always") return; localStorage.setItem(DECODE_KEY, today); } catch (e) {}
    if (reduced()) return;
    let f = 0; const N = 10, L = text.length;
    const id = setInterval(() => {
      f++;
      if (f > N) { clearInterval(id); setOut(null); return; }
      setOut(text.split("").map((c, i) => (isDigit(c) && f < 3 + (i / L) * (N - 3) ? String(Math.floor(Math.random() * 10)) : c)).join(""));
    }, 40);
    return () => clearInterval(id);
  }, [on]);
  return out;
}

/** Money figure. kind drives sign + weight (income bold "+", expense regular "−"); never color.
    animate → odometer roll on change. decode → pixel decode on first open of the day ("always" for demos). */
export function Amount({ value = 0, currency = "VND", kind, size = "mono", compact, hidden, animate, decode, align, bare, style }) {
  const k = kind || "neutral";
  const signed = k === "income" ? Math.abs(value) : k === "expense" ? -Math.abs(value) : value;
  let text = compact ? formatCompact(signed) : formatMoney(signed, currency, { sign: k === "income" || k === "expense" });
  if (bare) text = groupVN(value); /* digits only — caller renders sign and ₫ */
  if (hidden) text = currency === "VND" ? "•••••••" + NB + "₫" : "••••";
  const el = useRef(null);
  const prev = useRef({ text, value });
  const ver = useRef({ n: 0, changed: {}, dir: 1 });
  if (animate && !hidden && prev.current.text !== text) {
    const a = prev.current.text.split("").reverse(), b = text.split("").reverse();
    const changed = {};
    b.forEach((c, i) => { if (isDigit(c) && a[i] !== c) changed[i] = isDigit(a[i]) ? a[i] : " "; });
    ver.current = { n: ver.current.n + 1, changed, dir: Math.abs(value) >= Math.abs(prev.current.value) ? 1 : -1 };
    prev.current = { text, value };
  } else if (prev.current.text !== text) { prev.current = { text, value }; ver.current = { ...ver.current, changed: {} }; }
  const decoded = useDecode(text, !hidden && decode);
  const [font, ls] = SIZES[size] || SIZES.mono;
  const isDisplay = ["xl", "l", "m", "s"].includes(size);
  const weight = isDisplay ? undefined : k === "income" ? "var(--weight-income)" : k === "expense" ? "var(--weight-expense)" : undefined;
  const rm = el.current ? reduced(el.current) : false;
  const body = decoded || (animate && !hidden && !rm ? <Odometer text={text} dir={ver.current.dir} version={ver.current} /> : text);
  return (
    <span ref={el} aria-label={hidden ? "Số tiền đã ẩn" : animate ? text : undefined} style={{ font, letterSpacing: ls, fontWeight: weight, fontVariantNumeric: "var(--numeric)", whiteSpace: "nowrap", textAlign: align, color: hidden ? "inherit" : k === "income" ? "var(--positive-text)" : k === "transfer" ? "var(--info-text)" : k === "neutral" && value < 0 ? "var(--negative-text)" : "inherit", ...style }}>{body}</span>
  );
}
