# Milestone 2 Review Report: Core Financial Engine & Kenyan Localization Models

**Reviewer**: `teamwork_reviewer` / `critic` (Instance 2)  
**Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Target Commit / Work Product**: Implementation by `m2_worker`  
**Date**: 2026-11-02  
**Verdict**: **REQUEST_CHANGES**

---

## 1. Executive Summary

Milestone 2 delivers foundational architecture for Memobill:
- Domain data models (`Account`, `Transaction`, `Budget`, `Category`, `Goal`, `MonetizationState`)
- Kenyan localization catalog (17 expense and 9 income categories, 4 pre-seeded accounts)
- KES formatting engine with Unicode minus (`\u2212`), compact notation (`Ksh 45K`, `Ksh 1.2M`, `Ksh 1.5B`), and Matatu privacy masking (`••••••• KES`)
- Financial calculation engine (cash flow with strict transfer exclusion, Safe-to-Spend 20-block digital pacing, budget health evaluation)
- Persistent SQLite storage with FFI test support, atomic balance updates, and rollback
- Riverpod async notifiers and computed providers
- Static analysis clean: `flutter analyze` reports 0 issues
- Automated tests: 123/123 tests pass cleanly in `flutter test`

However, **adversarial stress-testing revealed a critical mathematical defect** in how Kenyan Fuliza overdraft is calculated in two core domain methods:
1. In `FinancialCalculator.calculateNetWorth`: When an M-Pesa account balance is negative due to Fuliza overdraft, the overdraft liability is **double-counted** (once via `acc.balance.abs()` and once via `acc.fulizaUsed`). This artificially halves user net worth whenever overdraft is utilized.
2. In `Account.availableBalance`: When `balance < 0`, the overdraft amount is **double-deducted**, causing an account with remaining Fuliza headroom to report `0.00 KES` available spending power.
3. In `test/unit/models_serialization_test.dart` (line 58), the test asserts `expect(account.availableBalance, -2500.0 + 2500.0)` (= `0.0`), validating the bug instead of asserting the correct remaining headroom (`2500.0 KES`).

Because these calculations sit directly underneath Milestone 3's UI views (Home Screen balance cards, Net Worth indicators, and Transaction Entry validation), this defect must be remediated before proceeding to UI construction.

---

## 2. Review Findings

### 🔴 Critical Finding 1: Double-Counting of Overdraft Liability in `calculateNetWorth`
- **What**: In `FinancialCalculator.calculateNetWorth`, debts are computed by adding both negative account balances (`acc.balance.abs()`) AND `acc.fulizaUsed`.
- **Where**: `lib/domain/services/financial_calculator.dart`, lines 306–314:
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
- **Why**: In `_adjustAccountBalance` (`database_helper.dart:351` and `finance_repository_impl.dart:65`), when an M-Pesa transaction overdraws the account:
  `newBalance` becomes negative (e.g., `-2,500.00 KES`), and `newFulizaUsed` is set to `2,500.00 KES`.
  When `calculateNetWorth` runs:
  `debts += acc.balance.abs()` adds `2,500.00 KES`.
  `debts += acc.fulizaUsed` adds `2,500.00 KES` again!
  Total debt becomes `5,000.00 KES` for a `2,500.00 KES` overdraft.
  Net worth is distorted by `-2,500.00 KES`.
- **Remediation**:
  Only add `fulizaUsed` to debts if it is not already accounted for by `acc.balance < 0.0`:
  ```dart
  if (acc.balance > 0.0) {
    assets += acc.balance;
  } else if (acc.balance < 0.0) {
    debts += acc.balance.abs();
  }

  // Add active Fuliza overdraft debt if present on M-Pesa account AND not already captured in negative balance
  if (acc.fulizaUsed > 0.0) {
    if (acc.balance < 0.0) {
      final uncountedFuliza = math.max(0.0, acc.fulizaUsed - acc.balance.abs());
      debts += uncountedFuliza;
    } else {
      debts += acc.fulizaUsed;
    }
  }
  ```

---

### 🔴 Critical Finding 2: Double-Deduction of Overdrawn Balance in `Account.availableBalance`
- **What**: In `Account.availableBalance`, the getter adds `balance` (which is negative) to `remainingOverdraft` (which has already subtracted `fulizaUsed`).
- **Where**: `lib/data/models/account_model.dart`, lines 89–96:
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
- **Why**: Consider an M-Pesa user with `fulizaOverdraftLimit = 5,000.00 KES`.
  User draws `2,500.00 KES`.
  `balance = -2,500.00 KES`, `fulizaUsed = 2,500.00 KES`.
  Remaining overdraft limit is `5,000 - 2,500 = 2,500.00 KES`.
  The user should have `2,500.00 KES` available to spend.
  However, `availableBalance` computes:
  `balance (-2500) + remainingOverdraft (2500) = 0.00 KES`!
  The user is falsely blocked from spending their remaining `2,500.00 KES` Fuliza buffer.
- **Remediation**:
  When `balance < 0`, the negative balance already represents the utilized overdraft. The available balance is the remaining overdraft headroom:
  ```dart
  double get availableBalance {
    if (type == AccountType.mpesa && fulizaOverdraftLimit > 0) {
      final remainingOverdraft =
          (fulizaOverdraftLimit - fulizaUsed).clamp(0.0, fulizaOverdraftLimit);
      if (balance < 0) {
        return remainingOverdraft;
      }
      return balance + remainingOverdraft;
    }
    return balance;
  }
  ```

---

### 🟡 Major Finding 3: Self-Certifying Test Assertion in `models_serialization_test.dart`
- **What**: Line 58 of `test/unit/models_serialization_test.dart` verifies that `availableBalance` equals `-2500.0 + 2500.0` (which is `0.0`), asserting against the flawed implementation rather than the correct business logic.
- **Where**: `test/unit/models_serialization_test.dart`, line 58:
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
    expect(account.availableBalance, -2500.0 + 2500.0); // <-- Evaluates to 0.0!
  });
  ```
- **Why**: This test masks Finding 2. With a limit of 5,000 KES and 2,500 KES drawn, the account has 2,500 KES of remaining borrowing power. Writing `-2500.0 + 2500.0` creates a tautological test that passes despite faulty arithmetic.
- **Remediation**:
  Update the assertion to `expect(account.availableBalance, 2500.0);` once Finding 2 is fixed. Add a companion test in `financial_calculator_test.dart` verifying `calculateNetWorth` on an overdrawn M-Pesa account.

---

### 🟢 Minor Finding 4: Accounting Parentheses Parsing Order in `CurrencyFormatter.tryParseKES`
- **What**: `tryParseKES` checks for accounting parentheses `(1,250.00)` before stripping the currency prefix. As a result, strings where the currency prefix is outside the parentheses, e.g., `KES (1,250.00)`, fail to parse and return `null`.
- **Where**: `lib/core/utils/currency_formatter.dart`, lines 191–212.
- **Why**:
  Input: `"KES (1,250.00)"`.
  Line 192: `sanitized.startsWith('(')` is `false`.
  Line 206: `KES ` is stripped, leaving `"(1,250.00)"`.
  Line 211: commas are stripped, leaving `"(1250.00)"`.
  Line 223: `double.tryParse("(1250.00)")` returns `null`.
- **Remediation**:
  Strip the currency prefix first, or check for parentheses after stripping the currency prefix.

---

## 3. Adversarial Stress-Test Matrix

| # | Stress Scenario | Input Conditions | Expected Behavior | Actual Behavior | Result |
|---|-----------------|------------------|-------------------|-----------------|--------|
| 1 | Internal Transfer Exclusion | 2 Incomes (75K), 1 Expense (20K), 1 Transfer (100K) between own accounts | Cash In = 75K, Out = 20K, Net = 55K | Cash In = 75K, Out = 20K, Net = 55K | **PASS** |
| 2 | Safe-to-Spend Zero / Negative Days | `daysRemainingInMonth = 0` or `-3` | Clamped to 1 day; no division by zero | Clamped to 1 day; no crash | **PASS** |
| 3 | Safe-to-Spend Exhausted Pool | `pool = -5000 KES`, `spentToday = 500 KES` | `dailyAllowance = 0`, `isOverspent = true`, 20 blocks | `dailyAllowance = 0`, `isOverspent = true`, 20 blocks | **PASS** |
| 4 | Safe-to-Spend Exact Allowance | `dailyAllowance = 2000 KES`, `spentToday = 2000 KES` | `remainingToday = 0`, `isOverspent = false`, 20 blocks | `remainingToday = 0`, `isOverspent = false`, 20 blocks | **PASS** |
| 5 | Budget Evaluation 80% Boundary | Limit 10,000 KES, Spent 8,000 KES | `BudgetStatusTier.warning` | `BudgetStatusTier.warning` | **PASS** |
| 6 | Budget Evaluation 100% Boundary | Limit 10,000 KES, Spent 10,000 KES | `BudgetStatusTier.warning` | `BudgetStatusTier.warning` | **PASS** |
| 7 | Budget Evaluation Over Limit | Limit 10,000 KES, Spent 10,000.01 KES | `BudgetStatusTier.overspent` | `BudgetStatusTier.overspent` | **PASS** |
| 8 | Fuliza Overdraft in Net Worth | M-Pesa balance = -2,500 KES, Fuliza Used = 2,500 KES | Total Debt = 2,500 KES | Total Debt = 5,000 KES (double-counted) | **FAIL** |
| 9 | Fuliza Available Balance Headroom | Limit = 5,000 KES, Balance = -2,500 KES, Used = 2,500 KES | Available = 2,500 KES | Available = 0.00 KES (double-subtracted) | **FAIL** |
| 10 | Negative Zero Formatting | `formatKES(-0.0)` | `"KES 0.00"` | `"KES 0.00"` | **PASS** |
| 11 | Unicode Minus Formatting | `formatKES(-650.0)` | `"−KES 650.00"` (`\u2212`) | `"−KES 650.00"` | **PASS** |
| 12 | Matatu Privacy Mode | `privacyMode: true` | `"••••••• KES"` | `"••••••• KES"` | **PASS** |
| 13 | Currency Prefix + Accounting Parentheses | `tryParseKES("KES (1,250.00)")` | `-1250.0` | `null` | **FAIL** |
| 14 | Database Atomic Rollback on Delete | Add expense, delete expense | Balance restored to original | Balance restored to original | **PASS** |
| 15 | Database Atomic Rollback on Transfer | Add transfer, delete transfer | Both source & dest balances restored | Both balances restored | **PASS** |

---

## 4. Verified Claims

1. **Static Analysis**: Verified via `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze`. Result: `No issues found! (ran in 6.4s)`.
2. **Automated Test Suite**: Verified via `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test`. Result: `00:36 +123: All tests passed!`.
3. **Kenyan Category Catalog**: Verified 17 expense categories and 9 income categories with exact Swahili/Kenyan terminology (`kplc_tokens`, `mama_mboga_groceries`, `nyama_choma_dining`, `matatu_transport_fuel`, `chama_table_banking`, `airtime_internet`, `loan_fuliza_repayment`, `sacco_dividends`, `business_hustle`, etc.).
4. **Pre-seeded Accounts**: Verified 4 default accounts (M-Pesa with Fuliza limit, Equity Bank, Cash in Wallet, Stima Sacco), with top 3 seeded for Free tier.
5. **Transfer Exclusion**: Verified that `calculateCashFlow` strictly ignores transactions where `type == TransactionType.transfer`.
6. **20-Block Safe-to-Spend Pacing**: Verified formula dividing remaining pool by remaining days and scaling to 0–20 blocks with overspend detection.
7. **SQLite Persistence & Rollback**: Verified database transaction encapsulation for ledger balance updates and rollback.

---

## 5. Coverage Gaps & Unverified Items

- **Coverage Gaps**:
  - `CurrencyFormatter.tryParseKES` does not parse compact formats (e.g. `Ksh 45K` -> `45000.0`). Risk: Low (compact format is primarily a display format).
  - Multi-currency transactions: Memobill assumes all accounts and transactions are in KES. Conforms to R3 requirements.
- **Unverified Items**: None. All components were directly inspected and tested.

---

## 6. Actionable Remediation Guidance

The M2 Worker should implement the following targeted corrections:

1. **`lib/domain/services/financial_calculator.dart`**:
   Adjust `calculateNetWorth` to prevent adding `acc.fulizaUsed` when `acc.balance < 0` already accounts for the debt:
   ```dart
   if (acc.fulizaUsed > 0.0) {
     if (acc.balance < 0.0) {
       final excessFuliza = math.max(0.0, acc.fulizaUsed - acc.balance.abs());
       debts += excessFuliza;
     } else {
       debts += acc.fulizaUsed;
     }
   }
   ```

2. **`lib/data/models/account_model.dart`**:
   Update `availableBalance` so negative balance does not double-subtract overdraft headroom:
   ```dart
   double get availableBalance {
     if (type == AccountType.mpesa && fulizaOverdraftLimit > 0) {
       final remainingOverdraft =
           (fulizaOverdraftLimit - fulizaUsed).clamp(0.0, fulizaOverdraftLimit);
       if (balance < 0) {
         return remainingOverdraft;
       }
       return balance + remainingOverdraft;
     }
     return balance;
   }
   ```

3. **`lib/core/utils/currency_formatter.dart`**:
   In `tryParseKES`, strip currency prefixes and whitespace before evaluating accounting parentheses or signs, or re-evaluate parentheses after prefix removal.

4. **`test/unit/models_serialization_test.dart` & `test/unit/financial_calculator_test.dart`**:
   - Update line 58 of `models_serialization_test.dart` to assert `expect(account.availableBalance, 2500.0)`.
   - Add a test in `financial_calculator_test.dart` verifying net worth for an account with `balance: -2500.0` and `fulizaUsed: 2500.0` produces `totalDebts == 2500.0` (not 5000.0).
