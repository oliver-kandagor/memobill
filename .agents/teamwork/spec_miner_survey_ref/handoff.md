# Specification Mining Handoff Report: Monsey Reference Survey

**Agent**: `teamwork_spec_miner`  
**Milestone**: Survey Phase — Reference Implementation Analysis  
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref`  
**Target Specification Document**: `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md`  
**Timestamp**: 2026-11-02T11:02:00Z  

---

## 1. Observation

Direct evidence extracted from codebase analysis of `/Users/kanda/Music/memobill/monsey-claude-html/`:

### A. Navigation & Screen Topology
- `ui_kits/monsey-full/Shell.jsx:34`:
  ```javascript
  const TABS = ["home", "analysis", "plan", "assets"];
  ```
  Defines 4 bottom tabs. Center floating button ⊕ triggers capture via `morph` transition (`Shell.jsx:224`):
  ```javascript
  <TabBar value={rootTab} onChange={onTab} onCenter={(el) => nav.morph("capture", { mode: "camera" }, el)} onVoice={(el) => nav.morph("capture", { mode: "ai", voice: true }, el)} />
  ```
- `Shell.jsx:37`:
  ```javascript
  /* Rule 6 — create/edit tasks open as sheets, never as pushes. */
  const SHEETS = ["manual", "walletNew", "budgetNew", "goalNew", "debtNew", "fixedAdd", "assetNew", "wallet"];
  ```
  Enforces modal bottom sheet presentation for all resource creation and modification flows.

### B. Financial Calculations & Rules
- `ui_kits/monsey-full/data.js:11-12`:
  ```javascript
  /* Cash flow — In = income · Out = expenses (own-wallet transfers excluded) · Net = In − Out · Savings rate = Net ÷ In.
     "Set aside" = transfers into Goals / Tower, shown separately (not part of Out). */
  ```
- `ui_kits/monsey-full/cashflow.jsx:9-12`:
  ```javascript
  export const cashflow = (cfg) => {
    const c = CASHFLOW[cfg && cfg.month === "neg" ? "neg" : "pos"];
    const net = c.in - c.out;
    return { ...c, net, rate: c.in ? net / c.in : 0, up: net >= c.prevNet, setTotal: c.setAside.reduce((s, x) => s + x[2], 0) };
  };
  ```
  Confirms that internal transfers between user's own accounts are strictly excluded from expenses/income.
- `components/planning/SafeToSpend.jsx:7-9`:
  ```javascript
  export function SafeToSpend({ amount = 0, spentToday = 0, daysLeft = 17, pool, onClick, size = "l", style }) {
    const daily = amount + spentToday;
    const n = 20, used = daily ? Math.min(n, Math.round((spentToday / daily) * n)) : 0;
    const over = amount < 0;
  ```
  Establishes the 20-block digital indicator for daily discretionary spending pacing, turning red with alert when `amount < 0`.
- `ui_kits/monsey-full/data.js:2`:
  ```javascript
  export const HOURLY = 105000;
  ```
  and `ui_kits/monsey-full/Start.jsx:125-126`:
  ```javascript
  formatMoney(Math.round(incNum / 176 / 1000) * 1000)
  // "Tính theo 176 giờ / tháng"
  ```
  Proves wage conversion logic: monthly income divided by 176 working hours per month.

### C. Data Models & Schemas
- `ui_kits/monsey-full/data.js:4-10`:
  ```javascript
  export const WALLETS = [
    { id: "cash", name: "Tiền mặt", type: "cash", balance: 1250000 },
    { id: "vcb", name: "Vietcombank", type: "bank", balance: 24300000, icon: "credit-card" },
    { id: "momo", name: "MoMo", type: "ewallet", balance: 860000, icon: "device-phone" },
    { id: "wise", name: "Wise", type: "bank", currency: "USD", balance: 320.4, icon: "credit-card" },
    { id: "visa", name: "Thẻ tín dụng VCB", type: "credit", balance: -2350000, icon: "credit-card" },
  ];
  ```
  Credit cards have negative balances and reduce total net worth (`Assets.jsx:32-40`).
- `components/wealth/WealthPyramid.jsx:4-5`:
  ```javascript
  const ROWS = 9;
  const TIER_ROWS = [[6, 7, 8], [3, 4, 5], [0, 1, 2]]; // bottom → top
  ```
  Constructs an 81-block pyramid in 9 rows across 3 tiers: Tier 0 (Emergency, 45 blocks), Tier 1 (Accumulation, 27 blocks), Tier 2 (Growth, 9 blocks).

### D. Monetization & Freemium Rules
- `ui_kits/monsey-full/pro.jsx:10`:
  ```javascript
  export const FREE = { ai: 30, aiBonus: 5, ask: 5, askBonus: 3, wallets: 3, budgets: 2, goals: 1, wishlist: 3, historyMonths: 2 };
  ```
  Authoritative specification of Free tier limits.
- `ui_kits/monsey-full/Offers.jsx:10`:
  ```javascript
  export const PRICES = { year: 199000, month: 49000, life: 990000 };
  ```
  Yearly plan includes 14-day free trial.
- `ui_kits/monsey-full/Offers.jsx:83-89`:
  ```javascript
  const KEY = "mn-welcome-offer-ends";
  // Persistent 48-hour window stored in localStorage on first display
  ```
- `09-Free & Pro.dc.html:145-152`:
  Ad rules enforce native ad cards in browse feeds (max 1 per Home screen, 3 per ledger scroll) and strictly forbid ads during transaction logging, manual entry, sheets, or error screens.

### E. Brand Assets
- `memobills_logo.svg:1-35`:
  ```xml
  <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
    <rect width="1024" height="1024" rx="210" fill="#000000"/>
    <!-- Outer M silhouette in white -->
    <!-- Receipt body cut into M's center in black with 3 checklist items -->
  ```
  High-resolution squircle vector combining letter M and checklist receipt in black and white.

---

## 2. Logic Chain

1. **Architecture Derivation**:  
   From `Shell.jsx` and `00-Design System.dc.html`, the app is organized into 4 primary views (Home, Analysis, Plan, Assets) anchored by a floating center action button (⊕). Because `SHEETS` mandates bottom sheets for creation, the mobile Flutter implementation should use persistent `Scaffold` navigation with modal bottom sheets for CRUD interactions.

2. **Localization & Currency Derivation**:  
   Per `ORIGINAL_REQUEST.md` (R3), the VND currency model in `Amount.jsx` must be translated to KES with Kenyan conventions. VND uses dot separators (`12.864.000 ₫`) without decimals. Kenya Shillings use comma separators (`KES 12,864` or `KES 1,250.50`), and typical personal accounts map directly to M-Pesa, Cash, Bank Accounts (KCB/Equity), Saccos (Stima Sacco), and Fuliza overdraft.

3. **Calculation Consistency**:  
   From `cashflow.jsx` and `data.js`, Cash In equals gross income, Cash Out excludes transfers between own accounts, and Net Cash Flow equals In minus Out. Set Aside (contributions to Goals and the Wealth Pyramid) is recorded separately. This guarantees that moving KES 10,000 from M-Pesa to an MMF or Sacco does not falsely inflate expense metrics.

4. **Monetization Architecture**:  
   From `pro.jsx` and `Offers.jsx`, the application uses an ethical freemium model: Free users receive 30 AI transactions/month, 5 AI assistant queries, 3 accounts, 2 budgets, and 1 savings goal. Rewarded ads grant incremental allowances (+5 logs), while Pro removes all limits and ads. The paywall offers Yearly (with 14-day trial), Monthly, and Lifetime tiers, supported by an authentic 48-hour welcome countdown and a 50% retention offer.

---

## 3. Caveats

1. **SMS Parsing**: `ORIGINAL_REQUEST.md` explicitly notes *"without requiring M-Pesa SMS parsing"*. The reference app uses simulated OCR/camera receipt parsing and a natural language input parser (`parse(text)` in `data.js`). Kenyan mobile money flows should utilize the manual keypad and AI text/voice parsing rather than automated background SMS scraping.
2. **Gold / Live Asset Feeds**: In `Assets.jsx:185`, gold prices update via simulation (`setInterval` with random walk). For production, a reliable financial API or local mock provider will supply real-time valuations.
3. **Typography**: The reference uses Vercel's `Geist Pixel` which had partial coverage for Vietnamese diacritics. Because Memobill is English-language for Kenya, standard ASCII/English glyphs render without character omission issues.

---

## 4. Conclusion

The authoritative specification mining for Memobill is complete. All 30 functional features, 12 boundary edge cases, mathematical formulas, navigation hierarchies, data models, monetization rules, and Kenyan localization parameters have been documented in `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md`.

The reference architecture is sound, elegant, and directly translatable into a Flutter cross-platform architecture utilizing Riverpod or Bloc for state management, clean architecture repository patterns, and a custom design system mirroring the "soft shell, pixel core" ethos.

---

## 5. Verification Method

To independently verify the facts and findings documented in this report:

1. **Inspect Navigation & Routes**:
   ```bash
   grep -n "const TABS" /Users/kanda/Music/memobill/monsey-claude-html/ui_kits/monsey-full/Shell.jsx
   grep -n "const SHEETS" /Users/kanda/Music/memobill/monsey-claude-html/ui_kits/monsey-full/Shell.jsx
   ```
2. **Inspect Cash Flow & Wage Formulas**:
   ```bash
   grep -n "export const cashflow" /Users/kanda/Music/memobill/monsey-claude-html/ui_kits/monsey-full/cashflow.jsx
   grep -n "176" /Users/kanda/Music/memobill/monsey-claude-html/ui_kits/monsey-full/Start.jsx
   ```
3. **Inspect Free Tier Quotas & Pricing**:
   ```bash
   grep -n "export const FREE" /Users/kanda/Music/memobill/monsey-claude-html/ui_kits/monsey-full/pro.jsx
   grep -n "export const PRICES" /Users/kanda/Music/memobill/monsey-claude-html/ui_kits/monsey-full/Offers.jsx
   ```
4. **Inspect Wealth Pyramid Configuration**:
   ```bash
   grep -n "TIER_ROWS" /Users/kanda/Music/memobill/monsey-claude-html/components/wealth/WealthPyramid.jsx
   ```
5. **Inspect Brand Asset**:
   ```bash
   head -n 25 /Users/kanda/Music/memobill/memobills_logo.svg
   ```
6. **Review Full Specification Report**:
   ```bash
   cat /Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md
   ```
