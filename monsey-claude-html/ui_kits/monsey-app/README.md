# Monsey app — UI kit

Click-through recreation of the three proof screens, built only from `components/`.

- **Home** — BalanceHeader, InsightCard, grouped TransactionList (swipe rows left), AIInputBar docked above TabBar.
  Mic → listening → (tap ✓) processing → AI entry. Camera → multi-item receipt. Type "grab 85k" + Enter → uncertain variant.
- **AI entry** — ChatBubbles + AIConfirmCard. Tap amount to edit inline; tap Danh mục / Ví / Ngày rows for bottom-sheet pickers. "Nhập tay" = AmountField + Keypad. Lưu returns Home with ticking balance + toast.
- **Report** — SegmentedControl, Tabs, BarChart (tap bars), StatCards, LineChart, BudgetBars, ProgressRing, RecapCard.
- **Tài khoản** — PaywallCard, theme toggle (true inversion), offline simulation, destructive Dialog, ConsentSheet.

Files: `App.jsx` (state + routing), `Home.jsx`, `AIEntry.jsx`, `Report.jsx`, `Account.jsx`, `PhoneFrame.jsx`, `data.js` (sample data + toy parser standing in for the AI).
