# Milestone 2 Reviewer 2 Handoff Report: Kenyan Localization & Financial Engine

**Author**: `teamwork_reviewer` / `critic` (Instance 2)  
**Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Status**: Review Completed — Verdict: **REQUEST_CHANGES**  
**Date**: 2026-11-02  

---

## 1. Observation

1. **Static Analysis**:
   Command:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze
   ```
   Output:
   ```
   Analyzing memobill...
   No issues found! (ran in 6.4s)
   ```

2. **Automated Test Suite**:
   Command:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test
   ```
   Output:
   ```
   00:36 +123: All tests passed!
   ```
   123 tests executed (55 existing widget/theme tests + 68 new unit tests for Milestone 2). 0 failures, 0 skipped.

3. **Key Source Files Directly Inspected**:
   - `lib/core/utils/currency_formatter.dart`: Contains `formatKES`, `formatRetail`, `formatCompact`, `formatFlow`, `tryParseKES`, `parseKES`. Implements Unicode minus `\u2212`, Matatu privacy mask `••••••• KES`, and compact scale units (`K`, `M`, `B`).
   - `lib/data/datasources/kenyan_defaults.dart`: Contains 17 expense categories, 9 income categories, 4 pre-seeded accounts (M-Pesa with Fuliza limit 10,000, Equity Bank, Cash in Wallet, Stima Sacco), and category keyword matching.
   - `lib/domain/services/financial_calculator.dart`: Contains `calculateCashFlow` (transfer exclusion), `calculateSafeToSpend` (20-block pacing), `evaluateBudget` (3 tiers: normal <80%, warning 80-100%, overspent >100%), and `calculateNetWorth`.
   - `lib/data/models/account_model.dart`: Contains `Account` model with `availableBalance` getter.
   - `lib/data/datasources/database_helper.dart` & `lib/data/repositories/finance_repository_impl.dart`: Persistent SQLite repository with atomic balance update and rollback within SQLite transactions.
   - `lib/presentation/providers/finance_providers.dart`: Riverpod async notifiers and computed providers (`accountsProvider`, `transactionsProvider`, `safeToSpendProvider`, `netWorthSummaryProvider`, `totalBalanceProvider`, `budgetStatusesProvider`).

4. **Verbatim Code Observations**:
   - **Observation 4a** (`lib/domain/services/financial_calculator.dart`, lines 304–314):
     ```dart
     for (final acc in accounts) {
       if (acc.balance > 0.0) {
         assets += acc.balance;
       } else if (acc.balance < 0.0) {
         debts += acc.balance.abs();
       }

       // Add active Fuliza overdraft debt if present on M-Pesa account
       if (acc.fulizaUsed > 0.0) {
         debts += acc.fulizaUsed;
       }
     }
     ```
   - **Observation 4b** (`lib/data/datasources/database_helper.dart`, lines 348–356):
     ```dart
     final newBalance = account.balance + delta;

     double newFulizaUsed = account.fulizaUsed;
     if (account.type == AccountType.mpesa &&
         account.fulizaOverdraftLimit > 0) {
       if (newBalance < 0) {
         newFulizaUsed =
             (-newBalance).clamp(0.0, account.fulizaOverdraftLimit);
       } else {
         newFulizaUsed = 0.0;
       }
     }
     ```
   - **Observation 4c** (`lib/data/models/account_model.dart`, lines 89–96):
     ```dart
     double get availableBalance {
       if (type == AccountType.mpesa && fulizaOverdraftLimit > 0) {
         final remainingOverdraft =
             (fulizaOverdraftLimit - fulizaUsed).clamp(0.0, fulizaOverdraftLimit);
         return balance + remainingOverdraft;
       }
       return balance;
     }
     ```
   - **Observation 4d** (`test/unit/models_serialization_test.dart`, lines 48–59):
     ```dart
     test('Account handles negative overdraft balances correctly', () {
       final account = Account(
         id: 'acc_fuliza',
         name: 'Fuliza Drawn',
         type: AccountType.mpesa,
         balance: -2500.0,
         fulizaOverdraftLimit: 5000.0,
         fulizaUsed: 2500.0,
       );
       expect(account.isOverdrawn, true);
       expect(account.balance, -2500.0);
       expect(account.availableBalance, -2500.0 + 2500.0);
     });
     ```
   - **Observation 4e** (`lib/core/utils/currency_formatter.dart`, lines 191–212):
     Accounting parentheses check occurs at line 192 (`sanitized.startsWith('(')`), before currency prefix removal at line 206 (`sanitized.replaceAll(RegExp(r'^(KES|KSH|Ksh|kes|sh|SH)[\.\s]*', ...), '')`).

---

## 2. Logic Chain

1. **Step 1 (Net Worth Double-Counting)**:
   - Observation 4b shows that when an M-Pesa account balance becomes negative from an expense (e.g. `-2,500.00 KES`), `newFulizaUsed` is set to the absolute overdraft drawn (`2,500.00 KES`).
   - Observation 4a shows that `calculateNetWorth` adds `acc.balance.abs()` (2,500.00 KES) to `debts`, AND then adds `acc.fulizaUsed` (2,500.00 KES) to `debts`.
   - Consequently, `totalDebts` evaluates to `5,000.00 KES` instead of `2,500.00 KES`, doubling the user's liability and deducting an extra `2,500.00 KES` from Net Worth.

2. **Step 2 (Available Balance Double-Subtraction)**:
   - Observation 4c shows that `availableBalance` computes `balance + remainingOverdraft`, where `remainingOverdraft = fulizaOverdraftLimit - fulizaUsed`.
   - When `balance` is negative (e.g., `-2,500.00 KES` with a `5,000.00 KES` limit and `2,500.00 KES` drawn), `remainingOverdraft` is `2,500.00 KES`.
   - The formula returns `-2500.0 + 2500.0 = 0.00 KES`.
   - The user has `2,500.00 KES` of unused Fuliza headroom remaining, but the app reports `0.00 KES` available spending power.

3. **Step 3 (Test Masking)**:
   - Observation 4d demonstrates that the unit test in `models_serialization_test.dart` explicitly asserts `expect(account.availableBalance, -2500.0 + 2500.0)`.
   - Because `-2500.0 + 2500.0` equals `0.0`, the test passes against the bug, providing false assurance of mathematical correctness.

4. **Step 4 (Parsing Edge Case)**:
   - Observation 4e shows that for `"KES (1,250.00)"`, the parentheses check fails because `"KES"` precedes `'('`. After `"KES "` is removed, `double.tryParse("(1250.00)")` returns `null`.

5. **Step 5 (Synthesis to Verdict)**:
   - The double-counting of debt in `calculateNetWorth` and double-subtraction in `availableBalance` directly corrupt core personal financial metrics that downstream Milestone 3 UI views will consume.
   - Therefore, Milestone 2 cannot be approved in its current state, and changes must be requested.

---

## 3. Caveats

- **No Caveats Regarding Tested Scope**: The entire Milestone 2 codebase and test suites were executed and analyzed.
- **Out of Scope for M2**: SMS parsing was deliberately not implemented, in strict compliance with Requirement R3. Monetization paywall UI and CSV export are scheduled for Milestone 4.

---

## 4. Conclusion

**Verdict**: **REQUEST_CHANGES**

Milestone 2 implementation is approximately 95% complete and features robust engineering across models, SQLite persistence, Riverpod state wiring, and Kenyan category localization. However, approval is blocked until the following three items are remediated:

1. **Fix `FinancialCalculator.calculateNetWorth`**: Prevent double-counting `acc.fulizaUsed` when `acc.balance < 0` already accounts for the debt.
2. **Fix `Account.availableBalance`**: Ensure that when `balance < 0`, the getter returns the remaining overdraft headroom (`fulizaOverdraftLimit - fulizaUsed`) rather than subtracting the overdraft twice.
3. **Update Unit Tests**:
   - In `test/unit/models_serialization_test.dart` (line 58), assert `expect(account.availableBalance, 2500.0)`.
   - In `test/unit/financial_calculator_test.dart`, add a test verifying that an M-Pesa account with negative balance and utilized Fuliza produces accurate single-counted net worth.
4. **Fix `CurrencyFormatter.tryParseKES`**: Support `"KES (1,250.00)"` by removing the currency prefix before evaluating accounting parentheses.

---

## 5. Verification Method

To verify the remediation:

1. **Run Static Analysis**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter analyze
   ```
   *Expected*: Zero issues found.

2. **Run Full Test Suite**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter test
   ```
   *Expected*: 100% pass rate.

3. **Verify Remediation Tests**:
   ```bash
   flutter test test/unit/financial_calculator_test.dart
   flutter test test/unit/models_serialization_test.dart
   flutter test test/unit/currency_formatter_test.dart
   ```
   *Expected*:
   - `availableBalance` on `{balance: -2500, limit: 5000, used: 2500}` equals `2500.0`.
   - `calculateNetWorth` on `{balance: -2500, limit: 10000, used: 2500}` produces `totalDebts == 2500.0` (not `5000.0`).
   - `tryParseKES("KES (1,250.00)")` evaluates to `-1250.0`.
