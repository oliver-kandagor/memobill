# Milestone 2: Worker Implementation Brief

## Objective
Implement Milestone 2: Core Financial Engine & Kenyan Localization Models:
1. Domain Models (`lib/data/models/`):
   - `account_model.dart`: `Account` with `AccountType` (mpesa, bank, cash, sacco, chama, mmf), `balance`, `currency`, `institution`, `accountNumberMask`, `fulizaOverdraftLimit`, `fulizaUsed`, `colorHex`, `iconName`, `toMap()`, `fromMap()`, `copyWith()`.
   - `transaction_model.dart`: `Transaction` with `TransactionType` (income, expense, transfer), `amount`, `categoryId`, `accountId`, `toAccountId`, `date`, `note`, `receiptPath`, `tags`, `toMap()`, `fromMap()`, `copyWith()`.
   - `category_model.dart`: `Category` with `CategoryType` (income, expense), `iconName`, `colorHex`, `isKenyanDefault`, `subcategories`, `toMap()`, `fromMap()`, `copyWith()`.
   - `budget_model.dart`: `Budget` with `categoryId`, `monthlyLimit`, `periodMonthYear`, `notes`, `toMap()`, `fromMap()`, `copyWith()`.
   - `goal_model.dart`: `Goal` with `targetAmount`, `currentAmount`, `deadline`, `accountId`, `toMap()`, `fromMap()`, `copyWith()`.
   - `monetization_state.dart`: `MonetizationState` with `isPro`, `proExpiresAt`, `billingCycle`, `simulationModeEnabled`.
2. Kenyan Localization Engine (`lib/core/utils/currency_formatter.dart`):
   - `CurrencyFormatter.formatKES(double amount, {bool showDecimals = true, bool compact = false, bool isSigned = false, bool privacyMode = false, String prefix = 'KES'})`
   - Formal format: `KES 1,250.00`
   - Retail format: `Ksh 1,250`
   - Signed format: `+KES 45,000.00` (income) or `−KES 650.00` (expense using Unicode minus `\u2212`)
   - Compact format: `<1K: Ksh 850`, `1K-1M: Ksh 45K`, `1M-1B: Ksh 1.2M`, `>1B: Ksh 1.5B`
   - Privacy mode: `••••••• KES`
   - Resilient parsing: `parseKES(String input)` safely converting inputs like `1,250.50`, `KES 1,250`, `+KES 45,000`, `−KES 650` into `double`.
3. Kenyan Defaults & Taxonomy (`lib/data/datasources/kenyan_defaults.dart`):
   - 17 Kenyan expense categories (Rent, KPLC Electricity Tokens, Water, Mama Mboga, Nyama Choma & Dining, Matatu & Transport / Fuel, School Fees, Chama Dues, Airtime & Internet, Health/SHA, Family Support, Tithe & Harambee, etc.).
   - 9 Kenyan income categories (Salary, Business / Hustle / Side Gig, Sacco Dividends, Chama Payout, Remittances, MMF Yield, Rental Income, Freelance, Other).
   - 4 default accounts: M-Pesa (with Fuliza overdraft tracking), Equity / KCB Bank, Cash in Wallet, Stima Sacco.
   - Pre-seeding logic for first run.
4. Financial Calculator Pure Domain Service (`lib/domain/services/financial_calculator.dart`):
   - `calculateCashFlow(List<Transaction> transactions)`:
     * Cash In = sum of income
     * Cash Out = sum of expense
     * **CRITICAL INVARIANT**: Internal transfers (`type == TransactionType.transfer`) are strictly EXCLUDED from both Cash In and Cash Out!
     * Net = Cash In − Cash Out
     * Savings Rate = Cash In > 0 ? (Net / Cash In) : 0.0
   - `calculateSafeToSpend({required double monthlyDiscretionaryBudget, required double spentToday, required int daysRemainingInMonth})`:
     * Computes daily allowance and 20-block digital indicator metric.
   - `evaluateBudget(Budget budget, double currentSpent)`:
     * Returns `BudgetEvaluation` with status: `normal` (<80%), `warning` (>=80% and <=100%), `overspent` (>100%), and remaining amount.
   - Net Worth calculation: Gross Assets (positive balances) − Debts (negative balances + Fuliza used).
5. Database & Repositories (`lib/data/datasources/database_helper.dart` and `lib/data/repositories/`):
   - `DatabaseHelper`: SQLite database schema, CRUD operations, transactions, and `sqflite_common_ffi` support for unit test environments.
   - `FinanceRepository` abstract interface.
   - `FinanceRepositoryImpl`: Production SQLite repository with atomic balance updates on transaction insert/update/delete (with rollback on delete).
   - `MockFinanceRepository`: In-memory implementation for deterministic unit tests.
6. Riverpod Providers (`lib/presentation/providers/finance_providers.dart`):
   - `financeRepositoryProvider`, `accountsProvider`, `transactionsProvider`, `budgetsProvider`, `categoriesProvider`, `cashFlowSummaryProvider`, `safeToSpendProvider`.
7. Comprehensive Unit Test Suite:
   - `test/unit/currency_formatter_test.dart`
   - `test/unit/kenyan_categories_test.dart`
   - `test/unit/financial_calculator_test.dart`
   - `test/unit/finance_repository_test.dart`
8. Verification:
   - Export `PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"`
   - Run `flutter analyze` and ensure 0 errors and 0 warnings.
   - Run `flutter test` and ensure 100% pass rate across ALL tests in repository.

## Explorer Specification Reports
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_1/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_2/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_3/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)

## Mandatory Integrity Warning
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

## 2026-11-02T11:44:38Z
Assigned to implement Milestone 2 (Core Financial Engine & Kenyan Localization Models).
Directory: /Users/kanda/Music/memobill/.agents/teamwork/m2_worker
Tasks: Domain models, Kenyan localization, Kenyan defaults, Financial calculator, Database & Repositories, Riverpod providers, Comprehensive unit tests, Verification.
