import React from "react";
import { BalanceHeader } from "../../components/money/BalanceHeader.jsx";
import { TransactionList } from "../../components/money/TransactionList.jsx";
import { InsightCard } from "../../components/ai/InsightCard.jsx";
import { AIInputBar } from "../../components/ai/AIInputBar.jsx";
import { IconButton } from "../../components/core/IconButton.jsx";
import { OfflineBanner } from "../../components/feedback/OfflineBanner.jsx";
import { groupTotal } from "./data.js";

export function Home({ balance, groups, hidden, setHidden, ai, setAi, onSubmit, offline }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 52, padding: "0 4px 0 16px", flex: "none" }}>
        <span style={{ font: "400 24px/28px var(--font-pixel)" }}>monsey</span>
        <IconButton icon="notification" label="Thông báo" />
      </div>
      {offline && <OfflineBanner pending={1} />}
      <div style={{ flex: 1, overflowY: "auto", scrollbarWidth: "none" }}>
        <BalanceHeader balance={balance} income={18500000} expense={5636000 + (12864000 - balance)} hidden={hidden} onToggleHidden={() => setHidden(!hidden)} onPrev={() => {}} />
        <div style={{ padding: "0 16px 16px" }}>
          <InsightCard title="Ăn uống tuần này cao hơn 32%" action="Xem báo cáo">Chủ yếu từ 6 lần đặt đồ ăn sau 21:00.</InsightCard>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 16px" }}>
          <span style={{ font: "var(--type-headline)" }}>Gần đây</span>
          <a href="#" style={{ font: "var(--type-label)" }}>Xem tất cả</a>
        </div>
        <TransactionList groups={groups.map((g) => ({ ...g, total: groupTotal(g) }))} swipeable />
        <div style={{ height: 16 }} />
      </div>
      <div style={{ padding: "8px 16px", background: "var(--bg-primary)", borderTop: "var(--border-1) solid var(--border-default)", flex: "none" }}>
        <AIInputBar state={ai.state} value={ai.text} onChange={(t) => setAi({ ...ai, text: t })} transcript={ai.transcript}
          onSubmit={onSubmit} onMic={() => setAi({ state: "listening", text: "" })} onStop={() => onSubmit("cà phê 45k với Lan sáng nay", true)}
          onCamera={() => onSubmit("Hoá đơn WinMart", false, "receipt")} />
      </div>
    </>
  );
}
