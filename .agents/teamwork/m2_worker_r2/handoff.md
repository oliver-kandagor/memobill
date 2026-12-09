# Milestone 2 Iteration 2 Remediation Handoff Report

**Author**: `m2_worker_r2` (Implementer / QA / Specialist)  
**Task**: Milestone 2 Iteration 2 Remediation  
**Date**: 2026-11-02  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_worker_r2`

---

## 1. Observation

Direct observations from analysis, code inspection, and execution before and after remediation:

1. **`Account.availableBalance` Double-Deduction**:
   - In `lib/data/models/account_model.dart` (lines 89–96):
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
     When an M-Pesa account balance is negative (e.g. `balance = -2500.0`, `fulizaUsed = 2500.0`, `fulizaOverdraftLimit = 5000.0`), `remainingOverdraft = 2500.0`. Returning `balance + remainingOverdraft` resulted in `-2500.0 + 2500.0 = 0.0`, double-deducting the overdraft liability from the user's available borrowing capacity.

2. **`FinancialCalculator.calculateNetWorth` Debt Double-Counting**:
   - In `lib/domain/services/financial_calculator.dart` (lines 303–315):
     ```dart
     for (final acc in accounts) {
       if (acc.balance > 0.0) {
         assets += acc.balance;
       } else if (acc.balance < 0.0) {
         debts += acc.balance.abs();
       }

       if (acc.fulizaUsed > 0.0) {
         debts += acc.fulizaUsed;
       }
     }
     ```
     When an account was overdrawn (e.g. `balance = -2500.0`, `fulizaUsed = 2500.0`), `debts` accrued `2500.0` from `acc.balance.abs()` AND another `2500.0` from `acc.fulizaUsed`, totalling `5000.0` KES debt instead of `2500.0` KES.

3. **`FinancialCalculator.calculateSafeToSpend` Non-Finite Inputs**:
   - In `lib/domain/services/financial_calculator.dart` (lines 236–238):
     Calling `.round()` on `double.nan` or `double.infinity` in `(ratio * 20).round()` threw `UnsupportedError: Unsupported operation: Infinity or NaN toInt`.

4. **`CurrencyFormatter` Non-Finite & Accounting Parentheses Vulnerabilities**:
   - In `lib/core/utils/currency_formatter.dart`:
     - `formatCompact` crashed with `UnsupportedError` on `double.nan` and `double.infinity` due to calling `.round()`.
     - `formatRetail` called `(cleanAmount * 100).round()`, which crashed on `double.nan` and `double.infinity`.
     - `tryParseKES` checked for outer parentheses before stripping currency prefixes (`'KES '`), causing `"KES (1,250.00)"` to fail parsing and return `null`.
     - `tryParseKES` accepted strings `"NaN"`, `"Infinity"`, `"-Infinity"` because `double.tryParse` succeeded, but `parsed.isFinite` was not checked.

5. **Test Expectation Misalignment**:
   - `test/unit/models_serialization_test.dart:58` asserted `expect(account.availableBalance, -2500.0 + 2500.0);` (which was self-certifying against the buggy getter).
   - `test/unit/m2_adversarial_stress_test.dart` contained 4 tests asserting uncaught exceptions or failure to parse accounting formats.

6. **Static Analysis & Test Execution Results**:
   - Command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze`
     Result: `No issues found! (ran in 5.6s)` (0 errors, 0 warnings).
   - Command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test`
     Result: `00:23 +153: All tests passed!` (153 tests executed, 100% pass rate across all unit and widget tests).

---

## 2. Logic Chain

1. **Available Balance Correction**:
   - In Kenyan mobile money, when an M-Pesa account balance is negative ($B < 0$), cash is zero and the drawn overdraft liability is $|B| = U$.
   - The user's available purchasing capacity is the remaining overdraft credit: $L - U = \text{fulizaOverdraftLimit} - \text{fulizaUsed}$.
   - Adding negative balance $B$ to $(L - U)$ subtracted $U$ twice ($L - 2U$).
   - Guarding `if (balance < 0) return remainingOverdraft;` ensures the remaining credit is returned accurately without double deduction.

2. **Net Worth Calculation Correction**:
   - A negative balance represents an existing liability of $|B|$. For an M-Pesa account, this negative balance typically corresponds to the drawn Fuliza overdraft ($U$).
   - If $|B|$ and $U$ are both added unconditionally to `debts`, the same economic obligation is counted twice.
   - When $B < 0$, taking $\max(|B|, U)$ captures the true debt liability without duplication, while accommodating any excess negative balance (e.g. fees) or excess Fuliza ledger entries.
   - For $B \ge 0$, any uncollected Fuliza debt ($U > 0$) is properly added to debts.

3. **Non-Finite Arithmetic Hardening**:
   - In `CurrencyFormatter.formatCompact` and `formatRetail`, IEEE 754 non-finite values (`NaN`, `Infinity`, `-Infinity`) are guarded at method entry. `NaN` returns `'$prefix NaN'`, while `Infinity` and `-Infinity` format to `'$sign$prefix ∞'`.
   - In `CurrencyFormatter.tryParseKES`, `parsed == null || !parsed.isFinite` ensures non-finite strings cannot infiltrate downstream domain models.
   - In `FinancialCalculator.calculateSafeToSpend`, non-finite parameters immediately return `SafeToSpend.zero`, and the ratio calculation safely checks `ratio.isFinite`.
   - In `FinancialCalculator.calculateCashFlow`, transactions with `!tx.amount.isFinite` are skipped.

4. **Accounting Format Parsing**:
   - Financial statements often format negative currency as `KES (1,250.00)` or `Ksh (1,250.00)`.
   - By trimming prefixes both before and after parentheses inspection, `tryParseKES` safely extracts the negative sign and magnitude regardless of whether the prefix is outside or inside parentheses.

5. **Test Suite Verification**:
   - Updating `test/unit/models_serialization_test.dart:58` aligns the expectation to `2500.0`.
   - Updating `test/unit/m2_adversarial_stress_test.dart` aligns the 4 adversarial tests to verify graceful non-finite handling and accounting parentheses parsing.
   - Adding 5 dedicated regression tests brings the total suite count to 153 tests, all passing with zero warnings.

---

## 3. Caveats

No caveats. All modifications were strictly surgical, zero external dependencies were introduced, and all public API contracts specified in `PROJECT.md` were preserved without regression.

---

## 4. Conclusion

All 4 defects from Milestone 2 Iteration 1 have been completely resolved:
1. `Account.availableBalance` accurately calculates remaining borrowing capacity for overdrawn M-Pesa wallets.
2. `FinancialCalculator.calculateNetWorth` deduplicates negative balance and Fuliza overdraft debt.
3. `FinancialCalculator.calculateSafeToSpend`, `CurrencyFormatter.formatCompact`, `formatRetail`, and `tryParseKES` are completely immune to `NaN`, `Infinity`, and format variations like `"KES (1,250.00)"`.
4. Automated test suite expanded to 153 unit and widget tests with 100% pass rate and 0 analyze issues.

---

## 5. Verification Method

To independently verify the implementation:

1. **Static Analysis**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze
   ```
   *Expected*: `No issues found!`

2. **Automated Test Suite**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test
   ```
   *Expected*: `153: All tests passed!`

3. **Target Files to Inspect**:
   - `lib/data/models/account_model.dart` (lines 89–98)
   - `lib/domain/services/financial_calculator.dart` (lines 185–252, 310–330)
   - `lib/core/utils/currency_formatter.dart` (lines 75–125, 200–245)
   - `test/unit/models_serialization_test.dart` (line 58)
   - `test/unit/m2_adversarial_stress_test.dart` (lines 63–95, 130–175, 350–495)
