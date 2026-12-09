# Milestone 2 Handoff Report: Financial Calculator & Repository Contracts

**Author**: `teamwork_explorer` (M2 Explorer 3)  
**Date**: 2026-11-02T11:45:00Z  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_3`  
**Analysis Reference**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_3/analysis.md`

---

## 1. Observation

Direct observations from project sources, reference implementation, and environment:

1. **Original Request Requirements**:
   - `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md`:
     - Lines 18-20 (R3): *"Adapt the financial interface and data models specifically for Kenya. Display all currency values formatted in Kenyan Shillings (KES)..."*
     - Lines 24-26 (R5): *"Provide a comprehensive automated test suite (unit and widget/integration tests) verifying state management, calculation accuracy, currency formatting, and UI flows."*
     - Lines 38-42: *"Users can create, view, edit, and delete income and expense transactions. Budget tracking accurately computes totals, remaining balances, and category breakdowns matching the functionality demonstrated in monsey-claude-html."*

2. **Project Architecture & Contracts**:
   - `/Users/kanda/Music/memobill/PROJECT.md`:
     - Lines 12-14: *"`FinancialCalculator`: Pure business logic for Cash In, Cash Out (excluding transfers between own accounts), Net Cash Flow, Savings Rate, Safe-to-Spend 20-block pacing, and budget projection."*
     - Lines 156-164: *"`FinancialCalculator` Contract: `calculateCashFlow(List<Transaction> transactions)` returns `{ double cashIn, double cashOut, double net, double savingsRate }`. Excludes internal transfers (`type == TransactionType.transfer`) from both `cashIn` and `cashOut`. `calculateSafeToSpend` computes daily allowance and 20-block progress metric. `evaluateBudget` computes `normal` (<80%), `warning` (>=80% and <=100%), `overspent` (>100%)."*
     - Lines 165-178: *"`FinanceRepository` Contract: methods for accounts, transactions, budgets, categories, and reset to defaults."*

3. **Monsey Reference Implementation**:
   - `/Users/kanda/Music/memobill/monsey-claude-html/components/planning/SafeToSpend.jsx`:
     - Line 8: `const daily = amount + spentToday;`
     - Line 9: `const n = 20, used = daily ? Math.min(n, Math.round((spentToday / daily) * n)) : 0;`
     - Line 10: `const over = amount < 0;`
     - Lines 15-17: 20-block digital indicator rendered with `i < used ? "var(--chart-ink)" : "var(--chart-track)"`, turning solid `"var(--negative-signal)"` when `over` is true.
   - `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md`:
     - Lines 321-329: *"Cash In = Sum of all transactions where kind == income in selected period. Cash Out = Sum of all transactions where kind == expense in selected period (EXCLUDING internal transfers between user's own wallets). Net Cash Flow = Cash In - Cash Out. Savings Rate = Cash In > 0 ? (Net Cash Flow / Cash In) : 0.0."*
     - Lines 393-397: *"Gross Assets = Value of all Wallets (positive balances) + Asset Items. Total Debt = Sum of all borrowed debts + Absolute value of negative credit/overdraft wallet balances. Net Worth = Gross Assets - Total Debt."*
     - Lines 670-673: Edge case: *"User transfers money from Bank Account to M-Pesa: Internal transfers are strictly excluded from both Cash In and Cash Out; only individual wallet balances update."*

4. **Environment & Package Dependencies**:
   - `/Users/kanda/Music/memobill/pubspec.yaml`:
     - Line 15: `flutter_riverpod: ^2.5.1`
     - Line 31-32: `sqflite: ^2.3.3`, `sqflite_common_ffi: ^2.3.3`
     - Line 37: `uuid: ^4.4.0`
     - Line 47: `mocktail: ^1.0.4`
     - Standard Flutter test framework available.

5. **Peer Explorer Boundaries**:
   - `m2_explorer_1`: Specifying data models (`Account`, `Transaction`, `Category`, `Budget`, `Goal`, `MonetizationState`) and SQLite `DatabaseHelper` schema.
   - `m2_explorer_2`: Specifying `CurrencyFormatter` and `KenyanDefaults` (17 expense categories, 9 income categories, 4 pre-seeded accounts: M-Pesa with Fuliza, Bank, Cash, Sacco).

---

## 2. Logic Chain

From these observations, we establish the following direct deductive reasoning:

1. **Decoupled Pure Business Logic**:
   - UI views (Analysis, Home, Plan, Assets) and background services require consistent financial calculations.
   - Binding financial math directly to SQLite or Riverpod would couple business logic to platform state and impair testing.
   - Therefore, `FinancialCalculator` must be a static class containing strictly pure, deterministic functions that accept plain model lists and return immutable value objects (`CashFlowSummary`, `SafeToSpend`, `BudgetStatus`, `NetWorthSummary`).

2. **The Internal Transfer Invariant**:
   - Moving money from a bank account to an M-Pesa wallet (e.g. KES 5,000 withdrawal) changes where funds are stored, but neither enriches nor impoverishes the user.
   - Treating transfers as income would inflate Cash In, and treating transfers as expenses would falsely depress Net Cash Flow and trigger false budget alerts.
   - Therefore, `calculateCashFlow` must enforce an unconditional filter: transactions where `type == TransactionType.transfer` are skipped for both `cashIn` and `cashOut`.

3. **20-Block Safe-to-Spend Pacing**:
   - Monsey's signature feature is the 20-block digital fuel gauge indicating daily spending speed.
   - Observation of `SafeToSpend.jsx:8-16` reveals:
     - `dailyAllowance = discretionaryPool / daysRemaining`
     - `remainingToday = dailyAllowance - spentToday`
     - If `remainingToday < 0` (or `discretionaryPool <= 0` with spend): user is overspent $\rightarrow$ all 20 blocks illuminate with negative signal.
     - Otherwise, the ratio `spentToday / dailyAllowance` scales to $n = 20$ blocks: `illuminatedBlocks = ((spentToday / dailyAllowance) * 20).round().clamp(0, 20)`.
   - When 0 days remain, or pool is negative, division by zero is safely guarded by `effectiveDays = math.max(1, daysRemaining)`.

4. **Budget Health Thresholds & Projections**:
   - Reference spec line 672 defines: $< 80\%$ is `normal` (neutral ink); $80\% \le \text{spent} \le 100\%$ is `warning` (yellow signal); $> 100\%$ is `overspent` (red alert).
   - In addition, multiplying daily spend rate $(\text{spent} / \text{daysPassed})$ by `totalDays` yields projected end-of-month spend, enabling proactive overspend warnings.

5. **Kenyan Net Worth with Fuliza Overdraft**:
   - In Kenya, M-Pesa accounts are often paired with Safaricom's Fuliza continuous overdraft facility.
   - A user may have an M-Pesa balance of KES 1,000 but a Fuliza outstanding facility of KES 3,500, or a credit card with a negative balance of KES 15,000.
   - Net worth must calculate: $\sum \text{positive balances} - (\sum |\text{negative balances}| + \sum \text{fulizaUsed})$.

6. **Repository Balance Synchronization & Rollback**:
   - To keep accounts and transactions consistent, every transaction mutation must update account balances.
   - If an expense is added, balance decrements. If deleted, balance increments (rollback).
   - If a transfer is added, source decrements and destination increments. If deleted, source increments and destination decrements.
   - If updated, the previous transaction's balance effect must be reverted before applying the new transaction's effect.
   - In `FinanceRepositoryImpl`, this must be wrapped inside `db.transaction((txn) async { ... })` to guarantee atomicity.
   - In `MockFinanceRepository`, the exact same state mutation and rollback logic is replicated in-memory for testing.

7. **Riverpod Unidirectional Invalidation**:
   - Transactions mutate account balances. Therefore, when `TransactionsNotifier.addTransaction` succeeds, it must invalidate `accountsProvider` (`ref.invalidate(accountsProvider)`).
   - Computed providers (`cashFlowSummaryProvider`, `safeToSpendProvider`, `netWorthSummaryProvider`, `budgetStatusesProvider`) automatically re-evaluate when `transactionsProvider` or `accountsProvider` changes.

---

## 3. Caveats

1. **Foreign Currency Rates**: The Net Worth calculation assumes all accounts are denominated in KES (the default for Memobill). If multi-currency accounts are added in future milestones (e.g. USD Wise account), an FX rate provider must be plugged into the asset calculation.
2. **Payday Cycle vs. Calendar Month**: The default Safe-to-Spend pacing uses calendar month days remaining. If the user configures a custom payday (e.g. 15th of the month via the Monsey AI salary detector), `daysRemainingInMonth` is passed as days remaining until the next payday date.
3. **Savings Contributions as Transfers**: Allocating funds to a savings goal (`recordGoalContribution`) decrements the source account and increments the goal's saved amount; it is treated as a savings transfer and excluded from Cash Out, preserving the user's net cash flow.

---

## 4. Conclusion

The specification and architecture for Milestone 2's core financial engine are fully designed and documented in `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_3/analysis.md`:

1. **`FinancialCalculator` Pure Service**:
   - `calculateCashFlow`: Invariant verified (transfers excluded); computes Cash In, Cash Out, Net, Savings Rate.
   - `calculateSafeToSpend`: Implements 20-block digital indicator and overspent flag matching `SafeToSpend.jsx`.
   - `evaluateBudget`: Normal (<80%), warning (80-100%), overspent (>100%), and end-of-month velocity projection.
   - `calculateNetWorth`: Comprehensive asset and debt aggregation including Kenyan Fuliza overdraft tracking.
2. **`FinanceRepository` Abstraction & Implementations**:
   - Full CRUD contract for Accounts, Transactions, Budgets, Categories, Goals.
   - `FinanceRepositoryImpl`: SQLite backed with ACID `db.transaction` balance adjustments and rollback.
   - `MockFinanceRepository`: In-memory deterministic mock with default Kenyan seeding and balance parity.
3. **`finance_providers.dart` Riverpod Architecture**:
   - AsyncNotifiers with automatic cross-provider invalidation and optimistic state management.
   - Derived providers for instant UI consumption (`cashFlowSummaryProvider`, `safeToSpendProvider`, `netWorthSummaryProvider`, `budgetStatusesProvider`).
4. **Test Suite Plan**:
   - 20 unit test cases for `financial_calculator_test.dart`.
   - 15 unit test cases for `finance_repository_test.dart`.

---

## 5. Verification Method

To independently verify the implementation when coded:

### 1. Static Analysis
Run Flutter analyzer to ensure zero type or lint issues:
```bash
flutter analyze
```

### 2. Unit Test Suite Execution
Execute the test suites specified in `analysis.md`:
```bash
flutter test test/unit/financial_calculator_test.dart
flutter test test/unit/finance_repository_test.dart
```

### 3. Key Invalidation Conditions
The implementation must be rejected if any of the following occur:
- An internal transfer (`TransactionType.transfer`) increases `cashIn` or `cashOut` in `calculateCashFlow`.
- Safe-to-Spend produces fewer or more than 20 blocks, or fails to set `isOverspent = true` when today's spend exceeds allowance.
- Budget status fails to trigger `warning` at exactly 80.0% spend or `overspent` at 100.01% spend.
- Deleting an expense transaction fails to restore the account balance to its pre-expense figure (rollback failure).
- Adding a transfer fails to update both the source (decrement) and destination (increment) accounts atomically.
