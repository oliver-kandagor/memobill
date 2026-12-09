# Milestone 2 Review Report: Core Financial Engine & Kenyan Localization Models

**Reviewer**: `teamwork_reviewer` (Reviewer & Adversarial Critic)  
**Target**: Milestone 2 Implementation (`lib/data/models/`, `lib/data/datasources/`, `lib/data/repositories/`, `lib/domain/services/`, `lib/presentation/providers/`)  
**Date**: 2026-11-02  
**Verdict**: **REQUEST_CHANGES**

---

## 1. Executive Summary

Milestone 2 delivers a substantial, well-architected foundation: 6 domain models with robust serialization, a dedicated KES currency formatter with retail/compact/signed/privacy modes, pre-seeded 17 expense and 9 income Kenyan categories, an SQLite database helper with foreign keys and in-memory test support, and Riverpod async notifiers.

However, an adversarial audit and rigorous mathematical verification revealed **two critical calculation defects** in Fuliza overdraft handling, an **unhandled exception risk** in currency parsing/formatting with non-finite values, and a **static analysis failure** (`flutter analyze` exit code 1) in the test suite. 

Because Milestone 2 is specifically tasked with the **Core Financial Engine & Kenyan Localization Models**, math defects that double Fuliza liabilities and corrupt available balances cannot be approved into Milestone 3 (where they would mislead users on the Home and Assets dashboards).

---

## 2. Integrity Audit (Anti-Cheating Verification)

| Check | Status | Evidence / Analysis |
|---|---|---|
| **Hardcoded Test Results** | **PASS** | Inspected `FinancialCalculator`, `CurrencyFormatter`, `DatabaseHelper`, and repositories. Calculations use genuine arithmetic (`net = cashIn - cashOut`, `savingsRate = net / cashIn`, etc.). No hardcoded test vectors or lookup hacks detected. |
| **Dummy / Facade Implementations** | **PASS** | SQLite persistence in `DatabaseHelper` and `FinanceRepositoryImpl` executes actual SQL table creation, indexed queries, foreign key enforcement (`PRAGMA foreign_keys = ON;`), and transactional updates (`txn.insert`, `txn.update`, `txn.delete`). |
| **Bypassing Core Requirements** | **PASS** | Built completely in Flutter/Dart without external web APIs or SMS parsing (adhering strictly to Requirement R3). |
| **Fabricated Verification Outputs** | **PASS** | The worker reported 123 passing tests on the initial codebase. Independent re-execution confirmed all 123 baseline tests pass. |

**Integrity Audit Conclusion**: No cheating, facades, or integrity violations detected. The implementation is authentic, but contains genuine mathematical logic defects.

---

## 3. Findings

### [Critical] Finding 1: Double-Counting of Fuliza Overdraft in Net Worth Calculation

- **Location**: `lib/domain/services/financial_calculator.dart:306-314`
- **What**: In `FinancialCalculator.calculateNetWorth`, an overdrawn M-Pesa account's debt is added **twice** to `totalDebts`.
- **Root Cause Code**:
  ```dart
  for (final acc in accounts) {
    if (acc.balance > 0.0) {
      assets += acc.balance;
    } else if (acc.balance < 0.0) {
      debts += acc.balance.abs(); // Added once here (e.g. 2,500 KES)
    }

    // Add active Fuliza overdraft debt if present on M-Pesa account
    if (acc.fulizaUsed > 0.0) {
      debts += acc.fulizaUsed; // Added a SECOND time here (e.g. 2,500 KES)
    }
  }
  ```
- **Why this is a problem**:
  When an M-Pesa account is overdrawn via `DatabaseHelper._adjustAccountBalance` or `FinanceRepositoryImpl._adjustAccountBalanceInTxn`:
  - `balance` is updated to `-X` (e.g., `-2500.0`).
  - `fulizaUsed` is updated to `X` (e.g., `2500.0`).
  When `calculateNetWorth` runs, `acc.balance < 0.0` adds `2500.0` to `debts`, AND `acc.fulizaUsed > 0.0` adds another `2500.0` to `debts`.
  The user who drew 2,500 KES from Fuliza is reported as having **5,000 KES in debt**.
  Furthermore, `totalBalanceProvider` in `lib/presentation/providers/finance_providers.dart:271-274` computes:
  ```dart
  final totalBalanceProvider = Provider<double>((ref) {
    final netWorth = ref.watch(netWorthSummaryProvider);
    return netWorth.totalAssets - netWorth.totalDebts;
  });
  ```
  This causes the user's Total Balance on the Home Screen dashboard to be penalized by double the actual overdraft liability.
- **Suggested Fix**:
  Either:
  ```dart
  if (acc.balance > 0.0) {
    assets += acc.balance;
  } else if (acc.balance < 0.0) {
    // If fulizaUsed is already tracking the overdraft on M-Pesa, avoid double adding
    if (acc.type == AccountType.mpesa && acc.fulizaUsed > 0.0) {
      // Balance is already -fulizaUsed; do not add both
      debts += acc.fulizaUsed;
    } else {
      debts += acc.balance.abs();
    }
  } else if (acc.fulizaUsed > 0.0) {
    debts += acc.fulizaUsed;
  }
  ```
  Or ensure non-M-Pesa negative balances add to debts, while M-Pesa accounts with negative balance only count `math.max(acc.balance.abs(), acc.fulizaUsed)`.

---

### [Critical] Finding 2: Double Deduction in `Account.availableBalance` for Overdrawn Accounts

- **Location**: `lib/data/models/account_model.dart:89-96`
- **What**: For an M-Pesa account with an active overdraft (`balance < 0`), `availableBalance` subtracts `fulizaUsed` twice.
- **Root Cause Code**:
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
- **Why this is a problem**:
  Suppose a user has a 10,000 KES Fuliza limit. Their initial balance is 1,000 KES.
  They spend 3,500 KES.
  - Cash used: 1,000 KES.
  - Fuliza drawn: 2,500 KES.
  - New `balance`: -2,500 KES.
  - New `fulizaUsed`: 2,500 KES.
  - Actual remaining purchasing power from overdraft: `10,000 - 2,500 = 7,500 KES`.
  However, the getter calculates:
  `remainingOverdraft = 10,000 - 2,500 = 7,500 KES`.
  `return balance + remainingOverdraft = -2,500 + 7,500 = 5,000 KES`!
  Because `balance` is negative by `fulizaUsed`, adding `balance` to `(fulizaOverdraftLimit - fulizaUsed)` produces:
  `fulizaOverdraftLimit - 2 * fulizaUsed`.
  If the user draws more than 50% of their limit (e.g., uses 6,000 of 10,000), `availableBalance` computes `-6,000 + 4,000 = -2,000 KES`, showing a **negative available balance** even though they still have 4,000 KES of approved overdraft available!
- **Suggested Fix**:
  When `balance < 0`, the cash portion is 0 and the user can only draw the remainder of their overdraft limit:
  ```dart
  double get availableBalance {
    if (type == AccountType.mpesa && fulizaOverdraftLimit > 0) {
      if (balance < 0) {
        return (fulizaOverdraftLimit - fulizaUsed).clamp(0.0, fulizaOverdraftLimit);
      }
      return balance + fulizaOverdraftLimit;
    }
    return balance;
  }
  ```

---

### [Major] Finding 3: Unhandled `UnsupportedError` on Non-Finite Numbers in `CurrencyFormatter.formatCompact`

- **Location**: `lib/core/utils/currency_formatter.dart:150-160` & `185-228`
- **What**: `tryParseKES` does not reject `"NaN"` or `"Infinity"` because Dart's `double.tryParse("NaN")` evaluates to `double.nan`. When `CurrencyFormatter.formatCompact` or `formatKES(..., compact: true)` receives a `NaN` or `Infinity` value, it throws `UnsupportedError: Unsupported operation: Infinity or NaN toInt` at `_formatCompactUnit`.
- **Why this is a problem**: If an edge-case calculation or user input results in `NaN` or `Infinity`, attempting to render it in a compact currency widget will crash the Flutter UI thread.
- **Suggested Fix**:
  In `tryParseKES`:
  ```dart
  final double? parsed = double.tryParse(sanitized);
  if (parsed == null || parsed.isNaN || parsed.isInfinite) return null;
  ```
  In `formatCompact`:
  ```dart
  if (amount.isNaN || amount.isInfinite) return '$prefix 0';
  ```

---

### [Major] Finding 4: Static Analysis Failure (`flutter analyze` Exit Code 1)

- **Location**: `test/unit/m2_adversarial_stress_test.dart:8:8`
- **What**: `flutter analyze` reports 1 warning:
  `warning • Unused import: 'package:memobill/data/models/category_model.dart'. Try removing the import directive • test/unit/m2_adversarial_stress_test.dart:8:8 • unused_import`
  Command exits with code 1.
- **Why this is a problem**: Violates Acceptance Criterion R5/Build ("`flutter analyze` reports zero errors"). Unused imports must be cleaned up to ensure clean CI/CD gates.

---

### [Minor] Finding 5: Code Duplication Between `DatabaseHelper` and `FinanceRepositoryImpl`

- **Location**: `lib/data/datasources/database_helper.dart:273-368` vs `lib/data/repositories/finance_repository_impl.dart:144-251`
- **What**: Transaction CRUD methods (`addTransaction`, `updateTransaction`, `deleteTransaction`) and balance adjustment logic (`_applyBalanceAdjustment`, `_adjustAccountBalance`) are implemented twice: once inside `DatabaseHelper` and once inside `FinanceRepositoryImpl`.
- **Suggestion**: Centralize database mutation queries inside `FinanceRepositoryImpl` or have `FinanceRepositoryImpl` delegate cleanly to `DatabaseHelper`.

---

## 4. Verification Evidence

Commands executed:

1. **Static Analysis**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze
   ```
   *Output*:
   ```
   Analyzing memobill...
   warning • Unused import: 'package:memobill/data/models/category_model.dart' • test/unit/m2_adversarial_stress_test.dart:8:8 • unused_import
   1 issue found. (ran in 9.9s)
   Command exited with code 1.
   ```

2. **Automated Test Suite**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test
   ```
   *Output*:
   ```
   00:36 +123: All tests passed!
   ```

3. **Adversarial Stress Test Suite**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/m2_adversarial_stress_test.dart
   ```
   *Output*:
   ```
   00:01 +26: All tests passed!
   ```

---

## 5. Decision & Next Steps

Because Findings 1 and 2 directly impact core financial correctness and Kenyan localization accuracy (Fuliza is Kenya's standard mobile overdraft system), changes must be requested before Milestone 2 can be marked complete and approved for UI consumption in Milestone 3.

**Required Changes**:
1. Fix Fuliza double-counting in `FinancialCalculator.calculateNetWorth`.
2. Fix `availableBalance` calculation in `Account`.
3. Guard `tryParseKES` and `formatCompact` against `NaN` and `Infinity`.
4. Remove the unused import in `test/unit/m2_adversarial_stress_test.dart` so `flutter analyze` passes with 0 issues.
