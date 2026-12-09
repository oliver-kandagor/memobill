import React, { useEffect, useRef } from "react";
import { TransactionRow } from "./TransactionRow.jsx";
import { Amount } from "./Amount.jsx";
import { setShared, sharedRects } from "../core/motion.js";

/** Grouped list with sticky date headers (label + day net).
    Motion: first load staggers rows (translateY 8px + fade, 30ms apart, spring/smooth). A row with fresh:true expands in (pushes the list down)
    and flashes a positive tint; leaving:true collapses and flies it out. Selecting a row records shared-element rects for the detail screen. */
/** afterGroup(gi) → node rendered after day group gi; everyRows { n, max, render(k) } → node after every n rows (ads, at most max). */
export function TransactionList({ groups = [], swipeable, maxHeight, onSelect, onDelete, onHeader, hairlines = true, stagger = true, afterGroup, everyRows, style }) {
  const first = useRef(true);
  useEffect(() => { const id = setTimeout(() => { first.current = false; }, 50); return () => clearTimeout(id); }, []);
  let n = 0;
  return (
    <div style={{ maxHeight, overflowY: maxHeight ? "auto" : undefined, position: "relative", ...style }}>
      {groups.map((g, gi) => (
        <React.Fragment key={g.label || gi}>
        <section>
          <header role={onHeader ? "button" : undefined} onClick={onHeader ? () => onHeader(g) : undefined} style={{ position: "sticky", top: 0, zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: 36, padding: "0 20px 4px", marginTop: gi ? 20 : 0, background: "var(--bg-primary)", cursor: onHeader ? "pointer" : undefined }}>
            <span style={{ font: "500 13px/18px var(--font-sans)", color: "var(--text-secondary)" }}>{g.label}</span>
            {g.total != null && <Amount value={g.total} kind={g.total >= 0 ? "income" : "expense"} size="mono-small" animate style={{ color: "var(--text-secondary)" }} />}
          </header>
          {g.items.map((t, i) => {
            const k = n++;
            const enter = first.current && stagger && !t.fresh ? "mn-row-in var(--spring-smooth-dur) var(--spring-smooth) " + Math.min(k, 14) * 30 + "ms both" : t.fresh ? "mn-row-grow var(--spring-smooth-dur) var(--spring-smooth) both" : "none";
            return (
              <React.Fragment key={t.id || i}>
              <div style={{ display: "grid", gridTemplateRows: t.leaving ? "0fr" : "1fr", opacity: t.leaving ? 0 : 1, transform: t.leaving ? "translateX(calc(-48px * var(--mk)))" : "none", transition: "grid-template-rows var(--spring-smooth-dur) var(--spring-smooth), opacity 200ms var(--ease-fade), transform var(--spring-smooth-dur) var(--spring-smooth)", animation: enter }}>
                <div style={{ position: "relative", minHeight: 0, overflow: "hidden" }}>
                  {i > 0 && hairlines && <span aria-hidden="true" style={{ position: "absolute", top: 0, left: 70, right: 0, height: 1, background: "var(--border-subtle)", zIndex: 2, pointerEvents: "none" }} />}
                  <TransactionRow {...t} style={t.fresh ? { animation: "mn-row-flash 1400ms var(--ease-fade) both" } : undefined} swipeable={swipeable}
                    onDelete={onDelete ? () => onDelete(t) : undefined}
                    onClick={onSelect ? (e) => { const row = e.currentTarget.closest("[data-tx-row]"); if (row && t.id) setShared("tx:" + t.id, sharedRects(row)); onSelect(t); } : undefined} />
                </div>
              </div>
              {everyRows && (k + 1) % everyRows.n === 0 && (k + 1) / everyRows.n <= everyRows.max && <div style={{ padding: "12px 0" }}>{everyRows.render((k + 1) / everyRows.n - 1)}</div>}
              </React.Fragment>
            );
          })}
        </section>
        {afterGroup && afterGroup(gi)}
        </React.Fragment>
      ))}
    </div>
  );
}
