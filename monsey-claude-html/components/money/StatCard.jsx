import React from "react";
import { Icon } from "../core/Icon.jsx";

/** Bordered metric tile. inverse → black surface for the single most important stat. */
export function StatCard({ label, value, delta, trend, inverse, children, style }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", gap: 8, padding: 16, minWidth: 0, boxSizing: "border-box",
      border: "var(--border-1) solid " + (inverse ? "var(--bg-inverse)" : "var(--border-default)"),
      background: inverse ? "var(--bg-inverse)" : "var(--bg-primary)", color: inverse ? "var(--text-inverse)" : "var(--text-primary)", ...style,
    }}>
      <span style={{ font: "var(--type-body-small)", opacity: 1, color: "inherit" }}>{label}</span>
      <div style={{ font: "var(--type-mono-l)", fontVariantNumeric: "var(--numeric)" }}>{value}</div>
      {children}
      {delta && (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "var(--type-mono-small)" }}>
          {trend && <Icon name={trend === "up" ? "trending-up" : "trending-down"} />}{delta}
        </span>
      )}
    </div>
  );
}
