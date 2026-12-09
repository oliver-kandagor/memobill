import React, { useEffect, useRef, useState } from "react";
import { Mon } from "../../components/ai/Mon.jsx";
import { Icon } from "../../components/core/Icon.jsx";
import { CategoryIcon } from "../../components/core/CategoryIcon.jsx";
import { haptic, reduced, relRect } from "../../components/core/motion.js";
import { L } from "./i18n/i18n.js";

/* Onboarding — one continuous story in 3 scenes. Mon stays anchored at the scene centre; only props change.
   Pixels, digits, receipt lines and blocks move in steps (time is quantised); Mon's body moves on springs.
   Auto-advance 4.2s · tap = next · swipe right = back. Reduce Motion: each scene's final frame, fades only.
   params.scene + params.t freeze a frame (for the overview). */
const DUR = 4200;
const COPY = () => [
  [L("Nói là ghi.", "Just say it."), L("Không cần gõ. Monsey tự hiểu số tiền và danh mục.", "No typing. Monsey gets the amount and category.")],
  [L("Khoan, có nên mua?", "Wait, worth it?"), L("Thấy giá trị thật của món đồ trước khi tiêu.", "See what it really costs before you buy.")],
  [L("Xây tháp, từng khối một.", "Build your tower, block by block."), L("Mỗi đồng để dành đều có chỗ của nó.", "Every bit you save has a place.")],
];
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const prog = (t, a, d) => cl((t - a) / d);
const st = (p, n) => Math.floor(cl(p) * n) / n;
const lerp = (a, b, p) => a + (b - a) * p;

function Pix({ rows, px = 6, fill = "var(--text-primary)", style }) {
  const rects = [];
  rows.forEach((r, y) => { let x = 0; while (x < r.length) { if (r[x] === "#") { let w = 1; while (r[x + w] === "#") w++; rects.push(<rect key={x + "-" + y} x={x} y={y} width={w} height={1} fill={fill} />); x += w; } else x++; } });
  return <svg viewBox={"0 0 " + rows[0].length + " " + rows.length} width={rows[0].length * px} height={rows.length * px} style={{ display: "block", shapeRendering: "crispEdges", ...style }} aria-hidden="true">{rects}</svg>;
}
const SNEAKER = ["......###.....", ".....#####....", "....######....", "#.#########...", "#############.", "##############", ".############."];
const HOURGLASS = ["#######", ".#####.", "..###..", "...#...", "..#.#..", ".#.#.#.", "#######"];
const At = ({ x, y, z, children, style }) => <div style={{ position: "absolute", left: 0, top: 0, zIndex: z, transform: "translate(" + x + "px," + y + "px) translate(-50%,-50%)", ...style }}>{children}</div>;
const Step = ({ children, d = 160 }) => <div style={{ animation: "mn-step-in " + d + "ms steps(3, end) both" }}>{children}</div>;

/* ── Scene 1 · Ghi bằng lời ─────────────────────────────── */
function SceneVoice({ t }) {
  const text = L("cà phê 35k", "coffee 35k");
  const n = Math.floor(st(prog(t, 300, 1000), text.length) * text.length);
  const talking = t < 1400;
  const paper = st(prog(t, 1500, 600), 6);
  return <>
    <At x={84} y={-6}>
      <div style={{ display: "flex", alignItems: "center", gap: 3, height: 40 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} style={{ width: 4, height: talking ? 4 + ((i * 3 + Math.floor(t / 110)) % 5) * 7 : 4, background: "var(--text-primary)" }} />)}
      </div>
    </At>
    {t >= 250 && <At x={96} y={-98}>
      <div style={{ position: "relative", padding: "8px 12px", border: "2px solid var(--text-primary)", background: "var(--bg-primary)", font: "500 16px/20px var(--font-mono)", whiteSpace: "nowrap", minWidth: 24 }}>
        {text.slice(0, n)}{n < text.length && <span style={{ display: "inline-block", width: 8, height: 16, verticalAlign: -2, marginLeft: 1, background: "var(--text-primary)", opacity: Math.floor(t / 250) % 2 }} />}
        <span style={{ position: "absolute", left: 10, bottom: -8, width: 6, height: 6, background: "var(--text-primary)" }} />
        <span style={{ position: "absolute", left: 4, bottom: -14, width: 6, height: 6, background: "var(--text-primary)" }} />
      </div>
    </At>}
    {t >= 1500 && <At x={0} y={142}>
      <div style={{ width: 236, height: 104 * paper, overflow: "hidden" }}>
        <div style={{ width: 236, padding: "12px 16px 14px", boxSizing: "border-box", background: "var(--bg-primary)", boxShadow: "0 0 0 1px var(--border-default), var(--shadow-card, 0 8px 20px rgba(0,0,0,.08))", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", font: "var(--type-mono-small)", color: "var(--text-secondary)", borderBottom: "1px dashed var(--border-control)", paddingBottom: 6 }}><span>MONSEY</span><span>08:42</span></div>
          {t >= 1800 && <Step><span style={{ font: "500 22px/26px var(--font-mono)" }}>{L("−35.000 ₫", "−35,000 ₫")}</span></Step>}
          {t >= 2200 && <Step><span style={{ display: "flex", alignItems: "center", gap: 8, font: "500 15px/20px var(--font-sans)" }}><CategoryIcon category="food" size={24} />{L("Ăn uống", "Food")}</span></Step>}
        </div>
      </div>
    </At>}
  </>;
}
/* ── Scene 2 · Hỏi trước khi mua ────────────────────────── */
function SceneBuy({ t }) {
  const fp = st(prog(t, 1100, 240), 6);
  const out = st(prog(t, 2900, 400), 5);
  const sx = 100 + out * 140;
  const secs = 48 * 3600 - Math.max(0, Math.floor((t - 2000) / 90));
  const hh = String(Math.floor(secs / 3600)).padStart(2, "0"), mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  const cp = st(prog(t, 3250, 450), 8);
  const landed = t >= 3700;
  return <>
    <At x={sx} y={30} style={{ opacity: 1 - out }}><Pix rows={SNEAKER} px={6} /></At>
    <At x={sx - 6} y={-74} style={{ opacity: 1 - out }}>
      {/* Stepped card flip: scaleY 1 → 0 → 1, face swaps at the midpoint (pixel core). */}
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", minWidth: 136, padding: "0 10px", height: 36, boxSizing: "border-box", transform: "scaleY(" + Math.abs(1 - 2 * fp) + ")", background: fp >= 0.5 ? "var(--bg-inverse)" : "var(--bg-primary)", color: fp >= 0.5 ? "var(--text-inverse)" : "var(--text-primary)", border: "2px solid var(--text-primary)", font: "500 14px/18px var(--font-mono)", whiteSpace: "nowrap" }}>{fp >= 0.5 ? L("= 8 giờ làm việc", "= 8 hours of work") : L("1.200.000 ₫", "1,200,000 ₫")}</span>
    </At>
    {t >= 1700 && <At x={-114} y={24}><Step>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <Pix rows={HOURGLASS} px={6} />
        <span style={{ display: "flex", alignItems: "center", gap: 6, font: "500 14px/18px var(--font-mono)" }}><span style={{ width: 6, height: 6, background: "var(--warning-signal)", opacity: Math.floor(t / 400) % 2 ? 0.15 : 1 }} />{hh}:{mm}:{ss}</span>
      </div>
    </Step></At>}
    <At x={-108} y={-112}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, opacity: t >= 2900 ? 1 : 0.35, transition: "opacity 200ms steps(3, end)" }}>
        <span style={{ width: 40, height: 40, borderRadius: 9999, display: "inline-flex", alignItems: "center", justifyContent: "center", background: landed ? "var(--positive-fill)" : "var(--bg-secondary)", color: landed ? "var(--positive-on)" : "var(--text-primary)", transition: "background 120ms steps(2, end)" }}><Icon name="bullseye-arrow" size={22} /></span>
        {landed && <span style={{ font: "600 16px/20px var(--font-mono)", color: "var(--positive-text)", animation: "mn-pop var(--spring-bouncy-dur) var(--spring-bouncy) both" }}>{L("+1,2tr", "+1.2M")}</span>}
      </div>
    </At>
    {t >= 3250 && !landed && <At x={lerp(104, -122, cp)} y={lerp(10, -112, cp) - Math.sin(Math.PI * cp) * 60} z={3}>
      <span style={{ display: "block", width: 14, height: 14, background: "var(--warning-signal)", boxShadow: "inset 0 0 0 2px var(--text-primary)" }} />
    </At>}
  </>;
}
/* ── Scene 3 · Tháp tài sản ───────────────────────── */
const ROWS = [6, 4, 2];
const BLOCKS = [];
{ let i = 0; ROWS.forEach((n, r) => { for (let c = 0; c < n; c++) BLOCKS.push({ r, x: (c - (n - 1) / 2) * 24, land: 250 + i++ * 200 }); }); }
const TIER_DONE = ROWS.map((_, r) => Math.max(...BLOCKS.filter((b) => b.r === r).map((b) => b.land)));
const G = 119;
export const towerTiers = (t) => TIER_DONE.filter((x) => x <= t).length;
function SceneTower({ t }) {
  const flash = t >= 2500 && t < 3100 && Math.floor((t - 2500) / 150) % 2 === 0;
  return <>
    <At x={0} y={G + 3}><span style={{ display: "block", width: 200, height: 2, background: "var(--border-control)" }} /></At>
    {BLOCKS.map((b, i) => {
      if (t < b.land - 320) return null;
      const p = st(prog(t, b.land - 320, 320), 5);
      const y = G - 12 - b.r * 24 - (1 - p) * 280;
      const top = b.r === 2;
      return <At key={i} x={b.x} y={y} z={1}><span style={{ display: "block", width: 22, height: 22, boxSizing: "border-box", background: top && flash ? "var(--positive-signal)" : i % 2 ? "var(--text-primary)" : "var(--bg-primary)", boxShadow: "inset 0 0 0 2px " + (top && flash ? "var(--positive-signal)" : "var(--text-primary)") }} /></At>;
    })}
    {t >= 2550 && Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2, d = st(prog(t, 2550, 700), 6) * (70 + (i % 3) * 22);
      const fall = st(prog(t, 2900, 900), 6) * 50;
      return <At key={"c" + i} x={Math.round(Math.cos(a) * d / 4) * 4} y={G - 72 + Math.round((Math.sin(a) * d * 0.8 + fall) / 4) * 4} z={1} style={{ opacity: 1 - st(prog(t, 3500, 500), 4) }}><span style={{ display: "block", width: 6, height: 6, background: "var(--positive-signal)" }} /></At>;
    })}
  </>;
}
const EVENTS = [
  [[1800, "selection", "Receipt line"], [2200, "selection", "Receipt line"]],
  [[1100, "selection", "Price → giờ làm"], [3700, "success", "+1,2tr vào mục tiêu"]],
  [...BLOCKS.map((b) => [b.land, "selection", "Block"]), [TIER_DONE[2], "success", "Tier filled"]],
];
function monPose(s, t) {
  if (s === 0) return { state: t < 2600 ? "listening" : "happy", x: 0, y: 0, r: t < 2600 && Math.floor(t / 700) % 3 === 0 ? 4 : 0 };
  if (s === 1) return { state: t < 2800 ? "thinking" : "worried", x: t >= 2800 && t < 3200 ? 14 : 0, y: 0, r: t < 2800 ? 8 : -4 };
  return { state: t < 2500 ? "idle" : "happy", x: 0, y: 72 - towerTiers(t) * 24 - (t >= 2500 && t < 2800 ? 18 : 0), r: 0 };
}

export function Onboarding({ nav, params = {} }) {
  const frozen = params.scene != null;
  const [s, setS] = useState(frozen ? params.scene : 0);
  const [t, setT] = useState(frozen ? params.t || 0 : 0);
  const [rm, setRm] = useState(false);
  const root = useRef(null), mon = useRef(null), prevT = useRef(0), down = useRef(null);
  useEffect(() => { setRm(reduced(root.current)); }, []);
  useEffect(() => {
    if (frozen) return;
    let last = performance.now();
    const id = setInterval(() => { const now = performance.now(); setT((x) => x + (now - last)); last = now; }, 50);
    return () => clearInterval(id);
  }, [frozen]);
  useEffect(() => { if (!frozen && t >= DUR && s < 2) { setS(s + 1); setT(0); prevT.current = 0; } }, [t]);
  useEffect(() => {
    if (frozen || rm) return;
    EVENTS[s].forEach(([at, kind, label]) => { if (prevT.current < at && t >= at) haptic(kind, label); });
    prevT.current = t;
  }, [t]);
  const go = (n) => { if (n < 0 || n > 2) return; haptic("selection", "Story"); setS(n); setT(0); prevT.current = 0; };
  const tt = rm && !frozen ? DUR : Math.min(t, DUR);
  const pose = monPose(s, tt);
  /* Get started: Mon shrinks and flies to its spot on Quick setup (first-run flow — not the real Log screen). */
  const start = () => {
    haptic("medium", "Bắt đầu");
    const el = mon.current, frame = el && el.closest("[data-mn-frame]");
    if (el && frame && !rm) {
      const r = relRect(el), ov = frame.querySelector("[data-mn-overlay]");
      const clone = el.cloneNode(true);
      Object.assign(clone.style, { position: "absolute", left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px", transform: "none", transition: "none", transformOrigin: "0 0", zIndex: 60, pointerEvents: "none", color: "var(--text-primary)" });
      ov.appendChild(clone);
      const ease = getComputedStyle(frame).getPropertyValue("--spring-smooth").trim() || "ease-out";
      clone.animate([{ transform: "scale(1)" }, { transform: "translate(" + r.w * 0.2 + "px," + r.h * 0.2 + "px) scale(.6)" }], { duration: 220, easing: ease, fill: "forwards" });
      setTimeout(() => {
        const tg = frame.querySelector("[data-mn-mon-target]");
        if (!tg) { clone.remove(); return; }
        const b = relRect(tg);
        tg.style.opacity = "0";
        const a = clone.animate([{ transform: "translate(" + r.w * 0.2 + "px," + r.h * 0.2 + "px) scale(.6)" }, { transform: "translate(" + (b.x - r.x) + "px," + (b.y - r.y) + "px) scale(" + b.w / r.w + ")" }], { duration: 480, easing: ease, fill: "forwards" });
        a.onfinish = () => { tg.style.opacity = ""; clone.remove(); haptic("light", "Mon arrived · listening"); };
      }, 430);
    }
    nav.reset("firstRun");
  };
  const Scene = [SceneVoice, SceneBuy, SceneTower][s];
  return (
    <div ref={root} style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column", background: "var(--bg-primary)", color: "var(--text-primary)", transition: "background-color 350ms var(--ease-fade), color 350ms var(--ease-fade)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 48, padding: "0 20px", flex: "none" }}>
        <span style={{ font: "400 20px/1 var(--font-pixel)" }}>monsey</span>
      </div>
      <div role="progressbar" aria-label={"Cảnh " + (s + 1) + " / 3"} aria-valuemin={1} aria-valuemax={3} aria-valuenow={s + 1} style={{ display: "flex", gap: 4, padding: "0 20px", flex: "none" }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: "var(--bg-tertiary)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", background: "var(--text-primary)", width: (i < s ? 100 : i === s ? (tt / DUR) * 100 : 0) + "%" }} /></span>)}
      </div>
      <div role="button" tabIndex={0} aria-label="Chạm để xem tiếp" onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === " ") go(s + 1); if (e.key === "ArrowLeft") go(s - 1); }}
        onPointerDown={(e) => { down.current = e.clientX; }}
        onPointerUp={(e) => { if (down.current == null) return; const dx = e.clientX - down.current; down.current = null; if (dx > 40) go(s - 1); else if (dx < -40 || Math.abs(dx) < 10) go(s + 1); }}
        style={{ position: "relative", height: 420, flex: "none", overflow: "hidden", touchAction: "pan-y", cursor: "pointer", outline: "none" }}>
        <div style={{ position: "absolute", left: "50%", top: 196, width: 0, height: 0 }}>
          <div key={s} style={{ animation: "mn-fade-in 250ms var(--ease-fade) both" }}><Scene t={tt} /></div>
          <div ref={mon} style={{ position: "absolute", left: 0, top: 0, zIndex: 2, transform: "translate(-50%,-50%) translate(" + pose.x + "px," + pose.y + "px) rotate(" + pose.r + "deg)", transition: "transform var(--spring-smooth-dur) var(--spring-smooth)" }}>
            <Mon state={pose.state} size={104} />
          </div>
        </div>
      </div>
      <div key={"c" + s} style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 20px", animation: "mn-step-in 200ms steps(4, end) both" }}>
        <h1 style={{ margin: 0, font: "400 32px/1.12 var(--font-pixel)", letterSpacing: "-0.01em", textWrap: "balance" }}>{COPY()[s][0]}</h1>
        <p style={{ margin: 0, font: "400 16px/22px var(--font-sans)", color: "var(--text-secondary)", textWrap: "pretty" }}>{COPY()[s][1]}</p>
      </div>
      {/* CTAs pinned to the bottom; scenes animate above. "Bắt đầu" doubles as skip on every scene. */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 5, display: "flex", flexDirection: "column", alignItems: "stretch", gap: 4, padding: "0 20px 12px", background: "var(--bg-primary)", transition: "background-color 350ms var(--ease-fade)" }}>
        <button type="button" onClick={start} data-haptic="medium" style={{ minHeight: 56, padding: "8px 24px", borderRadius: 9999, border: "none", background: "var(--bg-inverse)", color: "var(--text-inverse)", font: "600 17px/22px var(--font-sans)", cursor: "pointer", textWrap: "balance" }}>{L("Bắt đầu", "Get started")}</button>
        <button type="button" onClick={() => nav.reset("login")} aria-label={L("Đã có tài khoản? Đăng nhập", "Have an account? Log in")} style={{ minHeight: 44, padding: "4px 0", border: "none", background: "none", color: "var(--text-secondary)", font: "400 15px/20px var(--font-sans)", cursor: "pointer", textWrap: "balance" }}>{L("Đã có tài khoản?", "Have an account?")} <span style={{ color: "var(--text-primary)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: 3 }}>{L("Đăng nhập", "Log in")}</span></button>
      </div>
    </div>
  );
}
