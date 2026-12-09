import React, { useState, useEffect } from "react";
import { PhoneFrame } from "./PhoneFrame.jsx";
import { Home } from "./Home.jsx";
import { AIEntry } from "./AIEntry.jsx";
import { Report } from "./Report.jsx";
import { Account } from "./Account.jsx";
import { TabBar } from "../../components/navigation/TabBar.jsx";
import { Toast } from "../../components/overlays/Toast.jsx";
import { TransactionList } from "../../components/money/TransactionList.jsx";
import { SearchField } from "../../components/forms/SearchField.jsx";
import { TopAppBar } from "../../components/navigation/TopAppBar.jsx";
import { formatMoney } from "../../components/money/Amount.jsx";
import { INITIAL_GROUPS, parse, groupTotal } from "./data.js";

export function App({ initialTab = "home", theme: theme0 = "light" }) {
  const [tab, setTab] = useState(initialTab);
  const [theme, setTheme] = useState(theme0);
  const [balance, setBalance] = useState(12864000);
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [hidden, setHidden] = useState(false);
  const [ai, setAi] = useState({ state: "idle", text: "" });
  const [entry, setEntry] = useState(null);
  const [toast, setToast] = useState(null);
  const [offline, setOffline] = useState(false);
  const [q, setQ] = useState("");
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(null), 4000); return () => clearTimeout(id); }, [toast]);

  const submit = (text, voice, source) => {
    setAi({ state: "processing", text, transcript: text });
    setTimeout(() => {
      setAi({ state: "idle", text: "" });
      if (source === "receipt") {
        setEntry({ text: "[Ảnh hoá đơn WinMart]", source: "receipt", items: [
          { title: "Sữa tươi", amount: 32000, category: "food", wallet: "Vietcombank", date: "14/10" },
          { title: "Bột giặt", amount: 129000, category: "shopping", wallet: "Vietcombank", date: "14/10" },
          { title: "Pin AA", amount: 45000, category: "other", wallet: "Vietcombank", date: "14/10" }] });
      } else {
        const r = parse(text);
        setEntry({ text, source: voice ? "voice" : "text", items: [r.tx], uncertain: r.uncertain });
      }
    }, 1200);
  };
  const save = (items) => {
    const g = [...groups];
    const rows = items.map((t) => ({ ...t, kind: t.kind || "expense", title: t.title || t.note, time: "08:43" }));
    g[0] = { ...g[0], items: [...rows, ...g[0].items] };
    setGroups(g);
    const delta = items.reduce((s, t) => s + (t.kind === "income" ? 1 : -1) * t.amount, 0);
    setBalance(balance + delta);
    setEntry(null); setTab("home");
    setToast("Đã lưu " + formatMoney(delta, "VND", { sign: true }));
  };

  let screen;
  if (entry) screen = <AIEntry entry={entry} onClose={() => setEntry(null)} onSave={save} />;
  else if (tab === "home") screen = <Home balance={balance} groups={groups} hidden={hidden} setHidden={setHidden} ai={ai} setAi={setAi} onSubmit={submit} offline={offline} />;
  else if (tab === "report") screen = <Report />;
  else if (tab === "me") screen = <Account theme={theme} setTheme={setTheme} offline={offline} setOffline={setOffline} />;
  else {
    const fg = groups.map((g) => ({ ...g, total: groupTotal(g), items: g.items.filter((t) => !q || JSON.stringify(t).toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.items.length);
    screen = <><TopAppBar variant="large" title="Giao dịch" divider={false} /><div style={{ padding: "0 16px 12px" }}><SearchField value={q} onChange={setQ} /></div><TransactionList groups={fg} swipeable maxHeight="100%" style={{ flex: 1 }} /></>;
  }
  return (
    <PhoneFrame theme={theme}>
      {screen}
      {toast && <div style={{ position: "absolute", left: 16, right: 16, bottom: entry ? 16 : 140, zIndex: 40 }}><Toast icon="check" message={toast} action="Hoàn tác" onAction={() => setToast(null)} /></div>}
      {!entry && <TabBar value={tab} onChange={setTab} />}
    </PhoneFrame>
  );
}
