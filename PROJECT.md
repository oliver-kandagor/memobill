# Project: Memobill (Flutter & Dart Kenyan Finance Tracker)

## Architecture
Memobill is a production-ready, English-language Flutter mobile finance tracking application localized specifically for Kenya, adhering to the minimalist monochrome design system adapted from `monsey-claude-html` and featuring brand assets from `memobills_logo.svg`.

### Core Layers
1. **Presentation Layer**:
   - `main_shell.dart`: Persistent navigation with 4 tabs (Home, Analysis, Plan, Assets) + Center ⊕ floating action button triggering modal transaction entry.
   - Screens: `SplashScreen`, `HomeScreen`, `AnalysisScreen`, `PlanScreen`, `AssetsScreen`, `TransactionEntrySheet`, `ProUpgradeSheet`.
   - State Management: `flutter_riverpod` for unidirectional data flow and test dependency injection.
   - Navigation: `go_router` with declarative routing and modal sheets.
2. **Domain Layer**:
   - `FinancialCalculator`: Pure business logic for Cash In, Cash Out (excluding transfers between own accounts), Net Cash Flow, Savings Rate, Safe-to-Spend 20-block pacing, and budget projection.
   - `MonetizationService`: Quota evaluation (Free: 3 accounts, 2 budgets, 1 goal; Pro: unlimited), simulation toggle, feature gating.
   - `CurrencyFormatter`: Strict KES formatting rules (`KES 1,250.00`, `Ksh 1,250`, `Ksh 1.2M`, signed flows).
3. **Data Layer**:
   - Models: `Account`, `Transaction`, `Budget`, `Category`, `Goal`, `MonetizationState`.
   - Datasources: `DatabaseHelper` (`sqflite` with `sqflite_common_ffi` compatibility) + `KenyanDefaults` (pre-seeded 17 Kenyan expense & 9 income categories, M-Pesa/Bank accounts).
   - Repositories: Abstract `FinanceRepository` with SQLite implementation and in-memory mock implementation for tests.

## Code Layout
```
lib/
  main.dart
  app.dart
  core/
    constants/
      app_colors.dart
      app_strings.dart
    theme/
      app_theme.dart
    utils/
      currency_formatter.dart
      date_formatter.dart
  data/
    models/
      account_model.dart
      transaction_model.dart
      budget_model.dart
      category_model.dart
      goal_model.dart
      monetization_state.dart
    datasources/
      database_helper.dart
      kenyan_defaults.dart
    repositories/
      finance_repository.dart
      finance_repository_impl.dart
  domain/
    services/
      financial_calculator.dart
      monetization_service.dart
  presentation/
    providers/
      finance_providers.dart
      monetization_providers.dart
    widgets/
      brand_logo.dart
      safe_to_spend_card.dart
      transaction_tile.dart
      currency_text.dart
    screens/
      splash/
        splash_screen.dart
      shell/
        main_shell.dart
      home/
        home_screen.dart
      entry/
        transaction_entry_sheet.dart
      analysis/
        analysis_screen.dart
      plan/
        plan_screen.dart
      assets/
        assets_screen.dart
      pro/
        pro_upgrade_sheet.dart
assets/
  images/
    memobills_logo.svg
test/
  unit/
    currency_formatter_test.dart
    financial_calculator_test.dart
    kenyan_categories_test.dart
    finance_repository_test.dart
    monetization_service_test.dart
  widget/
    brand_logo_test.dart
    home_screen_test.dart
    transaction_entry_test.dart
    plan_screen_test.dart
    analysis_screen_test.dart
  e2e/
    test_runner.dart
    tier1_feature_test.dart
    tier2_boundary_test.dart
    tier3_combination_test.dart
    tier4_scenarios_test.dart
```

## Feature Inventory
Every feature from the Survey phase is assigned to a specific milestone:

| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Flutter Project Setup | Initialize Flutter project, pubspec dependencies, zero analyze errors | M1 | env survey |
| 2 | Brand & Logo Integration | `memobills_logo.svg` in assets, splash screen, headers via `flutter_svg` | M1 | env survey |
| 3 | Monochrome Design Theme | Black & white palette with 4 semantic signals adapted from Monsey | M1 | ref survey |
| 4 | Navigation Shell | 4 L0 tabs (Home, Analysis, Plan, Assets) + Center ⊕ button | M1 | ref survey |
| 5 | KES Currency Formatting | `KES 1,250.00`, `Ksh 1,250`, signed flows, decimal & compact rules | M2 | kenya survey |
| 6 | Kenyan Category Taxonomy | 17 expense and 9 income categories tailored for Kenya | M2 | kenya survey |
| 7 | Kenyan Account Types | M-Pesa (Fuliza overdraft), Banks, Cash, Sacco, Chama, MMF | M2 | kenya survey |
| 8 | Financial Calculation Engine | Cash in/out/net (excluding own transfers), Safe-to-Spend 20-block | M2 | ref survey |
| 9 | Data Models & Schemas | Models for Account, Transaction, Budget, Category, Goal, Monetization | M2 | ref survey |
| 10 | Persistent Repository | Abstract repository with SQLite and in-memory test implementation | M2 | env survey |
| 11 | Home Dashboard View | Total balance, account cards, Safe-to-Spend block, recent ledger | M3 | ref survey |
| 12 | Transaction Entry Sheet | Modal sheet with keypad-first input, type selector, category picker | M3 | ref survey |
| 13 | Transaction CRUD | View, edit, and delete transactions with balance rollback | M3 | ref survey |
| 14 | Analysis & Reports View | In/Out/Net cards, category spending chart, cash flow breakdown | M3 | ref survey |
| 15 | Plan & Budgeting View | Category budget cards, 80% warning, >100% overspent alerts | M3 | ref survey |
| 16 | Budget Management CRUD | Create, edit, and delete category budgets with limits | M3 | ref survey |
| 17 | Assets & Accounts View | Account list, balance adjustment, Net Worth calculation | M3 | ref survey |
| 18 | Freemium Quota Enforcement | Free tier limits (3 accounts, 2 budgets, 1 goal), Pro unlimited | M4 | ref survey |
| 19 | Contextual Pro Upgrade Sheet | Pro paywall cards, pricing options, benefits summary | M4 | ref survey |
| 20 | Monetization Simulation Mode | Developer toggle in settings to simulate Pro state for testing | M4 | kenya survey |
| 21 | Financial Statement Export | Export transaction history to CSV and formatted statement | M4 | kenya survey |
| 22 | E2E Requirement Test Infra | Opaque-box test runner and harness across Tiers 1-4 | E2E Track | reqs R5 |
| 23 | E2E 100% Pass & Hardening | Implementation passes 100% of E2E tests + Tier 5 adversarial tests | M5 | reqs R5 |

## Milestones

| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | App Foundation, Theme & Brand Integration | Flutter init, dependencies, `memobills_logo.svg`, theme, shell navigation | none | DONE |
| M2 | Core Financial Engine & Kenyan Localization Models | Models, KES formatter, Kenyan categories & accounts, calculator, repo | M1 | DONE |
| M3 | Financial UI Views, Screens & Workflows | Home, Entry Sheet, Analysis charts, Budget Plan, Assets, CRUD | M2 | PLANNED |
| M4 | Monetization, Analytics & Export Features | Free/Pro tiers, Pro sheet, simulation toggle, CSV/statement export | M3 | PLANNED |
| M5 | Final Milestone: 100% E2E Pass & Hardening | Phase 1: Pass 100% E2E tests (T1-T4); Phase 2: Tier 5 adversarial hardening | M4, E2E Track | PLANNED |

### Parallel Track: E2E Testing Track
- **Scope**: Requirements-driven opaque-box test suite independent of implementation internals.
- **Deliverables**: `TEST_INFRA.md`, automated test runner, Tier 1-4 test suites, `TEST_READY.md`.
- **Status**: PLANNED (Dispatched in parallel with Implementation Track).

## Interface Contracts

### 1. `CurrencyFormatter` Contract
- `static String formatKES(double amount, {bool showDecimals = true, bool compact = false, bool isSigned = false})`
  - Formats numbers in Kenyan Shillings.
  - Standard format: `KES 1,250.00` (or `KES 1,250` if `showDecimals == false`).
  - Signed format: `+KES 1,250.00` (income) or `−KES 1,250.00` (expense using unicode minus).
  - Compact format: `Ksh 1.2M` or `Ksh 45K`.

### 2. `FinancialCalculator` Contract
- `static CashFlowSummary calculateCashFlow(List<Transaction> transactions)`
  - Returns `{ double cashIn, double cashOut, double net, double savingsRate }`.
  - Excludes internal transfers (`type == TransactionType.transfer`) from both `cashIn` and `cashOut`.
- `static SafeToSpend calculateSafeToSpend({required double monthlyDiscretionaryBudget, required double spentToday, required int daysRemainingInMonth})`
  - Computes daily allowance and 20-block progress metric.
- `static BudgetStatus evaluateBudget(Budget budget, double currentSpent)`
  - Status: `normal` (<80%), `warning` (>=80% and <=100%), `overspent` (>100%).

### 3. `FinanceRepository` Contract
- `Future<List<Account>> getAccounts()`
- `Future<void> saveAccount(Account account)`
- `Future<void> deleteAccount(String accountId)`
- `Future<List<Transaction>> getTransactions({TransactionFilter? filter})`
- `Future<void> addTransaction(Transaction transaction)`
- `Future<void> updateTransaction(Transaction transaction)`
- `Future<void> deleteTransaction(String transactionId)`
- `Future<List<Budget>> getBudgets()`
- `Future<void> saveBudget(Budget budget)`
- `Future<void> deleteBudget(String budgetId)`
- `Future<List<Category>> getCategories()`
- `Future<void> resetToDefaults()`

### 4. `MonetizationService` Contract
- `bool canAddAccount(int currentCount, bool isPro)`: `isPro || currentCount < 3`
- `bool canAddBudget(int currentCount, bool isPro)`: `isPro || currentCount < 2`
- `bool canAddGoal(int currentCount, bool isPro)`: `isPro || currentCount < 1`
- `bool canExportStatements(bool isPro)`: `isPro`
- `Future<void> setProStatus(bool isPro)`
