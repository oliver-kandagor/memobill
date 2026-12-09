# Milestone 2 Reviewer Handoff Report

**Author**: `teamwork_reviewer` (Reviewer & Adversarial Critic)  
**Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Date**: 2026-11-02  
**Verdict**: **REQUEST_CHANGES**

---

## 1. Observation

Direct tool invocations and verbatim outputs observed during review:

1. **Static Analysis Failure**:
   - Command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze`
   - Output:
     ```
     Analyzing memobill...
     warning • Unused import: 'package:memobill/data/models/category_model.dart'. Try removing the import directive • test/unit/m2_adversarial_stress_test.dart:8:8 • unused_import

     1 issue found. (ran in 9.9s)
     ```
   - Exit code: `1`

2. **Automated Test Suites**:
   - Baseline suite command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test`
   - Output: `00:36 +123: All tests passed!`
   - Adversarial suite command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/m2_adversarial_stress_test.dart`
   - Output: `00:01 +26: All tests passed!`

3. **Critical Code Observation — Double Counting in `FinancialCalculator.calculateNetWorth`**:
   - File: `lib/domain/services/financial_calculator.dart`, lines 303–315:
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
   - Correlation with Database/Repository state (`lib/data/datasources/database_helper.dart:345-356` & `lib/data/repositories/finance_repository_impl.dart:227-238`):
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
   - When an M-Pesa account is overdrawn by 2,500 KES, `balance` is `-2500.0` and `fulizaUsed` is `2500.0`. `debts` receives `balance.abs()` (2,500) PLUS `fulizaUsed` (2,500), totaling 5,000 KES of debt for a 2,500 KES overdraft.

4. **Critical Code Observation — Double Deduction in `Account.availableBalance`**:
   - File: `lib/data/models/account_model.dart`, lines 89–96:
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
   - On an overdrawn account with `fulizaOverdraftLimit: 10000.0`, `fulizaUsed: 2500.0`, and `balance: -2500.0`, `remainingOverdraft` is `7500.0`. `balance + remainingOverdraft` evaluates to `-2500.0 + 7500.0 = 5000.0` instead of `7500.0`. The used overdraft amount is deducted twice (`fulizaOverdraftLimit - 2 * fulizaUsed`), and drawing more than 50% of the limit causes `availableBalance` to calculate as negative.

5. **Non-Finite Number Crash in `CurrencyFormatter.formatCompact`**:
   - `CurrencyFormatter.tryParseKES("NaN")` produces `double.nan`.
   - `CurrencyFormatter.formatCompact(double.nan)` and `CurrencyFormatter.formatCompact(double.infinity)` throw `UnsupportedError: Unsupported operation: Infinity or NaN toInt` in `_formatCompactUnit` (line 157).

---

## 2. Logic Chain

1. **Premise 1 (Mathematical Accuracy)**: A financial engine must accurately calculate liabilities and available funds.
2. **Observation 3 shows** that `calculateNetWorth` adds both `balance.abs()` and `fulizaUsed` when `balance < 0` and `fulizaUsed > 0`. Because `DatabaseHelper` and `FinanceRepositoryImpl` set `fulizaUsed = -newBalance`, both variables hold the exact same overdraft debt. Adding both doubles the user's reported debts from Fuliza.
3. **Presentation Impact**: `totalBalanceProvider` derives from `netWorth.totalAssets - netWorth.totalDebts`. Due to step 2, any user utilizing Fuliza overdraft will see their Total Balance penalized by twice the drawn amount on the Home Dashboard.
4. **Observation 4 shows** that `Account.availableBalance` adds negative `balance` to `(fulizaOverdraftLimit - fulizaUsed)`. Because `balance == -fulizaUsed`, this subtracts `fulizaUsed` twice. A user with 4,000 KES remaining overdraft limit on a 10,000 KES facility will be reported as having a negative available balance (-2,000 KES).
5. **Observation 1 shows** that `flutter analyze` currently fails with exit code 1 due to an unused import in `test/unit/m2_adversarial_stress_test.dart`, violating the acceptance criterion of zero static analysis warnings.
6. **Conclusion**: While the architecture, models, serialization, category taxonomy, and test scaffolding are authentic and well-constructed with no integrity violations, the mathematical defects in Fuliza calculations and the static analysis error require changes before Milestone 2 can be approved.

---

## 3. Caveats

- **Parallel Worker Ingestion**: The file `test/unit/m2_adversarial_stress_test.dart` containing the unused import was introduced by parallel test activities during this turn.
- **Milestone 4 Scope**: `MonetizationService` is scheduled for Milestone 4 in `PROJECT.md`; its absence in M2 is by design and not a defect.
- No other caveats.

---

## 4. Conclusion

**Verdict: REQUEST_CHANGES**

Milestone 2 cannot be approved in its current state due to two critical mathematical bugs in Kenyan Fuliza overdraft handling and a static analysis warning. The changes required are well-isolated and straightforward:

1. **Fix `FinancialCalculator.calculateNetWorth`** (`lib/domain/services/financial_calculator.dart`): Prevent double-counting when an account's negative balance is already represented by `fulizaUsed`.
2. **Fix `Account.availableBalance`** (`lib/data/models/account_model.dart`): Correct the formula so that when `balance < 0`, `availableBalance` accurately reflects remaining overdraft (`fulizaOverdraftLimit - fulizaUsed`).
3. **Harden `CurrencyFormatter`** (`lib/core/utils/currency_formatter.dart`): Guard against `NaN` and `Infinity` in `tryParseKES` and `formatCompact`.
4. **Clean up imports**: Remove the unused `Category` import in `test/unit/m2_adversarial_stress_test.dart` to restore zero-warning static analysis.

---

## 5. Verification Method

To independently verify the issues and subsequent fixes:

```bash
# 1. Verify static analysis (must report zero issues)
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze

# 2. Run all unit and widget tests
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test

# 3. Test the Fuliza double-counting edge case specifically:
# Create an account with balance: -2500.0, fulizaOverdraftLimit: 10000.0, fulizaUsed: 2500.0
# Expected net worth: totalDebts == 2500.0 (NOT 5000.0)
# Expected available balance: 7500.0 (NOT 5000.0)
```
