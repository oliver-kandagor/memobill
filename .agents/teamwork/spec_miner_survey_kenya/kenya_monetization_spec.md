# Memobill Kenyan Localization & Monetization Specification

## Document Overview
- **Product**: Memobill (Personal Finance & Expense Tracker for Kenya)
- **Target Platform**: Cross-platform Flutter & Dart (iOS, Android, Web, Desktop)
- **Author**: Specification Miner (Survey Phase)
- **Specification Version**: 1.0.0
- **Status**: Complete & Authoritative

---

## 1. Features Discovered

| # | Category | Feature | Description | Inputs | Outputs | Error Behavior | Discovered Via |
|---|----------|---------|-------------|--------|---------|----------------|----------------|
| 1 | Currency | Standard Currency Formatter | Formats monetary amounts according to Kenyan standard (ISO 4217 code `KES`, prefix `KES ` or `Ksh `, comma thousands separator, period decimal separator). | Numeric amount (e.g. `1250000.50`), currency code, decimal mode | Formatted string (e.g. `KES 1,250,000.50` or `Ksh 1,250,000`) | Returns `KES 0.00` on null or NaN input | CBK Standards & Reference `Amount.jsx` |
| 2 | Currency | Compact Currency Formatter | Formats large monetary figures into abbreviated notation for charts, stat cards, and compact screens. | Large numeric amount (e.g. `1500000`, `2500000000`) | Compact string (`Ksh 1.5M`, `Ksh 2.5B`, `Ksh 45K`) | Falls back to full format if amount < 1,000 | Reference `Amount.jsx` & Kenyan Banking UI |
| 3 | Currency | Privacy / Obfuscated Amount View | Obfuscates account balances and sensitive amounts for public transit (Matatu) privacy. | Toggle state / Tap gesture on balance | Obfuscated glyphs (`••••••• KES` or `••••••`) | None (toggle is idempotent) | Reference `Amount.jsx` & Kenyan User Security |
| 4 | Currency | Signed Flow Amounts | Color-neutral sign pairing: bold `+` for income, regular `−` (U+2212) for expenses, neutral for transfers. | Amount, transaction type (`income`, `expense`, `transfer`) | Signed text string (`+KES 45,000.00`, `−KES 650.00`) | Defaults to unsigned if type unspecified | Reference `Amount.jsx` & Monsey Design System |
| 5 | Terminology | Kenyan English Lexicon | Standardizes interface labels with authentic Kenyan English financial idioms (e.g. Paybill, Till, Chama, Tokens, Fuliza, Sacco). | String key / Term token | Contextual English label & explanatory tooltip | Returns fallback default English term | Kenyan Banking Practice & Dispatch Brief |
| 6 | Taxonomy | Pre-seeded Kenyan Expense Categories | 17 pre-configured expense categories tailored for Kenyan households (Rent, KPLC Tokens, Mama Mboga, Matatu/Fuel, School Fees, Chama Dues, etc.). | Category ID lookup | Category object with name, icon, color token, keywords, and default subcategories | Returns `Other Expenses` category if ID not found | Dispatch Brief & Central Kenya Budget Survey |
| 7 | Taxonomy | Pre-seeded Kenyan Income Categories | 9 pre-configured income categories reflecting typical Kenyan cash inflows (Salary, Hustle/Side Gig, Sacco Dividends, Chama Payout, Remittance, Rental, etc.). | Category ID lookup | Income category object with metadata | Returns `Other Income` if ID not found | Dispatch Brief & Kenyan Employment/Gig Data |
| 8 | Taxonomy | Custom Category Creation | Pro users can define custom category names, assign custom icons from pixel/line library, and set accent colors. | Custom name, icon identifier, color hex, transaction type | Persisted CustomCategory model | Rejects duplicate category names; enforces 30-char limit | Monetization Model Requirement & Monsey Pro |
| 9 | Accounts | Native Kenyan Account Types | Pre-configured account types: M-Pesa, Bank Account, Cash / Pocket Money, Sacco Account, Chama Fund, Money Market Fund (MMF). | Account type selector, account name, initial balance, institution identifier | Instantiated Account model | Rejects empty account name; balance defaults to 0 | CBK Licensed Financial Institutions & Dispatch |
| 10 | Accounts | Mobile Money (M-Pesa) Native Account | Specialized account attributes for M-Pesa including Till / Paybill transaction tagging and Fuliza overdraft threshold indicator. | Account details, optional phone number, optional overdraft limit | Configured M-Pesa account instance | Disallows negative balance beyond Fuliza limit | Safaricom M-Pesa Ecosystem Standards |
| 11 | Accounts | Sacco & Investment Native Accounts | Accounts specialized for Sacco deposits/shares and MMF investments with yield tracking notes. | Sacco name, account type (FOSA/BOSA), interest rate note | Sacco / MMF Account instance | Validates non-negative balance | SASRA & CMA Regulatory Specifications |
| 12 | Monetization | Free vs Pro Tier Gating Engine | Enforces feature limits for Free tier and unlocks full capabilities for Pro users. | User entitlement state (`isPro`), target feature key | Boolean permission flag / Upgrade prompt trigger | Graceful degradation to Free tier if status unknown | Monsey `09-Free & Pro.dc.html` |
| 13 | Monetization | Account Creation Quota | Limits Free tier to 3 accounts; Pro tier unlocks unlimited accounts. | Current account count, `isPro` flag | Allow creation or display contextual upgrade sheet | Blocks 4th account creation on Free tier | Monsey `09-Free & Pro.dc.html` |
| 14 | Monetization | Budget Creation Quota | Limits Free tier to 2 simultaneous category budgets; Pro tier unlocks unlimited budgets. | Active budget count, `isPro` flag | Allow budget save or trigger upgrade sheet | Blocks 3rd active budget on Free tier | Monsey `09-Free & Pro.dc.html` |
| 15 | Monetization | Goal Creation Quota | Limits Free tier to 1 savings goal; Pro tier unlocks unlimited goals and Chama cycle tracking. | Active goal count, `isPro` flag | Allow goal save or trigger upgrade sheet | Blocks 2nd active goal on Free tier | Monsey `09-Free & Pro.dc.html` |
| 16 | Monetization | Statement Export (PDF / CSV) | Pro feature enabling formatted Kenyan Shilling PDF statements and raw CSV data exports with date range filtering. | Date range, account filter, format (`PDF` or `CSV`), `isPro` flag | Generated file path or sharing sheet trigger | Prompts upgrade paywall if user is on Free tier | Reference `09-Free & Pro.dc.html` & R4 |
| 17 | Monetization | Advanced Trend Analytics & Forecast | Pro feature offering unlimited historical trend analysis, cashflow forecasting, and category comparison. | History depth request, `isPro` flag | Rendered charts or dithered preview with lock badge | Free users see 60-day window; older data locked behind Pro | Reference `09-Free & Pro.dc.html` |
| 18 | Monetization | Receipt Attachment & Notes | Pro feature allowing users to attach receipt photos and extended notes to transactions. | Image path / camera input, note text, `isPro` flag | Linked attachment record on transaction | Prompts upgrade paywall on Free tier | Reference `09-Free & Pro.dc.html` |
| 19 | Monetization | Contextual Inset Pro Sheet | Non-intrusive bottom sheet triggered when hitting a tier gate, explaining specific benefit and offering trial. | Trigger context (e.g. `account_limit`, `pdf_export`) | Displayed bottom sheet with trial CTA | Closes cleanly on "Not Now" without breaking workflow | Reference `10-Paywall & Offers.dc.html` |
| 20 | Monetization | Main Paywall View | Full paywall view presenting Memobill Pro benefits, pricing plans (Monthly KES 299, Yearly KES 2,499, Lifetime KES 6,999), and trial terms. | User navigation from Settings or onboarding | Interactive paywall screen | "Continue with Free" option always available | Reference `10-Paywall & Offers.dc.html` |
| 21 | Monetization | Testing & Simulation Mode Toggle | Settings toggle and simulated purchase flow allowing developers and testers to switch `isPro` without live app store payment credentials. | Switch toggle in Settings or "Simulate Trial" tap | Updates local subscription state, unlocks Pro features immediately | Reverts to Free upon manual reset | Original Request R4 & QA Requirements |

---

## 2. Edge Cases

| # | Feature | Input | Observed Behavior |
|---|---------|-------|-------------------|
| 1 | Currency Formatter | `value = 0` | Outputs `KES 0.00` (or `Ksh 0` in compact/retail mode); never negative zero (`−KES 0.00`). |
| 2 | Currency Formatter | Negative fraction `value = -0.05` | Outputs `−KES 0.05`; proper minus sign `−` (U+2212) attached to currency prefix. |
| 3 | Currency Formatter | Extremely large figure `value = 999999999999.99` | Correct comma grouping: `KES 999,999,999,999.99`; compact formats to `Ksh 1,000.0B` without string overflow. |
| 4 | Currency Formatter | Small cents in whole-number mode | Cents `.00` omitted when retail mode enabled (`Ksh 1,250`), but preserved if non-zero (`Ksh 1,250.50`). |
| 5 | Compact Currency | Value between 999 and 1,000 (e.g. `999.99`) | Renders as `Ksh 1,000` or `KES 999.99`; does not prematurely produce `Ksh 0.9K`. |
| 6 | Category Taxonomy | User edits/deletes transaction whose custom category was deleted | Gracefully re-assigns transaction to default `Other Expenses` category; prevents database foreign key crash. |
| 7 | Category Taxonomy | User searches for vendor keyword "Naivas" or "KPLC" | Search algorithm checks pre-indexed category keywords and matches `Mama Mboga & Groceries` or `KPLC / Electricity`. |
| 8 | Accounts Quota | Free user with 3 accounts upgrades to Pro, creates 5 accounts, then downgrades back to Free | Existing accounts remain viewable and editable; user is blocked from creating a 6th account until below quota (soft quota enforcement). |
| 9 | Budget Quota | Free user attempts to create a 3rd budget while 2 are active | System intercepts action before database write and presents Contextual Inset Pro Sheet; existing budgets unaffected. |
| 10 | Statement Export | User attempts to export PDF for a date range with zero transactions | Generates a valid empty PDF statement showing "No transactions recorded for the selected period [Date Range]" with correct KES headers. |
| 11 | Pro Simulation | Offline app launch with simulated Pro subscription | State persists locally in SharedPreferences/Hive; Pro status remains active without network connectivity. |
| 12 | M-Pesa Overdraft | Transaction amount exceeds M-Pesa account balance | If Fuliza limit is configured, prompts user "Funded via Fuliza overdraft"; balance becomes negative down to limit. If no Fuliza, warns insufficient funds. |

---

## 3. Kenyan Localization Specification

### 3.1 Currency Representation Standards

#### 3.1.1 ISO 4217 & Official Standards
- **Currency Name**: Kenyan Shilling
- **Plural**: Kenyan Shillings
- **Swahili Name**: Shilingi ya Kenya
- **ISO 4217 Alpha Code**: `KES`
- **ISO 4217 Numeric Code**: `404`
- **Central Bank of Kenya (CBK) Symbolism**: `Ksh` (informal / everyday), `KES` (formal / banking).
- **Sub-unit**: Cent (1 Shilling = 100 Cents). While physical coins below 1 Shilling are not in regular circulation, accounting, tax, and electronic fee calculations require 2 decimal places.

#### 3.1.2 Formatting Rules & Conventions
1. **Standard Full Format**:
   - Format: `[Sign][Prefix][Space][ThousandsGroupedAmount].[Decimals]`
   - Prefix: `KES ` (or `Ksh ` based on user settings, default `KES `)
   - Thousands Separator: Comma `,`
   - Decimal Separator: Period `.`
   - Decimal Places: 2 digits (e.g. `KES 1,250.00`, `KES 45,800.50`, `KES 1,500,000.00`)
   - Non-breaking space (`\u00A0`) between currency code/symbol and digits prevents awkward line breaks on mobile screens.

2. **Everyday / Retail Compact Mode**:
   - Format: `Ksh 1,250` (cents omitted when amount is an integer).
   - If fractional cents exist: `Ksh 1,250.50`.

3. **Compact Format for Dashboards & Visualizations**:
   - `< 1,000`: `Ksh 850`
   - `1,000 to 999,999`: `Ksh 4.5K`, `Ksh 45K`, `Ksh 850K`
   - `1,000,000 to 999,999,999`: `Ksh 1.2M`, `Ksh 15.8M`, `Ksh 250M`
   - `≥ 1,000,000,000`: `Ksh 1.5B`, `Ksh 12.4B`

4. **Sign & Direction Styling**:
   - **Income**: Bold `+` sign with standard text color or semantic green (`--positive-text`), e.g. `+KES 75,000.00`.
   - **Expense**: Regular `−` (Unicode minus `\u2212`, never hyphen `-`), e.g. `−KES 1,850.00`. Color is standard dark text on light (or light on dark); semantic red is reserved strictly for budget overruns or errors.
   - **Transfer**: Neutral formatting without positive/negative bias, e.g. `KES 5,000.00` with arrow indicator `→`.

5. **Privacy / Obfuscated Mode (Matatu View)**:
   - When active, all balances and transaction figures render as `••••••• KES` or `••••••`.
   - Essential for Kenyan mobile users commuting in crowded Matatus, buses, or public spaces to prevent shoulder-surfing.
   - Activated via a prominent eye toggle icon (`visibility` / `visibility_off`) on the balance header.

---

### 3.2 Standard Kenyan Financial Terminology

The application interface must use clean, professional English infused with standard Kenyan financial vocabulary:

| Kenyan Term | English Meaning / Context | Application Usage & UI Label |
|-------------|---------------------------|------------------------------|
| **M-Pesa** | Mobile money transfer, financing and microfinancing service by Safaricom. | Account type label: "M-Pesa", "M-Pesa Balance". |
| **Paybill** | Safaricom business collection service requiring Business Number & Account Number. | Payment method / note field: "Paybill", "Business No.", "Account No.". |
| **Till Number** | "Buy Goods and Services" merchant collection number where merchant absorbs fee. | Payment method / note field: "Till Number", "Buy Goods". |
| **Send Money** | Direct peer-to-peer (P2P) mobile money transfer to a phone number. | Transaction note / subcategory: "Send Money (P2P)". |
| **Fuliza** | Continuous M-Pesa overdraft facility allowing payments beyond current cash balance. | Liability / account status: "Fuliza Overdraft", "Fuliza Limit". |
| **M-Shwari / KCB M-Pesa** | Mobile paperless banking service offering savings lock and short-term micro-loans. | Sub-account type: "M-Shwari Lock", "KCB M-Pesa". |
| **Chama** | Informal or formal cooperative savings, investment, or merry-go-round group. | Category & Account: "Chama", "Chama Dues", "Chama Contributions". |
| **Merry-go-round** | Rotating Savings and Credit Association (ROSCA) pool paid out in turns. | Category & Goal: "Merry-go-round", "Pool Contribution", "Payout Turn". |
| **Table Banking** | Community group funding where members save and loan to each other during meetings. | Category / Goal note: "Table Banking Share". |
| **Harambee** | Community fundraising event or mutual aid for medical bills, education, or bereavement. | Category: "Tithe, Offering & Harambee", "Medical Harambee". |
| **Sadaka / Offering** | Voluntary charitable or religious donation given at worship. | Subcategory: "Church Tithe & Sadaka". |
| **Tokens / KPLC** | Prepaid electricity kilowatt-hour units purchased from Kenya Power. | Category: "KPLC / Electricity", "Prepaid Tokens". |
| **Mama Mboga** | Local neighborhood fresh vegetable and grocery vendor. | Category: "Mama Mboga & Groceries". |
| **Matatu** | Shared commercial minibus / public transport. | Category: "Matatu, Fuel & Commute", "Matatu Fare". |
| **Boda Boda** | Motorcycle taxi used for short commutes and parcel deliveries. | Subcategory: "Boda Boda Fare". |
| **Nyama Choma** | Roasted meat dining, a ubiquitous Kenyan social gathering staple. | Category: "Dining Out & Nyama Choma". |
| **Hustle / Side Gig** | Secondary or informal entrepreneurial income source. | Income Category: "Business / Hustle / Side Gig". |
| **Sacco** | Savings and Credit Cooperative Organization regulated by SASRA. | Account type & Income: "Sacco Account", "Sacco Dividends". |
| **MMF** | Money Market Fund, a high-yield liquid unit trust investment fund. | Account type & Income: "Money Market Fund (MMF)", "MMF Yield". |
| **SHA / NHIF** | Social Health Authority (formerly National Hospital Insurance Fund). | Category: "Health, SHA & Medical", "SHA Contribution". |
| **Tariff / M-Pesa Fee** | Tiered transaction fee charged on mobile money transfers and withdrawals. | Category: "M-Pesa Fees & Bank Charges". |

---

### 3.3 Tailored Kenyan Category Taxonomy

The application comes pre-seeded with 17 expense categories and 9 income categories designed to accurately reflect Kenyan spending patterns and economic life:

#### 3.3.1 Expense Categories (17 Categories)

```json
[
  {
    "id": "rent_mortgage",
    "name": "Rent & Housing",
    "type": "expense",
    "icon": "home",
    "color": "#1E293B",
    "isDefault": true,
    "subcategories": ["House Rent", "Mortgage Payment", "Estate Service Charge", "Home Repairs"],
    "keywords": ["rent", "landlord", "caretaker", "mortgage", "service charge", "house", "plumber"]
  },
  {
    "id": "electricity_tokens",
    "name": "KPLC / Electricity",
    "type": "expense",
    "icon": "zap",
    "color": "#F59E0B",
    "isDefault": true,
    "subcategories": ["Prepaid Tokens", "Postpaid Meter Bill", "Solar Maintenance"],
    "keywords": ["kplc", "tokens", "electricity", "stima", "power", "888880", "888888"]
  },
  {
    "id": "water_sewage",
    "name": "Water & Utilities",
    "type": "expense",
    "icon": "droplet",
    "color": "#0284C7",
    "isDefault": true,
    "subcategories": ["Nairobi Water / County Bill", "Water Bowser / Truck", "Drinking Water Refill", "Sewage Fee"],
    "keywords": ["water", "maji", "nairobi water", "bowser", "refill", "meter"]
  },
  {
    "id": "groceries_food",
    "name": "Mama Mboga & Groceries",
    "type": "expense",
    "icon": "shopping-bag",
    "color": "#10B981",
    "isDefault": true,
    "subcategories": ["Mama Mboga Greens", "Butchery / Meat", "Supermarket (Naivas/Quickmart/Carrefour)", "Wholesale Produce"],
    "keywords": ["mama mboga", "groceries", "naivas", "quickmart", "carrefour", "sukuma", "meat", "butchery", "supermarket"]
  },
  {
    "id": "dining_nyama_choma",
    "name": "Dining Out & Nyama Choma",
    "type": "expense",
    "icon": "coffee",
    "color": "#EA580C",
    "isDefault": true,
    "subcategories": ["Nyama Choma & Grill", "Restaurants & Fast Food", "Cafes (Java / Artcaffe)", "Kibanda Lunch", "Drinks & Socializing"],
    "keywords": ["nyama choma", "choma", "java", "artcaffe", "kibanda", "kfc", "restaurant", "lunch", "dinner", "drinks"]
  },
  {
    "id": "transport_commute",
    "name": "Matatu, Fuel & Commute",
    "type": "expense",
    "icon": "truck",
    "color": "#6366F1",
    "isDefault": true,
    "subcategories": ["Matatu Fare", "Fuel (Petrol / Diesel)", "Uber / Bolt / Little Cab", "Boda Boda", "Parking & Expressway Toll"],
    "keywords": ["matatu", "fare", "uber", "bolt", "little", "fuel", "petrol", "diesel", "total", "shell", "expressway", "toll", "boda"]
  },
  {
    "id": "education_school_fees",
    "name": "School Fees & Education",
    "type": "expense",
    "icon": "book-open",
    "color": "#8B5CF6",
    "isDefault": true,
    "subcategories": ["Term School Fees", "Uniforms & Shoes", "Textbooks & Stationery", "School Lunch & Bus", "College / University Tuition"],
    "keywords": ["school fees", "tuition", "term", "uniform", "textbooks", "exam", "college", "university", "helb"]
  },
  {
    "id": "chama_merry_go_round",
    "name": "Chama & Merry-go-round",
    "type": "expense",
    "icon": "users",
    "color": "#0D9488",
    "isDefault": true,
    "subcategories": ["Monthly Chama Contribution", "Merry-go-round Pool", "Welfare Group Fund", "Table Banking Loan Repayment"],
    "keywords": ["chama", "merry-go-round", "table banking", "welfare", "contribution", "dues", "group savings"]
  },
  {
    "id": "airtime_internet",
    "name": "Airtime & Internet",
    "type": "expense",
    "icon": "wifi",
    "color": "#06B6D4",
    "isDefault": true,
    "subcategories": ["Safaricom Airtime", "Airtel Airtime", "Mobile Data Bundles", "Home Fiber WiFi (Safaricom / Zuku / Faiba)"],
    "keywords": ["airtime", "bundles", "safaricom", "airtel", "wifi", "home fiber", "zuku", "faiba", "internet"]
  },
  {
    "id": "health_sha_medical",
    "name": "Health, SHA & Medical",
    "type": "expense",
    "icon": "heart",
    "color": "#EF4444",
    "isDefault": true,
    "subcategories": ["SHA / NHIF Monthly Premium", "Chemist & Pharmacy", "Doctor & Clinic Consultation", "Dental & Optical Care", "Private Medical Insurance"],
    "keywords": ["sha", "nhif", "hospital", "clinic", "pharmacy", "chemist", "medicine", "doctor", "consultation"]
  },
  {
    "id": "family_support_remittance",
    "name": "Family Support & Send Money",
    "type": "expense",
    "icon": "gift",
    "color": "#F43F5E",
    "isDefault": true,
    "subcategories": ["Parents Upcountry", "Sibling Upkeep & Education", "Emergency Family Support", "Care Packages"],
    "keywords": ["send money", "family", "parents", "upcountry", "ushago", "remittance", "support", "sister", "brother"]
  },
  {
    "id": "tithe_harambee",
    "name": "Tithe, Offering & Harambee",
    "type": "expense",
    "icon": "shield",
    "color": "#D97706",
    "isDefault": true,
    "subcategories": ["Church Tithe", "Sadaka / Sunday Offering", "Medical Harambee", "Bereavement / Funeral Support", "Wedding Contribution"],
    "keywords": ["tithe", "offering", "sadaka", "church", "mosque", "harambee", "fundraiser", "contribution", "condolence"]
  },
  {
    "id": "shopping_personal_care",
    "name": "Shopping & Personal Care",
    "type": "expense",
    "icon": "tag",
    "color": "#EC4899",
    "isDefault": true,
    "subcategories": ["Clothes & Shoes (Mitumba / New)", "Salon & Hairdressing", "Kinyozi / Barber", "Cosmetics & Toiletries", "Home Furnishings"],
    "keywords": ["shopping", "clothes", "mitumba", "shoes", "salon", "kinyozi", "barber", "haircut", "cosmetics"]
  },
  {
    "id": "entertainment_leisure",
    "name": "Entertainment & Leisure",
    "type": "expense",
    "icon": "play",
    "color": "#A855F7",
    "isDefault": true,
    "subcategories": ["Netflix / Showmax / Spotify", "DStv / GOtv Subscription", "Cinema / Movies", "Events & Concerts", "Weekend Getaways"],
    "keywords": ["entertainment", "netflix", "showmax", "spotify", "dstv", "gotv", "movies", "events", "holiday"]
  },
  {
    "id": "fees_bank_charges",
    "name": "M-Pesa Fees & Bank Charges",
    "type": "expense",
    "icon": "percent",
    "color": "#64748B",
    "isDefault": true,
    "subcategories": ["M-Pesa Withdrawal Fee", "M-Pesa Send Money Tariff", "Bank Transfer (PesaLink) Fee", "Account Ledger Maintenance Fee"],
    "keywords": ["fee", "charge", "tariff", "withdrawal fee", "ledger fee", "excise duty", "pesalink fee"]
  },
  {
    "id": "debt_loan_repayment",
    "name": "Debt & Loan Repayments",
    "type": "expense",
    "icon": "alert-circle",
    "color": "#DC2626",
    "isDefault": true,
    "subcategories": ["Fuliza Overdraft Payoff", "Hustler Fund Repayment", "M-Shwari / Tala / Branch Loan", "Bank Personal Loan EMI"],
    "keywords": ["fuliza", "hustler fund", "loan", "tala", "branch", "m-shwari", "repayment", "interest", "emi"]
  },
  {
    "id": "miscellaneous_other",
    "name": "Other Expenses",
    "type": "expense",
    "icon": "more-horizontal",
    "color": "#94A3B8",
    "isDefault": true,
    "subcategories": ["Unplanned Expenses", "Tips & Gratitude", "General Miscellaneous"],
    "keywords": ["other", "misc", "miscellaneous", "tip"]
  }
]
```

#### 3.3.2 Income Categories (9 Categories)

```json
[
  {
    "id": "salary_wages",
    "name": "Salary & Employment",
    "type": "income",
    "icon": "credit-card",
    "color": "#16A34A",
    "isDefault": true,
    "subcategories": ["Net Monthly Salary", "Performance Bonus", "Overtime Pay", "Allowances (Per Diem / Commuter)"],
    "keywords": ["salary", "payroll", "wages", "bonus", "employment", "net pay", "allowance"]
  },
  {
    "id": "business_hustle",
    "name": "Business / Hustle / Side Gig",
    "type": "income",
    "icon": "briefcase",
    "color": "#059669",
    "isDefault": true,
    "subcategories": ["Freelance & Consulting", "Retail / Shop Sales", "Agribusiness & Farm Produce", "Online E-commerce Sales", "Boda / Transport Revenue"],
    "keywords": ["business", "hustle", "side gig", "biashara", "freelance", "consulting", "sales", "farming", "produce"]
  },
  {
    "id": "dividends_sacco",
    "name": "Dividends & Sacco Rebates",
    "type": "income",
    "icon": "trending-up",
    "color": "#0D9488",
    "isDefault": true,
    "subcategories": ["Sacco Interest on Deposits", "Sacco Share Dividends", "NSE Stock Dividends", "Cooperative Rebates"],
    "keywords": ["sacco dividend", "dividends", "rebates", "interest on deposits", "nse", "shares", "stima", "harambee"]
  },
  {
    "id": "remittance_family",
    "name": "Remittance & Family Support",
    "type": "income",
    "icon": "send",
    "color": "#2563EB",
    "isDefault": true,
    "subcategories": ["Diaspora Remittance (Wave/WorldRemit/Western Union)", "Gift from Family", "Pocket Money Support"],
    "keywords": ["remittance", "diaspora", "wave", "worldremit", "western union", "gift", "family support"]
  },
  {
    "id": "rental_property",
    "name": "Rental & Property Income",
    "type": "income",
    "icon": "home",
    "color": "#4F46E5",
    "isDefault": true,
    "subcategories": ["Residential Unit Rent", "Bedsitter / Apartment Rent", "Commercial Stall Rent", "Land Lease"],
    "keywords": ["rental income", "tenant", "rent received", "bedsitter", "apartment", "lease"]
  },
  {
    "id": "chama_payout",
    "name": "Chama Payout & Merry-go-round",
    "type": "income",
    "icon": "users",
    "color": "#7C3AED",
    "isDefault": true,
    "subcategories": ["Merry-go-round Lump Sum Pool", "Chama Annual Dividend", "Table Banking Loan Receipt"],
    "keywords": ["chama payout", "merry-go-round payout", "lump sum", "pool payout", "chama dividend"]
  },
  {
    "id": "investments_interest",
    "name": "Investments & MMF Interest",
    "type": "income",
    "icon": "award",
    "color": "#0891B2",
    "isDefault": true,
    "subcategories": ["Money Market Fund (MMF) Monthly Yield", "Treasury Bills Interest", "Treasury Bond Coupon", "Fixed Deposit Interest"],
    "keywords": ["mmf", "yield", "money market", "treasury bills", "t-bills", "bonds", "coupon", "interest", "cic", "sanlam", "britam"]
  },
  {
    "id": "refunds_claims",
    "name": "Refunds & Reimbursements",
    "type": "income",
    "icon": "refresh-cw",
    "color": "#64748B",
    "isDefault": true,
    "subcategories": ["Work Travel / Per Diem Claim", "Security Deposit Refund", "Transaction Reversal", "Tax Refund (KRA)"],
    "keywords": ["refund", "reimbursement", "claim", "reversal", "deposit return", "kra"]
  },
  {
    "id": "other_income",
    "name": "Other Income",
    "type": "income",
    "icon": "plus-circle",
    "color": "#475569",
    "isDefault": true,
    "subcategories": ["Miscellaneous Cash", "Honorarium", "One-off Grants"],
    "keywords": ["other income", "cash", "grant", "honorarium"]
  }
]
```

---

### 3.4 Kenyan Default Account Types

The application provides native account models specifically crafted for Kenya's financial infrastructure (manual entry/selection; no automated SMS parsing required per prompt):

#### 3.4.1 Account Types Catalog

1. **M-Pesa (Mobile Money Wallet)**
   - **Type Identifier**: `mpesa`
   - **Icon**: `device-phone` (or custom mobile money badge)
   - **Default Name**: "M-Pesa"
   - **Sub-types**:
     - Personal M-Pesa Wallet
     - Pochi la Biashara (Small business wallet)
     - Till Account (Merchant)
   - **Specific Attributes**:
     - Linked Phone Number (e.g. `+254 7XX XXX XXX`)
     - Fuliza Overdraft Limit (numeric, default `0.00`): Allows negative balance tracking up to the authorized Fuliza limit.
     - Till / Paybill transaction tagging.

2. **Bank Account (Kenyan Commercial Banks)**
   - **Type Identifier**: `bank`
   - **Icon**: `credit-card`
   - **Preset Kenyan Institutions**:
     - KCB Bank Kenya
     - Equity Bank Kenya
     - Co-operative Bank of Kenya (Co-op)
     - NCBA Bank
     - Absa Bank Kenya
     - Stanbic Bank Kenya
     - Standard Chartered Kenya
     - Diamond Trust Bank (DTB)
     - I&M Bank
     - Family Bank
   - **Sub-types**:
     - Current / Checking Account
     - Savings Account
     - Fixed Deposit Account

3. **Cash / Pocket Money**
   - **Type Identifier**: `cash`
   - **Icon**: `dollar-sign` / `coin`
   - **Default Name**: "Cash / Pocket Money"
   - **Purpose**: Physical banknotes (Ksh 50, 100, 200, 500, 1,000) and coins used for daily matatus, open-air markets, roadside kibandas, and gratuities.

4. **Sacco Account**
   - **Type Identifier**: `sacco`
   - **Icon**: `shield` / `users`
   - **Preset Kenyan Saccos**:
     - Stima DT Sacco
     - Harambee Sacco
     - Kenya Police Sacco
     - Safaricom Sacco
     - Sheria Sacco
     - Mwalimu National Sacco
     - Hazina Sacco
     - Bandari Sacco
   - **Sub-types**:
     - Non-Withdrawable Deposits (BOSA / Back Office - earns annual dividends and backs loan guarantees)
     - Withdrawable Savings (FOSA / Front Office - salary processing and day-to-day liquidity)
     - Share Capital (permanent institutional shares)

5. **Chama / Group Savings Pool**
   - **Type Identifier**: `chama`
   - **Icon**: `users`
   - **Sub-types**:
     - Merry-go-round Pool
     - Table Banking Share Pool
     - Investment Club Pool
     - Family Welfare Pool

6. **Money Market Fund (MMF) & Investments**
   - **Type Identifier**: `mmf`
   - **Icon**: `trending-up`
   - **Preset Kenyan MMF Providers**:
     - CIC Money Market Fund
     - Sanlam Money Market Fund
     - Britam Money Market Fund
     - NCBA Money Market Fund
     - Stanbic Money Market Fund
     - Genghis Capital Hela MMF
     - Cytonn MMF
   - **Sub-types**:
     - Liquid Money Market Fund (daily compounding yield)
     - Central Bank Treasury Bills (91, 182, 364-day)
     - Infrastructure & Treasury Bonds

---

## 4. Monetization & Financial Monitoring Model

### 4.1 Feature Tier Matrix (Free vs Pro)

| Feature Area | Memobill Free | Memobill Pro | Free Limit Behavior |
|--------------|---------------|--------------|---------------------|
| **Manual Transaction Logging** | Unlimited | Unlimited | Free forever — core utility never locked |
| **Kenyan Category Taxonomy** | 17 Expense + 9 Income default categories | 17 Expense + 9 Income defaults | Full access on Free |
| **Custom Categories & Icons** | Locked | Unlimited custom categories & custom icon assignment | Selecting "Add Custom Category" displays Contextual Pro Sheet |
| **Active Financial Accounts** | Maximum **3 accounts** (e.g. M-Pesa + 1 Bank + Cash) | **Unlimited accounts** (all banks, Saccos, M-Pesa lines, MMFs, Chamas) | Attempting to add 4th account triggers Contextual Pro Sheet |
| **Category Budgets** | Maximum **2 active budgets** | **Unlimited budgets** with custom monthly rollovers and overrun alerts | Attempting to create 3rd active budget triggers Contextual Pro Sheet |
| **Financial Savings Goals** | Maximum **1 active goal** | **Unlimited goals** with milestone tracking and Chama payout cycles | Attempting to add 2nd goal triggers Contextual Pro Sheet |
| **Transaction History & Recaps** | Current month + previous month (60 days) | **Lifetime history** with custom date pickers and year-over-year filters | Date filters older than 60 days show dithered lock with "See full history with Pro" |
| **Cashflow Forecasting** | Locked | **Month-end projected balance**, historical burn-rate calculation | Forecast section displays dithered preview card + "See where you'll end the month with Pro" |
| **Statement Export (PDF / CSV)** | Locked | **Export KES PDF statements** (branded, formatted for banks) & raw CSV data | Tapping "Export" triggers Inset Pro Sheet |
| **Receipt & Bill Attachments** | Locked | **Photo attachments** (receipts, KPLC token SMS screenshots, bills) & extended notes | Tapping camera/receipt icon opens Inset Pro Sheet |
| **Recurring Bill Reminders** | Basic calendar view | **Smart reminder notifications** (KPLC token reload date, Rent due, SHA deadline) | Notification toggle for recurring items prompts Pro |
| **Security & Privacy Lock** | Manual obscuring of balances | **Biometric lock** (Face ID / Fingerprint / Secure PIN on app launch) | Tapping "App Lock" in Settings triggers Pro Sheet |
| **Visual Themes & Branding** | Paper Light & Standard Dark | **LED OLED Dark**, Custom Brand Accents, MemoBills Gold Icon | Theme selector shows locked badge on premium themes |
| **Ad Experience** | Non-intrusive native house cards in browsing moments only (zero ads during logging) | **100% Ad-Free** | Pro badge in header, all banner slots collapse |

---

### 4.2 Pro Pricing Structure (Kenya Shillings)

| Plan | Price (KES) | Effective Rate | Value Proposition |
|------|-------------|----------------|-------------------|
| **Monthly Subscription** | **KES 299 / month** | KES 299 / mo | Flexible, low commitment, equivalent to one casual lunch. |
| **Annual Subscription (Best Value)** | **KES 2,499 / year** | ~KES 208 / mo | **30% savings** + **14-Day Free Trial**. Most popular. |
| **Lifetime Purchase** | **KES 6,999 one-time** | Never pay again | Permanent unlock for privacy-first, subscription-averse users. |

*Payment methods supported in Kenya: M-Pesa (via App Store / Google Play Safaricom billing integration or direct mobile money in-app web billing), Visa / Mastercard debit cards.*

---

### 4.3 Upgrade Flow & Contextual Paywall Architecture

Memobill adheres strictly to the Monsey philosophy: **"Free that's fair. Pro that's worth it. Never fake the urgency."**

#### 4.3.1 Key User Touchpoints & Triggers
1. **Account Limit Gate**:
   - User has 3 accounts created.
   - User taps `+ Add Account` on Accounts Screen.
   - Inset Pro Sheet slides up from bottom:
     - Title: "Manage All Your Accounts in One Place"
     - Subtitle: "Track your Sacco, multiple M-Pesa lines, MMFs, and bank accounts without limits."
     - Actions: `[Start 14-Day Free Trial]` and `[Not Now]`.
2. **Budget Limit Gate**:
   - User has 2 active budgets.
   - User taps `+ Add Budget`.
   - Inset Pro Sheet slides up: "Budget for Every Area of Your Life — Upgrade to Pro for unlimited budgets and alerts."
3. **Goal Limit Gate**:
   - User has 1 active goal.
   - User taps `+ Add Goal`.
   - Inset Pro Sheet slides up: "Achieve All Your Milestones — Unlimited goals and Chama cycle tracking."
4. **Statement Export Gate**:
   - User views Transaction History or Monthly Summary and taps `Export PDF` or `Export CSV`.
   - Inset Pro Sheet slides up: "Export Certified Statements in KES — Clean, formatted PDF statements for loan applications, accounting, and personal archiving."
5. **Locked Analytics / Forecast Preview**:
   - On the Analytics screen, the month-end cashflow forecast card renders as a sleek, dithered preview with a pixel lock icon:
     - Headline: "Projected Month-End Balance"
     - Subtext: "Know exactly where your finances will stand on the 31st."
     - Tapping the preview card opens the Contextual Pro Sheet.
6. **Main Paywall View**:
   - Accessible at any time via `Settings` → `⭐ Memobill Pro`.
   - Includes:
     - Hero MemoBills branding (`memobills_logo.svg`).
     - Clear list of benefits.
     - Trial timeline diagram: `Today: Free Trial Begins` → `Day 12: Gentle Reminder` → `Day 14: Subscription Starts`.
     - Plan selector: Yearly (Best Value, default) vs Monthly vs Lifetime.
     - Secondary actions: `Continue with Free`, `Restore Purchases`, `Terms & Privacy`.

---

### 4.4 In-App Testing & Subscription Simulation Mode

To guarantee automated and manual verifiability without requiring live Apple StoreKit or Google Play Billing credentials in development:

1. **Subscription State Controller**:
   - State model:
     ```dart
     enum SubscriptionTier { free, pro }
     enum SubscriptionPlan { none, monthly, yearly, lifetime }

     class UserSubscriptionState {
       final SubscriptionTier tier;
       final SubscriptionPlan plan;
       final DateTime? expiresAt;
       final bool isTrial;
       final bool isSimulated;

       bool get isPro => tier == SubscriptionTier.pro;
     }
     ```
   - Persisted via local key-value store (`SharedPreferences` / `Hive`).

2. **Simulation Settings Panel**:
   - Dedicated section under `Settings` → `Testing & Developer Options` (visible in debug and profile builds, or accessible via triple-tap on app version):
     - **Toggle**: `Simulate Pro Subscription` (`true` / `false`).
     - **Preset Action**: `Simulate Active 14-Day Trial`.
     - **Preset Action**: `Simulate Expired Pro (Downgrade)`.
     - **Preset Action**: `Fill Near-Quota Mock Accounts (3/3)` & `Budgets (2/2)`.
     - **Preset Action**: `Reset All Entitlements to Free`.

3. **Simulated Paywall Purchase Flow**:
   - When tapping `Start 14-Day Free Trial` or `Subscribe Now` on the paywall view:
     - Displays brief loading indicator (250ms simulated network check).
     - Updates `UserSubscriptionState` to `tier: SubscriptionTier.pro`, `plan: selectedPlan`, `isTrial: true`, `expiresAt: DateTime.now().add(Duration(days: 14))`.
     - Emits success haptic feedback.
     - Displays confirmation toast: `"Welcome to Memobill Pro! All features unlocked."`
     - Dismisses paywall and immediately unlocks all Pro features throughout the UI.
   - When tapping `Restore Purchases`:
     - Checks local simulated state and refreshes entitlements.

---

## 5. Architectural Verification & Acceptance Criteria

### 5.1 Kenyan Localization Acceptance Criteria
- [ ] **Currency Display**: Every monetary amount in the application is prefixed by `KES ` or `Ksh `, formatted with comma thousand separators and period decimal separators.
- [ ] **Sign Conventions**: Inflows prepend `+`, outflows prepend `−` (Unicode minus `\u2212`). Zero amounts show `KES 0.00`.
- [ ] **Privacy Obfuscation**: Tapping the balance privacy eye icon replaces all numbers with `••••••• KES`.
- [ ] **Kenyan Terminology**: UI strings reflect authentic Kenyan financial usage (M-Pesa, Till, Paybill, Chama, Tokens, Fuliza, Sacco, MMF).
- [ ] **Default Taxonomy**: App initial launch pre-populates the 17 Kenyan expense categories and 9 income categories with associated icons and color tokens.
- [ ] **Account Defaults**: New account creator includes presets for M-Pesa (with Fuliza toggle), Top Kenyan Commercial Banks (KCB, Equity, Co-op, NCBA, Absa), Cash, Saccos (Stima, Harambee, Police), Chamas, and MMFs.

### 5.2 Monetization Acceptance Criteria
- [ ] **Quota Enforcement**: Free users are restricted to ≤ 3 accounts, ≤ 2 active budgets, and ≤ 1 savings goal. Attempting to add beyond these limits cleanly opens the Contextual Pro Sheet.
- [ ] **Contextual Gates**: Tapping locked features (PDF/CSV export, receipt attachment, custom categories, deep history) launches the Pro upgrade sheet rather than silently failing.
- [ ] **Simulation Toggle**: The developer/settings toggle allows instant switching between Free and Pro tiers, enabling automated widget and integration tests to verify both states.
- [ ] **Simulated Checkout**: Completing the mock purchase on the paywall immediately persists Pro status and unlocks all gated capabilities without requiring external network calls.
- [ ] **Soft Quota Downgrade**: If a user switches from Pro to Free with >3 accounts or >2 budgets, existing data is preserved and readable; only new additions are gated.

---

*End of Kenyan Localization & Monetization Specification.*
