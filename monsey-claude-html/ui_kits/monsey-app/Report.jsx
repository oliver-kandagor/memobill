import React, { useState } from "react";
import { TopAppBar } from "../../components/navigation/TopAppBar.jsx";
import { IconButton } from "../../components/core/IconButton.jsx";
import { SegmentedControl } from "../../components/core/SegmentedControl.jsx";
import { Tabs } from "../../components/core/Tabs.jsx";
import { Amount } from "../../components/money/Amount.jsx";
import { StatCard } from "../../components/money/StatCard.jsx";
import { BarChart } from "../../components/dataviz/BarChart.jsx";
import { LineChart } from "../../components/dataviz/LineChart.jsx";
import { BudgetBar } from "../../components/dataviz/BudgetBar.jsx";
import { ProgressRing } from "../../components/dataviz/ProgressRing.jsx";
import { RecapCard } from "../../components/ai/RecapCard.jsx";

const MONTHS = [["T5", 9.2e6], ["T6", 11.4e6], ["T7", 8.7e6], ["T8", 10.1e6], ["T9", 12.9e6], ["T10", 5.6e6]].map(([label, value]) => ({ label, value }));
const A = [0, .3, .9, 1.4, 2.1, 2.6, 3.4, 4.1, 4.6, 5.6].map((x) => x * 1e6), B = [0, .5, 1.2, 2.2, 3.0, 4.1, 5.0, 6.2, 7.4, 8.1].map((x) => x * 1e6);
const DAYS = [["T2", 120000], ["T3", 310000], ["T4", 90000], ["T5", 240000], ["T6", 420000], ["T7", 80000], ["CN", 50000]].map(([label, value]) => ({ label, value }));

export function Report() {
  const [p, setP] = useState("Tháng");
  const [tab, setTab] = useState("exp");
  const [hi, setHi] = useState(5);
  return (
    <div style={{ flex: 1, overflowY: "auto", scrollbarWidth: "none" }}>
      <TopAppBar variant="large" title="Báo cáo" subtitle="Tháng 10, 2026 · đến 14/10" divider={false} actions={<IconButton icon="calendar" label="Chọn kỳ" />} />
      <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 20 }}>
        <SegmentedControl options={["Tuần", "Tháng", "Năm"]} value={p} onChange={setP} />
        <Tabs tabs={[{ value: "exp", label: "Chi tiêu" }, { value: "inc", label: "Thu nhập" }]} value={tab} onChange={setTab} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>{tab === "exp" ? "Tổng chi " + MONTHS[hi].label : "Tổng thu"}</span>
          <Amount value={tab === "exp" ? MONTHS[hi].value : 18500000} size="l" animate />
        </div>
        <BarChart data={MONTHS} highlight={hi} onSelect={setHi} height={140} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <StatCard label="Chi TB / ngày" value={<Amount value={400000} />} delta="−8% so với T9" trend="down" />
          <StatCard inverse label="Tiết kiệm" value={<Amount value={7228000} />} delta="+12% so với T9" trend="up" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ font: "var(--type-headline)" }}>Chi tiêu tích luỹ</span>
          <LineChart series={[A, B]} names={["Tháng 10", "Tháng 9"]} labels={["01", "08", "15", "22", "31"]} height={120} width={358} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <span style={{ font: "var(--type-headline)" }}>Ngân sách</span>
          <BudgetBar label="Ăn uống" spent={2340000} limit={3000000} projected={2900000} />
          <BudgetBar label="Mua sắm" spent={1620000} limit={1500000} />
          <BudgetBar label="Di chuyển" spent={540000} limit={1200000} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, border: "var(--border-1) solid var(--border-default)", padding: 16 }}>
          <ProgressRing value={0.64} size={96} />
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span style={{ font: "var(--type-headline)" }}>Quỹ du lịch Đà Lạt</span>
            <span style={{ font: "var(--type-mono-small)", color: "var(--text-secondary)" }}>6.400.000 / 10.000.000 ₫</span>
            <span style={{ font: "var(--type-body-small)", color: "var(--text-secondary)" }}>Còn 2 tháng · cần 1,8tr/tháng</span>
          </div>
        </div>
        <RecapCard total={1310000} days={DAYS} note="Ít hơn tuần trước 18%. Thứ Sáu là ngày chi nhiều nhất." top={[{ category: "food", value: 540000, pct: 41 }, { category: "transport", value: 310000, pct: 24 }, { category: "shopping", value: 220000, pct: 17 }]} />
        <div style={{ height: 16 }} />
      </div>
    </div>
  );
}
