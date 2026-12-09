# Reference Specification: Monsey & Memobill Adaptation

**Authoritative Source**: Reference implementation in `/Users/kanda/Music/memobill/monsey-claude-html/`  
**Brand Asset**: `/Users/kanda/Music/memobill/memobills_logo.svg`  
**Target Platform**: Production-ready cross-platform Flutter/Dart application localized for Kenya (KES)  
**Document Status**: Final Specification

---

## 1. Architectural & Design System Specification

### 1.1 Design Philosophy: "Soft Shell, Pixel Core"
The reference design establishes a visual identity:
- **Soft Shell**: Containers, sheets, inputs, and touchable elements feature curved, modern geometric silhouettes.
  - Buttons and chips: Full pill (`borderRadius: 9999px` / `StadiumBorder`).
  - Cards: `12px – 16px` radius.
  - Bottom sheets / Modals: `24px` top corners (`Radius.circular(24)`).
  - Keypad keys: `12px` rounded rectangles or circles.
  - Avatars, Shutter button, Center `+` FAB: Circles.
  - Nested radius principle: `inner_radius = outer_radius - padding`.
- **Pixel Core**: Financial data, digital readouts, brand moments, and analytical progress employ sharp pixelated digital aesthetics:
  - Display numbers $\ge 24\text{px}$: Digital pixel readout (`Geist Pixel Square` / `Geist Mono` tabular digits).
  - Visual charts: Stepped bar tops, 1-bit dither fills (`25%`, `50%`, `hatch`), sharp 81-block Wealth Pyramid, receipt zigzag perforations.
  - Category icons: 24px pixelart icons hosted inside rounded 40x40 soft tiles.

### 1.2 Color Architecture & Semantic Signals
A strictly monochrome foundation (95% of all surfaces) paired with 4 high-contrast semantic signals reserved exclusively for state:

| Token Group | Light Mode ("Paper") | Dark Mode ("LED" / OLED) | Semantic Role & Meaning |
|---|---|---|---|
| **Base Neutrals** | White (`#FFFFFF`), Gray-50 (`#F5F5F5`), Gray-100 (`#EBEBEB`), Gray-200 (`#D9D9D9`), Pivot Gray-500 (`#767676`), Black (`#000000`) | OLED Black (`#000000`), Raised (`#0E0E0F`), Elevated (`#18181A`), Overlay (`#232326`), Inverse (`#F2F2F2`) | 95% of screens. Gray-500 passes AA contrast ($\ge 4.5:1$) on both light and dark. In dark mode, elevation is achieved via surface lightness rather than drop shadows. |
| **Green (`--positive-*`)** | Text: `#0A7A3D`<br>Signal: `#12A150`<br>Fill: `#0A7A3D`<br>Tint: `rgba(18,161,80,0.10)` | Text: `#12A150`<br>Signal: `#12A150`<br>Glow: `0 0 4px #12A150` | Positive cash flow ($+$), income, goal/pyramid tier reached, under budget, savings from cancelled subscriptions, "Worth it" rating. |
| **Red (`--negative-*`)** | Text: `#D12C2C`<br>Signal: `#FF3B30`<br>Fill: `#D12C2C`<br>Tint: `rgba(255,59,48,0.10)` | Text: `#FF3B30`<br>Signal: `#FF3B30`<br>Glow: `0 0 4px #FF3B30` | Over budget, negative net cash flow ("overspent"), overdraft/credit balance, destructive delete actions, "Wasteful" rating. |
| **Yellow (`--warning-*`)** | Text/Signal: `#8A6100`<br>Fill: `#FFC800`<br>Tint: `rgba(255,200,0,0.12)` | Text/Signal: `#FFC800`<br>Fill: `#FFC800`<br>Glow: `0 0 4px #FFC800` | Budget at $\ge 80\%$, upcoming bill due within 3 days, trial expiring in 2 days, price increases on recurring subscriptions, AI parser uncertainty. In Paper mode, yellow is never used as thin text—only solid fill with black text. |
| **Blue (`--info-*`)** | Text/Signal: `#1F5FE0`<br>Tint: `rgba(31,95,224,0.08)` | Text/Signal: `#5287FF`<br>Tint: `rgba(82,135,255,0.12)` | Transfers between own wallets ($\rightleftarrows$), hyperlinks, active focus rings, neutral AI assistant insights. |

*Critical Accessibility Rule*: Never communicate state via color alone. Always pair colors with explicit signs ($+$, $-$, $\rightleftarrows$), icons, or text indicators. Expenses remain neutral black/white with a leading minus sign ($\minus$, U+2212); red is reserved only when an overdraft or budget violation occurs.

### 1.3 Typography Hierarchy
- **Display Figures ($\ge 24\text{px}$)**: Geist Pixel Square (Hero balance, Keypad hero amount, Full-screen Wrap, Large Stat totals).
- **Body & Controls**: Geist Sans / clean sans-serif (Buttons, headers, input fields, labels, body text).
- **Financial Readouts & Dates**: Geist Mono with `tabular-nums` and `slashed-zero` (Transaction list amounts, dates, timestamps, percentages, odometer animations).

### 1.4 Stepped Motion & Haptics
- **Container Transitions**: Fluid springs (Snappy 250ms for buttons/chips; Smooth 350ms for cards/sheets; Bouncy 450ms for celebrations).
- **Digital Transitions**: Stepped intervals (`steps(4)` to `steps(8)` over 150ms–250ms for odometer digit rolls, waveform bars, tower block fills, and receipt printing).
- **Accessibility**: When `prefers-reduced-motion` is enabled, stepped and rolling animations resolve instantly to simple opacity cross-fades.
- **Haptic Feedback**: Standardized feedback triggers on every user interaction:
  - `light`: keypad taps, chip selection, scrubber dragging.
  - `medium`: camera shutter, pull-to-refresh engagement.
  - `heavy`: goal/pyramid tier filled, milestone achieved.
  - `selection`: picker item scroll, segment switch.
  - `success`: transaction saved, payment recorded.
  - `warning`: quota limit near, undo triggered.
  - `error`: validation failure, AI parse exception.

---

## 2. Complete Data Schemas & Models

### 2.1 Wallet / Account (`Wallet`)
```dart
enum AccountType { cash, mobileMoney, bank, sacco, credit }

class Wallet {
  final String id;
  final String name;
  final AccountType type;
  final double balance; // Positive for asset, negative for credit/overdraft
  final String? icon;   // e.g. 'phone', 'credit-card', 'wallet', 'building'
  final String currency; // Default 'KES'

  Wallet({
    required this.id,
    required this.name,
    required this.type,
    required this.balance,
    this.icon,
    this.currency = 'KES',
  });
}
```

### 2.2 Transaction (`Transaction`)
```dart
enum TransactionKind { expense, income, transfer }
enum WorthRating { worth, ok, waste }

class Transaction {
  final String id;
  final DateTime date;
  final String time; // "HH:mm"
  final String category; // Category key (e.g., 'food', 'rent', 'utilities')
  final String title;
  final double amount;
  final TransactionKind kind;
  final String wallet;      // Origin wallet ID or name
  final String? toWallet;    // Destination wallet ID if transfer
  final String? note;
  final bool attachment;     // Receipt / invoice attached
  final bool recurring;      // Linked to recurring item
  final bool discretionary;  // Eligible for "Safe to Spend" / "Worth" review
  final WorthRating? worth;  // "Worth It" | "Okay" | "Wasteful"
  final String currency;     // Default 'KES'
  final bool fresh;          // For insertion highlight animations

  Transaction({
    required this.id,
    required this.date,
    required this.time,
    required this.category,
    required this.title,
    required this.amount,
    required this.kind,
    required this.wallet,
    this.toWallet,
    this.note,
    this.attachment = false,
    this.recurring = false,
    this.discretionary = false,
    this.worth,
    this.currency = 'KES',
    this.fresh = false,
  });
}
```

### 2.3 Budget (`Budget`)
```dart
class Budget {
  final String category;
  final double limit;
  final double spent;
  final double? projected; // Projected spend by end of cycle based on current velocity

  Budget({
    required this.category,
    required this.limit,
    required this.spent,
    this.projected,
  });

  double get remaining => (limit - spent).clamp(0.0, double.infinity);
  double get percentage => limit > 0 ? (spent / limit) : 0.0;
  bool get isWarning => percentage >= 0.8 && percentage <= 1.0;
  bool get isOver => spent > limit;
}
```

### 2.4 Savings Goal (`Goal`)
```dart
class Goal {
  final String id;
  final String name;
  final int tier;         // 0: Emergency, 1: Accumulation/Medium-term, 2: Long-term Growth
  final double saved;
  final double target;
  final double monthly;   // Recommended monthly contribution
  final String dueText;   // Target completion date (e.g. "12/2026", "Completed")

  Goal({
    required this.id,
    required this.name,
    required this.tier,
    required this.saved,
    required this.target,
    required this.monthly,
    required this.dueText,
  });

  double get percentage => target > 0 ? (saved / target).clamp(0.0, 1.0) : 0.0;
  bool get isCompleted => saved >= target;
}
```

### 2.5 Waitlist / Impulse Delay Item (`WaitItem`)
```dart
class WaitItem {
  final String id;
  final String name;
  final double price;
  final String source;      // e.g. "Jumia", "Kilimall", "Instagram Shop"
  final DateTime createdAt;
  final DateTime endsAt;    // Cooldown expiry timestamp
  final int totalHours;     // 24, 48, or 168 hours (7 days)
  final String? imagePath;

  WaitItem({
    required this.id,
    required this.name,
    required this.price,
    required this.source,
    required this.createdAt,
    required this.endsAt,
    required this.totalHours,
    this.imagePath,
  });

  bool get isReady => DateTime.now().isAfter(endsAt);
  Duration get remainingTime => isReady ? Duration.zero : endsAt.difference(DateTime.now());
}
```

### 2.6 Recurring Subscription / Fixed Bill (`RecurringBill`)
```dart
enum RecurringType { essential, subscription, installment }
enum RecurrenceCycle { weekly, monthly, yearly }

class RecurringBill {
  final String id;
  final RecurringType type;
  final String name;
  final String category;
  final double amount;
  final RecurrenceCycle cycle;
  final int day;             // Day of month or week
  final int? month;          // Month for annual recurrence
  final int dueInDays;       // Days remaining until charge
  final String wallet;
  final bool paid;           // Marked paid in current cycle
  final bool variable;       // Whether amount varies (e.g. electricity tokens, water)
  final String? cancelMethod;// Instructions: "Website", "App Store", "Google Play", "Support Desk"
  final List<double> history;// Recent amounts to detect price increases
  final WorthRating? worth;
  final String? usageMetric; // e.g. "Used 3 times this month", "Last opened 40 days ago"
  final int? installmentPaid;// E.g. 5 of 12
  final int? installmentTotal;
  final bool detected;       // Auto-detected by AI from recurring pattern
  final bool cancelled;      // Marked as cut/cancelled

  RecurringBill({
    required this.id,
    required this.type,
    required this.name,
    required this.category,
    required this.amount,
    required this.cycle,
    required this.day,
    this.month,
    required this.dueInDays,
    required this.wallet,
    this.paid = false,
    this.variable = false,
    this.cancelMethod,
    this.history = const [],
    this.worth,
    this.usageMetric,
    this.installmentPaid,
    this.installmentTotal,
    this.detected = false,
    this.cancelled = false,
  });

  double get monthlyAmount => cycle == RecurrenceCycle.yearly ? (amount / 12) : amount;
  bool get hasPriceHike => history.length > 1 && history.last > history.first;
}
```

### 2.7 Debt & Lending Record (`DebtRecord`)
```dart
enum DebtDirection { lend, borrow } // lend = money someone owes user; borrow = user owes someone

class DebtRecord {
  final String id;
  final String person;
  final DebtDirection direction;
  final double total;
  final double paid;
  final String? dueDate;
  final String? note;

  DebtRecord({
    required this.id,
    required this.person,
    required this.direction,
    required this.total,
    required this.paid,
    this.dueDate,
    this.note,
  });

  double get remaining => (total - paid).clamp(0.0, double.infinity);
  bool get isSettled => paid >= total;
}
```

### 2.8 Asset & Wealth Pyramid (`AssetItem`)
```dart
enum AssetKind { bank, savings, gold, stock, fund, crypto, realEstate }

class AssetItem {
  final String id;
  final int tier;         // 0: Emergency (Dự phòng), 1: Accumulation (Tích luỹ), 2: Growth (Tăng trưởng)
  final AssetKind kind;
  final String name;
  final String subtitle;
  final double value;
  final double change;     // Absolute gain/loss
  final double changePct;  // Percentage gain/loss
  final bool live;         // Live valuation feed (e.g. MMF rates, gold, stocks)

  AssetItem({
    required this.id,
    required this.tier,
    required this.kind,
    required this.name,
    required this.subtitle,
    required this.value,
    this.change = 0.0,
    this.changePct = 0.0,
    this.live = false,
  });
}
```

---

## 3. Mathematical & Business Logic Specification

### 3.1 Cash Flow Calculations
```
Cash In       = Sum of all transactions where kind == income in selected period
Cash Out      = Sum of all transactions where kind == expense in selected period
                (EXCLUDING internal transfers between user's own wallets)
Net Cash Flow = Cash In - Cash Out
Savings Rate  = Cash In > 0 ? (Net Cash Flow / Cash In) : 0.0
Set Aside     = Sum of transfers to Savings Goals + Wealth Pyramid Tiers
                (Tracked independently; never added to Cash Out)
```
- **Visual Signals**:
  - If $\text{Net Cash Flow} \ge 0$: Green sign $+$ with text "Saved $X\%$ of income".
  - If $\text{Net Cash Flow} < 0$: Red sign $\minus$ with bold warning text "Overspent".

### 3.2 "Safe to Spend" (Daily Discretionary Allowance)
The app calculates a real-time spending pace to ensure users never run out of money before their next payday:
```
Days Remaining       = Payday cycle days remaining (e.g., days until next 15th or 30th)
Monthly Net Income   = Confirmed regular monthly income (or detected salary)
Fixed Commitments    = Sum of active monthly recurring bills (housing, utilities, subscriptions)
Savings Targets      = Sum of monthly allocations to Goals and Wealth Tiers
Discretionary Pool   = Monthly Net Income - Fixed Commitments - Savings Targets
Spent Discretionary  = Sum of non-fixed, discretionary expenses logged this cycle
Remaining Pool       = Discretionary Pool - Spent Discretionary
Today Safe To Spend  = Remaining Pool / Days Remaining
Today Spent          = Sum of discretionary expenses logged today
Progress Ratio       = Today Spent / (Today Safe To Spend + Today Spent)
```
- **Visual Presentation**:
  - Hero display in Geist Pixel with currency suffix.
  - A 20-block digital indicator bar (`n = 20`): blocks up to `Progress Ratio * 20` are illuminated.
  - If `Today Safe To Spend < 0`: Entire indicator turns solid red (`--negative-signal`) with alert icon "Over daily allowance today".

### 3.3 Impulse Purchase ("Wait Before Buying") Value Conversion
When considering a discretionary purchase:
```
Hourly Wage = Confirmed Monthly Net Income / 176 hours (standard working month)
Work Hours  = Item Price / Hourly Wage
Work Days   = Work Hours / 8 hours
```
- **Cooldown Timers**: User selects 24 hours, 48 hours, or 168 hours (7 days).
- **Accumulated Savings**: If the user skips the purchase upon timer expiry:
  ```
  Saved By Skipping = Saved By Skipping + Item Price
  ```
  The user is given an instant 1-tap option to transfer that exact spared amount into one of their active Savings Goals!

### 3.4 Wealth Pyramid (Tháp tài sản) Logic
Composed of **81 discrete pixel blocks** structured into **9 rows**:
- **Tier 0: Emergency Foundation (Dự phòng)**:
  - Rows 6, 7, 8 (bottom 3 rows).
  - Widths: Row 6 has 13 blocks ($2 \times 6 + 1$), Row 7 has 15 blocks ($2 \times 7 + 1$), Row 8 has 17 blocks ($2 \times 8 + 1$).
  - Total = $13 + 15 + 17 = 45\text{ blocks}$.
  - Target: $3 \times \text{actual monthly living expenses}$.
  - Composed of: Liquid cash, M-Pesa balances, instant-access bank accounts.
- **Tier 1: Safe Accumulation (Tích luỹ)**:
  - Rows 3, 4, 5 (middle 3 rows).
  - Widths: Row 3 has 7 blocks, Row 4 has 9 blocks, Row 5 has 11 blocks.
  - Total = $7 + 9 + 11 = 27\text{ blocks}$.
  - Target: User-set medium-term capital target.
  - Composed of: Fixed deposits, Money Market Funds (MMFs), Sacco savings, gold.
- **Tier 2: Long-Term Growth (Tăng trưởng)**:
  - Rows 0, 1, 2 (top 3 rows / apex).
  - Widths: Row 0 has 1 block, Row 1 has 3 blocks, Row 2 has 5 blocks.
  - Total = $1 + 3 + 5 = 9\text{ blocks}$.
  - Target: Long-term wealth creation target.
  - Composed of: Equities (stocks), mutual funds, cryptocurrency, land/real estate.
- **Filling Algorithm**:
  - Blocks fill strictly bottom-up, left-to-right.
  - While a tier is filling ($0 < \text{value} < \text{target}$): illuminated blocks display a crisp 50% dither pattern.
  - When a tier reaches $100\%$ ($p \ge 1.0$): blocks turn solid glowing green (`--positive-signal`), unlocking the "Tier Filled Milestone" card.

### 3.5 Net Worth Calculation
```
Gross Assets = Value of all Wallets (positive balances converted to KES) + Value of all Asset Items
Total Debt   = Sum of all borrowed debts (unpaid) + Absolute value of negative credit/overdraft wallet balances
Net Worth    = Gross Assets - Total Debt
```

---

## 4. Navigation Architecture & Screen Hierarchy

```
App Root (Shell)
├── L0 Bottom Navigation (4 Core Tabs + Floating Center Action)
│   ├── Tab 0: Home (Overview)
│   │   ├── Wallet Scope Filter (Sheet)
│   │   ├── AI Assistant ("Ask Memobill" Chat)
│   │   ├── Profile & Settings
│   │   ├── Safe to Spend Hero
│   │   ├── Cash Flow Line
│   │   ├── Smart Stack (Recap, AI Salary Guess, Spending Insights, Worth Reviews, Bill Due)
│   │   └── Day-Grouped Recent Transactions (with inline Native Ads for Free tier)
│   ├── Tab 1: Analysis (Insights & Cash Flow)
│   │   ├── Period Stepper (Week, Month, Quarter, Year, Custom)
│   │   ├── Net Cash Flow Hero
│   │   ├── In / Out Comparative Bars
│   │   ├── Weekly Net Cash Flow Scrubbable Chart
│   │   ├── "Where It Went" (Category Breakdown & Bars)
│   │   ├── "Where It Came From" (Income Sources Breakdown)
│   │   ├── "Set Aside" (Transfers to Goals / Pyramid)
│   │   ├── "Was It Worth It?" Breakdown & Regret Highlights
│   │   ├── Category Detail View
│   │   └── Annual Wrap (Stories-style review) & Pixel Receipt Export
│   ├── Floating Center Action: ⊕ Morph Shutter
│   │   ├── Camera View (Receipt / Invoice OCR, Bill/QR, Item Capture)
│   │   ├── AI Conversational Input (Voice Push-to-Talk, Multi-item Natural Language Parser)
│   │   └── Manual Keypad Entry
│   ├── Tab 2: Plan (Budgets, Goals & Fixed Expenses)
│   │   ├── Remaining Monthly Discretionary Hero
│   │   ├── Budgets Overview & Category Budget Detail
│   │   ├── Create Budget (AI recommendation based on 3-month average)
│   │   ├── Savings Goals & Goal Detail (Deposit modal, progress ring)
│   │   ├── Create Goal (AI monthly contribution calculator)
│   │   ├── Impulse Purchase Waitlist ("Wait Before Buying") & Item Detail
│   │   ├── Fixed & Recurring Bills (30-day timeline strip, price hike alerts)
│   │   ├── Subscription Cancellation Assistant ("Ways to Save" & Step-by-step guides)
│   │   ├── Debts & Lending Ledger (Owed vs Owing)
│   │   └── "Coming Soon" Feature Voting
│   └── Tab 3: Assets (Wealth Pyramid & Accounts)
│       ├── Net Worth Hero (Month-over-month delta)
│       ├── Wealth Pyramid (81-block interactive graphic)
│       ├── Tier Detail & Milestone Share Card
│       ├── Wallets & Accounts Management (Cash, Mobile Money, Bank, Sacco, Credit)
│       ├── Add / Edit Wallet
│       ├── Add Asset (Fixed Deposit, MMF, Gold, Stocks, Crypto, Land)
│       └── Historical Net Worth Trend Chart
├── L1 Inset Bottom Sheets (Creation & Quick Selection)
│   ├── Manual Transaction Entry (Compact Keypad-first sheet)
│   ├── Inset Pro Sheet (Contextual upgrade trigger)
│   ├── Rewarded Ad Sheet (Watch ad for +5 AI logs or feature unlock)
│   └── Date Picker, Category Picker, Wallet Picker, Frequency Picker
└── L2 Full-Screen Overlays
    ├── Splash Screen (Branded logo animation & pixel loader)
    ├── Onboarding Walkthrough (3 feature highlights)
    ├── Authentication (Apple, Google, Phone/Email OTP, Guest Mode)
    ├── Initial Setup Wizard (Currency, First Wallet, Monthly Income, Permissions, First Log)
    ├── Paywall & Offer Sheets (Welcome 48h, Retention, Winback, Referral)
    └── Ad Player (15s Rewarded / 5s App-Open)
```

---

## 5. Screen Layout & Component Specifications

### 5.1 Manual Entry Screen (`ManualEntry`)
- **Keypad-First Workflow**: Completing an expense requires 4 quick taps: `4` $\rightarrow$ `5` $\rightarrow$ `000` $\rightarrow$ `→`.
- **Hero Amount Display**: Dynamic font sizing based on character count:
  $$\text{fontSize} = \max\left(30, \min\left(64, \left\lfloor \frac{300}{\text{digits.length} \times 0.64 + 1.4} \right\rfloor\right)\right)$$
- **Quick Controls Bar**:
  - Date Pill (Defaults to "Today"; taps to open quick presets or calendar).
  - Recurrence Pill (None, Weekly, Monthly, Yearly).
  - More Options (`...`): Attach photo, Voice memo, Duplicate, Delete with Undo Toast.
- **Selector Bar**:
  - For Expenses/Income: `[ Wallet ] / [ Category ]` (Tap opens inset sheet with embedded segmented toggle Chi/Thu/Chuyển).
  - For Transfers: `[ Origin Wallet ] → [ Destination Wallet ]`.
- **Keypad Matrix**: 3x4 layout containing keys `1` through `9`, `000` shortcut, `0`, and `back` delete icon.
- **Action Button**: Circular floating button with right arrow `→` that activates and scales up as soon as amount $> 0$.

### 5.2 AI Transaction Capture (`Capture`)
- **Camera Viewfinder**: 4 corner targeting brackets; switches between modes:
  - `Receipt`: OCR parses individual itemized lines, discounts, and total.
  - `Bill / QR`: Scans bank transfer screenshots or payment confirmation receipts.
  - `Item`: Evaluates potential impulse purchase item for the Waitlist.
- **Push-to-Talk Voice Bar**: Tap mic to start listening; real-time visual pixel waveform; releases to parse Vietnamese/English speech.
- **Natural Language Parsing Engine**:
  - Handles multi-item input separated by commas or "and" (e.g., *"lunch 450, matatu 100 yesterday"*).
  - Detects suffixes: `k` ($\times 1,000$), `m` / `million` ($\times 1,000,000$).
  - Resolves relative dates ("yesterday", "this morning").
- **AI Confirmation Card (`AIConfirmCard`)**:
  - Single item: Inline editable amount, category tile, wallet tag, date, and note.
  - Multi-item: Compact summary list with individual delete/edit buttons and "Save All" primary button.
  - Uncertainty resolution: When confidence is ambiguous, Monsey asks a single targeted question with selection chips (e.g., *"Is 'Uber 350' Transport or Food Delivery?"*).

### 5.3 Overview / Home Screen (`Home`)
- **Top Bar**: Wallet scope pill (All Wallets vs Specific Account) + "Ask Memobill" sparkles pill + User Avatar pill.
- **Safe to Spend Hero**: Digital readout of today's remaining allowance with days-to-payday countdown.
- **Cash Flow Summary Line**: One clean tap-able row: *"This Month  In KES 150K · Out KES 118K · +KES 32K"*.
- **Smart Stack**: Horizontal swipeable carousel with pagination dots:
  - Monthly Recap: Saved amounts and forecast.
  - AI Salary Detector: *"Did you receive your salary? KES 125,000 from ACME"* $\rightarrow$ Yes / No.
  - Spending Alerts: Potential duplicate charges, budget overruns.
  - Worth Reviews: Prompt to rate recent discretionary spending ("Was it worth it?").
  - Upcoming Bills: Next bill due in days.
- **Transaction Feed**: Grouped by date (Today, Yesterday, Day-of-week). Includes swipe-to-delete with 3.5s Undo Toast.

---

## 6. Freemium Monetization & Growth Engine

### 6.1 Feature Matrix: Free Tier vs. Pro Tier

| Feature Area | Free Tier | Pro Tier (`Memobill Pro`) |
|---|---|---|
| **AI Logging (Voice & Camera)** | 30 logs / month (expandable: +5 per rewarded ad) | **Unlimited** |
| **Ask AI Assistant** | 5 questions / month (+3 per rewarded ad) | **Unlimited** |
| **Wallets & Accounts** | Max 3 accounts | **Unlimited**, plus Shared Wallets |
| **Budget Categories** | Max 2 active budgets | **Unlimited** budgets |
| **Savings Goals** | Max 1 active goal | **Unlimited** goals |
| **Cooling-Off Waitlist** | Max 3 items | **Unlimited** items |
| **History & Insights** | Current month and previous month only | **Full lifetime history** & custom date ranges |
| **Month-End Forecasting** | Locked (unlocked for current month via 1 rewarded ad) | **Always active** |
| **Subscription Optimization** | Bill detection & reminders | **"Ways to Save" recommendations** & price hike alerts |
| **Wealth Pyramid** | Tier 0 (Emergency) & Tier 1 (Accumulation) | **Tier 2 (Growth)**, Net Worth tracking, live asset feeds |
| **Data Export** | Basic CSV export | **Custom CSV & PDF Reports** |
| **Advertising** | Native non-intrusive cards in browse feeds | **100% Ad-Free** |
| **Appearance** | Standard Paper & Dark themes | **LED Matrix glow**, indicator lights, alternate app icons |

### 6.2 Pricing Structure & Tiers
- **Yearly Subscription**: KES 1,999 / year (Includes **14-day free trial**; equivalent to $\approx\text{KES }166/\text{month}$).
- **Monthly Subscription**: KES 299 / month (Billed monthly).
- **Lifetime Purchase**: KES 6,999 (One-time payment, permanent Pro access).
- **Payment Channels**: M-Pesa In-App Billing, Apple In-App Purchase, Google Play Billing, Credit/Debit Cards.

### 6.3 Lifecycle Offer Engine
1. **Welcome Offer**:
   - Triggered on Day 3 or Day 10 for engaged users who have not started a trial.
   - 40% discount on the first year (KES 1,199 instead of KES 1,999).
   - Real, authentic **48-hour countdown window** persisted in local storage upon first display.
2. **Trial Experience & Expiry**:
   - Day 0: Trial starts with zero upfront charge.
   - Day 12: Notification alert: *"Your Pro trial ends in 2 days. Memobill logged 46 transactions and identified KES 4,500 in potential savings."*
   - Day 14: Value Summary Sheet detailing logged transactions, savings identified, and total money retained.
3. **Retention Offer**:
   - Triggered if the user navigates to Settings to cancel auto-renewal.
   - Offers **50% off for the next 3 months** (KES 149/month). Declining cleanly disables auto-renew with zero friction.
4. **Win-Back Campaign**:
   - For churned or lapsed subscribers reopening the app.
   - *"Welcome back — 50% off for 3 months. Your history and goals are waiting."*
5. **Referral Program ("Give 1 Month, Get 1 Month")**:
   - Every user gets a personalized referral link (e.g. `memobill.app/r/NAME`).
   - When an invited contact logs their first transaction, both parties receive **1 free month of Pro** (accumulable up to 12 months).

### 6.4 Ethical Ad Placement Rules
- **Native Cards**: Light-gray container, "Ad" badge top-left, AdChoices icon, outlined button. Strictly prohibited from using signal colors, Geist Pixel font, or primary black CTA buttons.
- **Allowed Locations**:
  - Home: After the 2nd day transaction group (max 1 per feed).
  - Transactions Ledger: Every 15–20 rows (max 3 per scroll session).
  - Analysis: Between "Where it went" and "Where it came from".
  - Plan Hub: Bottom of the view.
  - Cold Start: App-open ad (5s skip) only when opening cold after $\ge 4$ hours away, and never during the user's first 3 days or 5 sessions.
- **Strictly Prohibited Locations**: Transaction capture (Camera, Voice, Keypad), confirmation cards, modal sheets, onboarding, paywall, error states, and milestone celebrations.

---

## 7. Kenyan Localization & Domain Adaptation

### 7.1 Currency & Formatting Rules
- **Currency Code**: `KES` (ISO 4217).
- **Currency Symbol / Prefix**: `KES ` or `KSh ` (formatted with non-breaking space).
- **Thousand Separator**: Comma (`,`). Standard amounts: `KES 12,864` (clean shillings without trailing decimals for normal amounts; 2 decimal places `.50` used only for cents or foreign exchange conversions).
- **Compact Format**:
  - Thousands: `350K`
  - Millions: `12.9M`
  - Billions: `1.2B`
- **Hero Unit Separation**: Split into number and unit (e.g., `[ "12.9", "M" ]` or `[ "285", "K" ]`).

### 7.2 Kenyan Account / Wallet Types
```dart
const DEFAULT_KENYAN_WALLETS = [
  {"id": "mpesa", "name": "M-PESA", "type": "mobileMoney", "icon": "phone", "balance": 4520.0},
  {"id": "cash", "name": "Cash Wallet", "type": "cash", "icon": "wallet", "balance": 1800.0},
  {"id": "kcb", "name": "KCB Bank", "type": "bank", "icon": "credit-card", "balance": 64500.0},
  {"id": "sacco", "name": "Stima Sacco", "type": "sacco", "icon": "building", "balance": 120000.0},
  {"id": "fuliza", "name": "M-Pesa Fuliza", "type": "credit", "icon": "credit-card", "balance": -1250.0},
];
```

### 7.3 Default Kenyan Budget & Transaction Categories
```dart
const KENYAN_CATEGORIES = {
  // Expenses
  "food": {"label": "Food & Groceries", "icon": "coffee", "keywords": ["sukuma", "unga", "naivas", "carrefour", "kibanda", "nyama", "food", "cafe"]},
  "housing": {"label": "Rent & Housing", "icon": "home", "keywords": ["rent", "kodi", "caretaker", "landlord"]},
  "utilities": {"label": "Electricity & Water", "icon": "reciept", "keywords": ["kplc", "tokens", "stima", "nairobi water", "gas"]},
  "transport": {"label": "Matatu & Boda", "icon": "car", "keywords": ["matatu", "fare", "boda", "uber", "bolt", "petrol", "fuel"]},
  "airtime": {"label": "Airtime & Internet", "icon": "device-phone", "keywords": ["airtime", "safaricom", "bundles", "fibre", "zuku", "faiba", "airtel"]},
  "shopping": {"label": "Shopping & Household", "icon": "shopping-bag", "keywords": ["jumia", "clothes", "shoes", "supermarket", "mitumba"]},
  "entertainment": {"label": "Outing & Leisure", "icon": "gamepad", "keywords": ["drinks", "cinema", "club", "dinner", "outing"]},
  "family": {"label": "Family & Support", "icon": "heart", "keywords": ["upcountry", "mum", "dad", "support", "send money"]},
  "health": {"label": "Health & SHIF", "icon": "heart", "keywords": ["pharmacy", "dawa", "chemist", "hospital", "shif", "nhif"]},
  "education": {"label": "Fees & Learning", "icon": "book-open", "keywords": ["school fees", "books", "uniform", "course"]},
  
  // Income & Transfers
  "income": {"label": "Salary & Earnings", "icon": "coin", "keywords": ["salary", "mshahara", "allowance", "commission"]},
  "sidehustle": {"label": "Biashara & Freelance", "icon": "briefcase", "keywords": ["client", "biashara", "hustle", "gig"]},
  "chama": {"label": "Chama Payout", "icon": "users", "keywords": ["chama", "merry go round", "table banking"]},
  "transfer": {"label": "Transfer Between Wallets", "icon": "arrows-horizontal", "keywords": ["withdraw", "deposit", "transfer"]},
  "savings": {"label": "Savings & MMF", "icon": "bullseye-arrow", "keywords": ["mmf", "savings", "deposit", "shares"]},
  "other": {"label": "Other", "icon": "more-horizontal", "keywords": []},
};
```

### 7.4 Kenyan Wealth Pyramid Localization
- **Tier 0: Hazina ya Dharura (Emergency Fund)**:
  - Target: 3 to 6 months of living expenses.
  - Typical Instruments: M-PESA, M-Shwari Lock Savings, KCB M-Pesa, instant-access bank accounts.
- **Tier 1: Tích luỹ (Capital Accumulation & Secure Savings)**:
  - Target: Personal asset accumulation goal.
  - Typical Instruments: Sacco Member Deposits, Money Market Funds (MMFs: CIC, Sanlam, Britam, Cytonn), Treasury Bills (T-Bills), Gold.
- **Tier 2: Ukuaji wa Mali (Growth Investments)**:
  - Target: Long-term wealth generation.
  - Typical Instruments: Nairobi Securities Exchange (NSE) Equities (Safaricom, Equity, EABL), Government Infrastructure Bonds (IFB), Land & Plots, Offshore Equities.

---

## 8. Formal Feature Discovery Table

| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|---|---|---|---|---|---|---|
| 1 | Navigation | 4-Tab Bottom Navigation Bar | Core navigation tabs (Home, Analysis, Plan, Assets) with active indicator pill | Tab tap, programmatic route | Active tab switch, scroll-to-top on re-tap | Disables navigation during active modal | `components/navigation/TabBar.jsx`, `Shell.jsx:34` |
| 2 | Navigation | Floating Center ⊕ Morph | Circular button over tab bar morphs via FLIP animation into Camera Shutter | Tap on ⊕ | Full-screen camera / capture view | Fallback to slide transition if reduced motion | `Shell.jsx:43-56`, `Capture.jsx:153-166` |
| 3 | Core Financial | Cash Flow Computation | Real-time In, Out, Net, Savings Rate computation excluding self-transfers | List of transactions | Net balance, savings rate %, positive/negative tone | Division by zero yields 0% savings rate | `cashflow.jsx:9-13`, `data.js:11-20` |
| 4 | Core Financial | "Safe to Spend" Allowance | Daily discretionary allowance pacing based on remaining pool and days to payday | Monthly income, fixed bills, spent today, payday | Today's safe amount, 20-block visual usage bar | Turns solid red with warning if overspent | `components/planning/SafeToSpend.jsx`, `Overview.jsx:91` |
| 5 | Transaction Log | Keypad Manual Entry | 3x4 fast keypad with dynamic font sizing, 000 shortcut, and instant category selection | Key taps, wallet, category, date, notes | Saved transaction, toast notification with Undo | Amount 0 disables submit with warning haptic | `Manual.jsx:20-66`, `AmountField.jsx` |
| 6 | Transaction Log | AI Natural Language Parser | Converts spoken/typed freeform text into structured transaction entities | Text string or voice transcript | Parsed amount, category, date, title, confidence | Prompts clarification question if ambiguous | `data.js:106-118`, `Capture.jsx:46-56` |
| 7 | Transaction Log | Multi-Item Receipt Capture | OCR camera capture parsing itemized lines into multiple transactions | Image/photo file | Array of transaction cards for bulk confirmation | Fallbacks to manual entry if OCR fails | `Capture.jsx:30-35`, `AIConfirmCard.jsx:18-85` |
| 8 | Transaction Log | "Was It Worth It?" Rating | 3-point discretionary satisfaction scoring (Worth It, Okay, Wasteful) | Transaction ID, Worth enum value | Saved rating, retrospective analysis in Insights | None (optional user classification) | `components/planning/WorthRating.jsx`, `Overview.jsx:81` |
| 9 | Budgeting | Category Budget Tracking | Compares current category spend to limit with velocity projections | Category, monthly limit, transactions | Spent total, remaining balance, projected total | Warning at $\ge 80\%$, red overspent alert $> 100\%$ | `Plan.jsx:40-45`, `components/dataviz/BudgetBar.jsx` |
| 10 | Budgeting | AI Budget Suggestion | Recommends Tight, Balanced, or Relaxed limit based on 3-month trailing average | Category, past 90-day history | 3 preset limit chips (Tight, Balanced, Relaxed) | Defaults to category baseline if < 3 months | `Plan.jsx:170-185` |
| 11 | Savings | Tiered Savings Goals | Goal progress ring, monthly contribution calculation, target completion date | Goal name, target amount, duration, tier | Monthly required amount, completion % ring | Highlighted when $100\%$ funded | `Plan.jsx:77-98`, `components/dataviz/ProgressRing.jsx` |
| 12 | Savings | Goal Deposit Modal | Allocates funds from any active liquid wallet directly into a savings goal | Amount, source wallet, goal ID | Updated goal saved amount, wallet balance decrease | Insufficient wallet balance warning | `Plan.jsx:209-216` |
| 13 | Behavioral | Impulse Delay ("Waitlist") | Holds desired purchase in cooldown; computes price in work hours | Item name, price, source, cooldown duration | Hourly work equivalent, live countdown timer | Alerts user via notification upon timer expiry | `components/planning/WaitItem.jsx`, `Plan.jsx:245-275` |
| 14 | Behavioral | "Saved by Skipping" Counter | Tracks spared money when user decides NOT to buy an item on the waitlist | User skips expired waitlist item | Spared total increase, optional transfer to Goal | None | `data.js:57`, `Plan.jsx:269-272` |
| 15 | Recurring | Subscription & Bill Tracker | 30-day timeline strip, recurring cadence, upcoming due date alerts | Bill name, cycle, amount, day, wallet | Total monthly commitment, due countdown | Flags price hike if recent amount > historical | `Fixed.jsx:25-83`, `data.js:58-72` |
| 16 | Recurring | Subscription Cutting Guide | Highlights subscriptions rated "Wasteful" and provides step-by-step cancel guides | Active subscriptions, Worth ratings | Potential annual savings, cancel guide sheet | Explains that app cannot cancel third-party directly | `Fixed.jsx:86-136`, `Fixed.jsx:160-180` |
| 17 | Debts | Lending & Borrowing Ledger | Manages personal debts (owed to user vs owed by user) with partial settlements | Person, direction (lend/borrow), amount, due date | Net debt position, repayment progress bar | Borrowed debt reduces overall Net Worth | `Plan.jsx:118-130`, `Plan.jsx:277-315` |
| 18 | Wealth | 81-Block Wealth Pyramid | 3-tier pyramid (Emergency, Accumulation, Growth) filled bottom-up | Wallet balances, asset valuations, targets | 81-block digital graphic, tier completion % | None | `components/wealth/WealthPyramid.jsx`, `Assets.jsx:34-77` |
| 19 | Wealth | Multi-Account Management | Manages cash, bank, mobile money, and credit wallets with currency conversion | Wallet details, starting balance, currency | Total converted balance, individual balances | Credit balance shown in negative red | `Assets.jsx:104-143`, `cashflow.jsx:20-28` |
| 20 | Wealth | Net Worth Trend History | Historical net worth tracking across months (Assets minus Debts) | Monthly snapshot values | Bar chart with change delta indicators | None | `Assets.jsx:214-228`, `data.js:91` |
| 21 | AI / Insights | Conversational Assistant | Financial Q&A answering spending queries, comparisons, and goal statuses | User query text / voice | Natural language insight answer with data cards | Safe disclaimer: no investment advice | `Overview.jsx:110-143` |
| 22 | AI / Insights | Payday & Salary Detection | Detects regular recurring salary deposit and prompts user to set payday cycle | Incoming deposit transaction | Confirm prompt ("Is this your salary?") | If user selects "No", suppresses future prompt | `cashflow.jsx:59-72`, `data.js:21` |
| 23 | Reporting | Annual & Period Wrap | Spotify-style story walkthrough of annual spending, savings, and milestones | Annual aggregated transaction records | Multi-slide full-screen animated review | None | `Analysis.jsx:149-169` |
| 24 | Reporting | Thermal Pixel Receipt Export | Generates sharable pixel receipt with perforations, category totals, and ratings | Period or Year filter, transactions | Downloadable image, social sharing sheet | None | `components/share/PixelReceipt.jsx`, `Overview.jsx:271-280` |
| 25 | Monetization | Freemium Usage Quotas | Enforces monthly limits (30 AI logs, 5 AI questions, 3 wallets, 2 budgets) | User actions | Quota block meter, triggers contextual Pro sheet | Shows rewarded ad opt-in when quota reaches 0 | `pro.jsx:8-12`, `pro.jsx:53-69` |
| 26 | Monetization | Main Paywall Screen | Full paywall showing 3 value pillars, trial timeline, and pricing options | Entry reason, user tenure | Yearly (14-day trial), Monthly, Lifetime | Delayed close button (✕ appears after 2s) | `Offers.jsx:16-80` |
| 27 | Monetization | Rewarded Ad Engine | Plays 15s rewarded video to grant +5 AI logs or unlock monthly forecast | User opt-in tap | Ad player dialog with countdown, rewards user | Skip button disabled until timer elapses | `pro.jsx:101-142`, `Shell.jsx:221-222` |
| 28 | Monetization | Lifecycle Offer Manager | Deploys Welcome 48h offer, Trial Day 12 summary, Retention, and Winback | User lifecycle state, local storage timers | Tailored modal offer sheets with authentic timers | Timer persists across app restarts | `Offers.jsx:82-156` |
| 29 | Branding & UI | Memobills Brand Assets | Branded splash screen, app icons, and navigation bar header logos | Vector logo (`memobills_logo.svg`) | Sharp SVG rendering in light/dark/LED modes | Graceful fallback to default vector mark | `memobills_logo.svg`, `Start.jsx:22-31` |
| 30 | Accessibility | Privacy & Balance Obfuscation | Allows user to toggle privacy mode to mask all balances with dots (`•••••`) | Toggle switch in Settings or header tap | Conceals all financial readouts | Screen readers announce "Amounts hidden" | `tokens/typography.css`, `Profile.jsx:158` |

---

## 8. Edge Cases & Boundary Conditions

| # | Feature | Input / Condition | Observed Behavior in Reference |
|---|---|---|---|
| 1 | Amount Formatting | Zero amount (`0`) entered in Manual Entry | Keypad hero displays dimmed `0`; submit button remains disabled with `opacity: 0.3`. Tapping submit triggers a warning haptic without saving. |
| 2 | Amount Dynamic Sizing | Extremely large amount (e.g., KES 125,000,000,000) | Font size scales smoothly down from `64px` to `30px` to guarantee zero text truncation within the container width. |
| 3 | Cash Flow Calculation | User transfers money from Bank Account to M-Pesa | Internal transfers ($\rightleftarrows$) are strictly excluded from both Cash In and Cash Out; only individual wallet balances update. |
| 4 | Credit Card / Overdraft | M-Pesa Fuliza overdraft balance is negative ($-1,250$) | Displayed with leading minus sign in red (`--negative-text`). The negative balance is added directly to Total Debt and deducted from Net Worth. |
| 5 | Budget Thresholds | Spent is exactly $80\%$ of budget limit | Category indicator shifts from neutral ink to Warning Yellow (`--warning-signal`). |
| 6 | Budget Thresholds | Spent exceeds limit (e.g. KES 16,200 on KES 15,000 limit) | Indicator shifts to Negative Red (`--negative-text`), prefix changes to `✕ Over budget`, and daily recommended discretionary spend is adjusted to KES 0. |
| 7 | Waitlist Cooldown | User attempts to make decision before timer expires | App presents work-hour impact and warning, but permits user to proceed with either immediate purchase or early skip into goal. |
| 8 | Recurring Subscription | Subscription amount increases compared to previous history | App flags price hike with yellow banner: *"Increased by KES X compared to 6 months ago"*. |
| 9 | Freemium Quota | User exhausts 30 monthly AI logs without Pro subscription | Quota meter turns solid red; next capture attempt opens Inset Pro Sheet offering: "Watch 1 ad for +5 logs" or "Start 14-day Pro trial". |
| 10 | Welcome Offer Window | User forces app restart or alters system clock during 48-hour window | Expiry timestamp is written to persistent storage (`localStorage` / `SharedPreferences`) on first show; elapsed time is computed against monotonic system time. |
| 11 | Currency Conversion | Account balance held in foreign currency (e.g. Wise USD 320.40) | Balance displayed in foreign currency with code chip; total net worth calculates KES equivalent using current FX rate table. |
| 12 | Accessibility | User enables `prefers-reduced-motion` in device settings | All stepped digit rolls, bouncing pop-ins, and screen morph transitions are suppressed; animations instantly resolve as simple opacity cross-fades. |
