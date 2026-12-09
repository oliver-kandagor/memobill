import React, { useEffect, useRef, useState } from "react";

/* Mon — Monsey's pixel sprite. 16×14 body on a 20×18 canvas (body offset 2,3). Ink body, features cut out in the background colour. */
const BODY = [
  "..##........##..",
  ".####......####.",
  ".#####....#####.",
  ".##############.",
  "################",
  "################",
  "################",
  "################",
  "################",
  "################",
  "################",
  "################",
  ".##############.",
  "..############..",
];
const R = (x, y, w = 1, h = 1) => [x, y, w, h];
const FACES = {
  idle: { eyes: [R(4, 6, 2, 3), R(10, 6, 2, 3)], mouth: [R(7, 10, 2, 1)] },
  listening: { eyes: [R(4, 5, 2, 3), R(10, 5, 2, 3)], mouth: [R(7, 10, 2, 2)] },
  thinking: { eyes: [R(5, 6, 2, 2), R(11, 6, 2, 2)], mouth: [R(6, 10, 3, 1)] },
  happy: { eyes: [R(3, 8), R(4, 7, 2, 1), R(6, 8), R(9, 8), R(10, 7, 2, 1), R(12, 8)], mouth: [R(5, 10), R(10, 10), R(6, 11, 4, 1)] },
  worried: { eyes: [R(4, 7, 2, 2), R(10, 7, 2, 2), R(3, 5, 2, 1), R(5, 4, 1, 1), R(11, 5, 2, 1), R(10, 4, 1, 1)], mouth: [R(6, 11), R(7, 10, 2, 1), R(9, 11)] },
};
const POSE = {
  idle: "translateY(0)", listening: "translateY(-1px)", thinking: "rotate(-4deg)", happy: "translateY(-1.5px)", worried: "translateY(1px) scale(.97)",
};
const rects = (list, fill, key) => list.map(([x, y, w, h], i) => React.createElement("rect", { key: key + i, x: x + 2, y: y + 3, width: w, height: h + (key === "b" ? 0.15 : 0), fill }));

/** Mon sprite. state: idle · listening · thinking · happy · worried.
    Motion: idle blinks at random 2–6s intervals (2-step squash, 120ms). State changes cross-fade the face (150ms) and spring the pose (spring/smooth);
    happy pops on spring/bouncy. Extras step in pixels: listening bars, thinking dots, happy sparkles. Haptic: none (decorative). */
/* Pro identity: pixel glasses, cut out in the background colour around both eyes, with arms to the body edge. */
const GLASSES = (() => { const o = []; [[2, 4], [8, 4]].forEach(([x, y]) => { o.push(R(x, y, 6, 1), R(x, y + 5, 6, 1), R(x, y + 1, 1, 4), R(x + 5, y + 1, 1, 4)); }); o.push(R(0, 6, 2, 1), R(14, 6, 2, 1)); return o; })();
export function Mon({ state = "idle", size = 48, blink = true, glasses, title, style }) {
  const [shut, setShut] = useState(false);
  const [pop, setPop] = useState(0);
  const prev = useRef(state);
  useEffect(() => {
    if (!blink || state === "happy" || window.__MONSEY_STILL) return;
    let t;
    const loop = () => { t = setTimeout(() => { setShut(true); setTimeout(() => setShut(false), 120); if (Math.random() < 0.25) setTimeout(() => { setShut(true); setTimeout(() => setShut(false), 110); }, 260); loop(); }, 2000 + Math.random() * 4000); };
    loop();
    return () => clearTimeout(t);
  }, [blink, state]);
  useEffect(() => { if (prev.current !== state) { prev.current = state; setPop((p) => p + 1); } }, [state]);
  const ink = "var(--text-primary)", hole = "var(--bg-primary)";
  const body = [];
  BODY.forEach((row, y) => { let x = 0; while (x < row.length) { if (row[x] === "#") { let w = 1; while (row[x + w] === "#") w++; body.push(R(x, y, w, 1)); x += w; } else x++; } });
  const layer = (s) => {
    const f = FACES[s];
    return React.createElement("g", { key: s, style: { opacity: s === state ? 1 : 0, transition: "opacity 150ms var(--ease-fade)" } },
      React.createElement("g", { style: { transformBox: "fill-box", transformOrigin: "center", transform: shut && s !== "happy" ? "scaleY(.15)" : "scaleY(1)", transition: "transform 60ms steps(2, end)" } }, rects(f.eyes, hole, s + "e")),
      rects(f.mouth, hole, s + "m"));
  };
  const extra = {
    listening: [R(18, 8, 1, 3), R(19, 7, 1, 5)].map((r, i) => React.createElement("rect", { key: "l" + i, x: r[0], y: r[1], width: r[2], height: r[3], fill: ink, style: { animation: "mn-loader 600ms steps(2, end) " + i * 150 + "ms infinite" } })),
    thinking: [16, 18].map((x, i) => React.createElement("rect", { key: "t" + i, x, y: 0, width: 1, height: 1, fill: ink, style: { animation: "mn-loader 900ms steps(3, end) " + i * 300 + "ms infinite" } })),
    happy: [R(0, 1), R(1, 0), R(1, 2), R(2, 1), R(18, 2)].map((r, i) => React.createElement("rect", { key: "h" + i, x: r[0], y: r[1], width: 1, height: 1, fill: ink, style: { animation: "mn-step-in 300ms steps(3, end) " + i * 40 + "ms both" } })),
    worried: [React.createElement("rect", { key: "w", x: 17, y: 2, width: 1, height: 2, fill: ink, style: { animation: "mn-step-in 250ms steps(2, end) both" } })],
  }[state];
  return (
    <span role="img" aria-label={title || "Mon · " + state} style={{ display: "inline-flex", width: size, height: size * 0.9, flex: "none", ...style }}>
      <span style={{ display: "inline-flex", width: "100%", height: "100%", transform: POSE[state] || "none", transition: "transform var(--spring-smooth-dur) var(--spring-smooth)" }}>
      <span key={pop} style={{ display: "inline-flex", width: "100%", height: "100%", animation: state === "happy" && pop ? "mn-bounce-beat var(--spring-bouncy-dur) var(--spring-bouncy)" : state === "idle" && !window.__MONSEY_STILL ? "mn-bob 2400ms steps(4, end) infinite" : "none" }}>
        {React.createElement("svg", { viewBox: "0 0 20 18", width: "100%", height: "100%", style: { display: "block", shapeRendering: "crispEdges", overflow: "visible" }, "aria-hidden": true },
          rects(body, ink, "b"), Object.keys(FACES).map(layer), glasses ? rects(GLASSES, hole, "g") : null, extra)}
      </span>
      </span>
    </span>
  );
}
