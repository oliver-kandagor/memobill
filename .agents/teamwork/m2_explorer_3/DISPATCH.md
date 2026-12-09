# Task Assignment: M2 Explorer 3 — Financial Calculator & Repository Contracts

## Objective
Analyze and specify the Financial Calculator, Business Logic, and Repository Contract for Milestone 2:
1. `FinancialCalculator` (`lib/domain/services/financial_calculator.dart`):
   - Cash Flow Formula:
     * Cash In = $\sum \text{amount}$ of all `type == TransactionType.income`
     * Cash Out = $\sum \text{amount}$ of all `type == TransactionType.expense`
     * **CRITICAL INVARIANT**: Internal transfers (`type == TransactionType.transfer`) are strictly excluded from both Cash In and Cash Out!
     * Net Cash Flow = Cash In − Cash Out
     * Savings Rate = Cash In > 0 ? (Net Cash Flow / Cash In) : 0.0
   - Safe to Spend Daily Allowance Formula:
     * Discretionary pool = Monthly Discretionary Budget − Spent to Date
     * Daily allowance = max(0, Discretionary pool / Days remaining in month)
     * 20-block digital indicator metric
   - Budget Status Evaluation:
     * `normal` (< 80% of limit spent)
     * `warning` (>= 80% and <= 100% of limit spent)
     * `overspent` (> 100% of limit spent)
   - Net Worth Formula:
     * Total Assets = $\sum$ positive account balances
     * Total Debts = $\sum$ negative balances + Fuliza overdraft used
     * Net Worth = Total Assets − Total Debts
2. `FinanceRepository` Contract & Implementation (`lib/data/repositories/`):
   - Abstract `FinanceRepository` interface defining all CRUD methods for Accounts, Transactions, Budgets, Categories, Goals.
   - `FinanceRepositoryImpl` querying SQLite database with automatic balance adjustment on transaction creation, update, and deletion (rollback support).
   - In-memory `MockFinanceRepository` for unit tests and deterministic simulation.
3. Riverpod Providers (`lib/presentation/providers/finance_providers.dart`):
   - `financeRepositoryProvider`, `accountsProvider`, `transactionsProvider`, `budgetsProvider`, `categoriesProvider`, `cashFlowSummaryProvider`, `safeToSpendProvider`.
4. Unit Test Specifications:
   - Exhaustive tests in `test/unit/financial_calculator_test.dart` and `test/unit/finance_repository_test.dart`.

## Files to inspect
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md`

## Output
Write detailed design to `.agents/teamwork/m2_explorer_3/analysis.md` and self-contained `handoff.md`.

## 2026-11-02T11:37:31Z
Sender: f3f6cebb-8ec6-4789-bfd7-42d7bbcccc7e
Priority: MESSAGE_PRIORITY_HIGH
Content:
You are teamwork_explorer investigating Milestone 2 (Core Financial Engine & Kenyan Localization Models).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_3
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_3/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Analyze and design the Financial Calculator and Repository:
1. FinancialCalculator pure functions: Cash In/Out/Net (strictly excluding own-wallet transfers), Safe-to-Spend 20-block pacing, budget status evaluation, and Net Worth.
2. FinanceRepository abstract interface, SQLite implementation with automatic balance adjustments, and MockFinanceRepository for tests.
3. Riverpod providers in lib/presentation/providers/finance_providers.dart.
4. Test suite plan for FinancialCalculator and FinanceRepository.
Write your analysis to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_3/analysis.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_3/handoff.md

Send a completion message when finished.

