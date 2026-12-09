# Task Assignment: M2 Explorer 2 — Kenyan Localization Engine & Categories

## Objective
Analyze and specify the Kenyan Localization Engine and Pre-seeded Categories for Milestone 2:
1. `CurrencyFormatter` (`lib/core/utils/currency_formatter.dart`):
   - Formal Kenyan Shilling format: `KES 1,250.00` (comma thousands separator, period decimal, 2 decimal places).
   - Retail format: `Ksh 1,250` (or `KES 1,250` with `showDecimals == false`).
   - Signed cash flow representation: `+KES 45,000.00` (income), `−KES 650.00` (expense using unicode minus `\u2212`).
   - Compact formatting: `Ksh 1.2M`, `Ksh 45K` for charts and summary chips.
   - Matatu privacy mode: `••••••• KES` for discreet public viewing.
   - Text parsing utility: `parseKES(String input)` safely parsing user input with or without commas or currency codes into `double`.
2. `KenyanDefaults` (`lib/data/datasources/kenyan_defaults.dart`):
   - 17 tailored expense categories: Rent / Housing, KPLC Electricity Tokens, Water & Sewerage, Mama Mboga & Groceries, Nyama Choma & Dining, Matatu & Transport / Fuel, School Fees & Education, Chama & Table Banking Dues, Airtime & Internet, Health / SHA / Medical, Family Support & Remittances, Tithe & Harambee / Sadaka, Shopping & Apparel, Entertainment, Personal Care, Loan / Fuliza Repayment, Miscellaneous.
   - 9 tailored income categories: Salary / Net Pay, Business / Hustle / Side Gig, Sacco Dividends / Interest, Chama Payout, Remittances / Family Gift, MMF & Investment Yield, Rental Income, Freelance / Consulting, Other Income.
   - 4 pre-seeded default Kenyan accounts: M-Pesa (with Fuliza overdraft tracking), Equity / KCB Bank, Cash in Wallet, Stima Sacco / Sacco Account.
3. Unit Test Specifications:
   - Exhaustive tests in `test/unit/currency_formatter_test.dart` and `test/unit/kenyan_categories_test.dart`.

## Files to inspect
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_kenya/kenya_monetization_spec.md`

## Output
Write detailed design to `.agents/teamwork/m2_explorer_2/analysis.md` and self-contained `handoff.md`.


## 2026-11-02T11:37:22Z
You are teamwork_explorer investigating Milestone 2 (Core Financial Engine & Kenyan Localization Models).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_2
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_2/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Analyze and design the Kenyan Localization Engine:
1. CurrencyFormatter with formal KES 1,250.00, retail Ksh 1,250, signed flows (+KES/-KES with unicode minus), compact representations, privacy mode, and robust parsing.
2. KenyanDefaults pre-seeded categories (17 expense, 9 income) and default accounts (M-Pesa with Fuliza overdraft, Bank, Cash, Sacco).
3. Test suite plan for CurrencyFormatter and KenyanDefaults.
Write your analysis to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_2/analysis.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_2/handoff.md

Send a completion message when finished.
