# Milestone 2 Iteration 2 Review & Adversarial Stress Report

**Reviewer**: `m2_reviewer_r2_2` (Reviewer & Adversarial Critic)  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models (Iteration 2 Gate)  
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_reviewer_r2_2`  
**Verdict**: **`APPROVE`**  
**Date**: 2026-11-02  

---

## 1. Observation

Direct observations from independent code inspection, verification commands, and test executions:

1. **Static Analysis Results**:
   - Command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze`
   - Output:
     ```
     Analyzing memobill...
     No issues found! (ran in 7.1s)
     ```
   - Total errors: 0, Total warnings: 0, Total lints: 0.

2. **Automated Test Suite Execution**:
   - Command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test`
   - Output:
     ```
     00:40 +153: All tests passed!
     ```
   - Total tests executed: 153. Passing: 153. Failing: 0. Skipped: 0. Pass rate: 100%.

3. **Code Inspection - `CurrencyFormatter` (`lib/core/utils/currency_formatter.dart`)**:
   - Lines 82–88 in `formatRetail`:
     ```dart
     if (amount.isNaN) return '$retailPrefix NaN';
     if (amount.isInfinite) {
       final String sign = amount.isNegative
           ? unicodeMinus
           : (isSigned ? '+' : '');
       return '$sign$retailPrefix ∞';
     }
     ```
   - Lines 121–127 in `formatCompact`:
     ```dart
     if (amount.isNaN) return '$prefix NaN';
     if (amount.isInfinite) {
       final String sign = amount.isNegative
           ? unicodeMinus
           : (isSigned ? '+' : '');
       return '$sign$prefix ∞';
     }
     ```
   - Lines 206–234 in `tryParseKES`:
     Dual-stage accounting parentheses handling successfully extracts negative sign before or after currency prefix removal (e.g. `(1,250.00)`, `(KES 1,250.00)`, and `KES (1,250.00)` all parse cleanly to `-1250.0`).
   - Line 250 in `tryParseKES`:
     ```dart
     final double? parsed = double.tryParse(sanitized);
     if (parsed == null || !parsed.isFinite) return null;
     ```
     Explicit rejection of `NaN`, `Infinity`, and `-Infinity` strings.

4. **Code Inspection - `FinancialCalculator` (`lib/domain/services/financial_calculator.dart`)**:
   - Lines 188–190 in `calculateCashFlow`:
     ```dart
     if (!tx.amount.isFinite) {
       continue;
     }
     ```
     Filters non-finite transaction amounts, preventing pollution of cash inflows, outflows, and savings rate.
   - Lines 224–228 in `calculateSafeToSpend`:
     ```dart
     if (!monthlyDiscretionaryBudget.isFinite ||
         !spentToDate.isFinite ||
         !spentToday.isFinite) {
       return SafeToSpend.zero;
     }
     ```
   - Lines 246–247 in `calculateSafeToSpend`:
     ```dart
     final ratio = spentToday / dailyAllowance;
     blocks = ratio.isFinite ? (ratio * 20).round().clamp(0, 20) : 0;
     ```
     Guards `.round()` against division artifacts, ensuring safe 20-block computation.
   - Lines 312–324 in `calculateNetWorth`:
     ```dart
     for (final acc in accounts) {
       if (acc.balance > 0.0) {
         assets += acc.balance;
       } else if (acc.balance < 0.0) {
         debts += math.max(acc.balance.abs(), acc.fulizaUsed);
       }
       if (acc.balance >= 0.0 && acc.fulizaUsed > 0.0) {
         debts += acc.fulizaUsed;
       }
     }
     ```
     Deduplicates Fuliza overdraft obligations against negative balances.

5. **Code Inspection - `Account.availableBalance` (`lib/data/models/account_model.dart`)**:
   - Lines 89–98:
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
     Eliminates double deduction of overdrawn balances from borrowing capacity.

6. **Integrity Audit**:
   - No hardcoded string checks or test-specific fixtures in `CurrencyFormatter` or `FinancialCalculator`.
   - No mock/facade implementations.
   - Genuine independent test execution verified in full.

---

## 2. Logic Chain

1. **Non-Finite Value Handling**:
   - Observation 3 shows explicit checks for `amount.isNaN` and `amount.isInfinite` at the entry points of `formatCompact` and `formatRetail`.
   - In Dart, calling `.round()` on `double.nan` or `double.infinity` triggers an uncatchable `UnsupportedError`. Because the non-finite guard precedes any calculation involving `.round()`, these formatters will never throw `UnsupportedError`.
   - In `tryParseKES`, checking `!parsed.isFinite` ensures toxic tokens like `"NaN"` or `"Infinity"` resolve to `null`, preventing corrupted doubles from propagating into domain entities.
   - In `calculateSafeToSpend` and `calculateCashFlow`, checking `.isFinite` on inputs and intermediate ratios prevents runtime crashes and financial calculation corruption.

2. **Accounting Parentheses Parsing**:
   - Commercial Kenyan ledgers express negative balances in multiple formats: `(1,250.00)`, `(KES 1,250.00)`, and `KES (1,250.00)`.
   - Observation 3 confirms the parsing logic tests for outer parentheses before stripping the currency prefix (`KES`, `Ksh`, `SH`), and also checks for parentheses immediately following prefix removal.
   - This ensures both prefix-inside-parentheses and prefix-outside-parentheses formats correctly set `isNegative = true` and produce the expected negative double value.

3. **Overdrawn Account and Net Worth Accounting Accuracy**:
   - An overdrawn M-Pesa account balance of `-2500.0` with `fulizaUsed = 2500.0` represents a single debt liability of 2,500 KES.
   - Taking `math.max(acc.balance.abs(), acc.fulizaUsed)` when `acc.balance < 0.0` ensures the liability is recorded exactly once as 2,500 KES rather than 5,000 KES.
   - For `Account.availableBalance`, returning `remainingOverdraft` directly when `balance < 0` accurately reflects that the user has `5000.0 - 2500.0 = 2500.0` KES left to draw, without double-subtracting the negative balance.

4. **Static Analysis & Regression Freedom**:
   - Observations 1 and 2 verify that all 153 tests pass cleanly and static analysis reports 0 issues.
   - Zero behavioral regressions or API contract breaks were introduced.

---

## 3. Caveats

- **Suffix Currency Notation**: `tryParseKES` does not parse trailing currency suffixes (e.g., `"1250 KES"` or `"1250/="`). This is an intentional design choice documented in the test suite (`test/unit/m2_adversarial_stress_test.dart:205–209`), as Memobill standardizes on prefix notation (`KES 1,250` or `Ksh 1,250`).
- **Review Scope Boundary**: This review is strictly confined to Milestone 2 core financial engine, localization models, and currency formatting robustness. UI widget implementations and database persistence layer will be reviewed under their respective milestone gates.

---

## 4. Conclusion

The robustness remediation performed in Milestone 2 Iteration 2 is complete, verified, and adheres to all architectural requirements and integrity standards.

- `CurrencyFormatter.formatCompact` and `formatRetail` handle `NaN`, `Infinity`, and `-Infinity` safely.
- `CurrencyFormatter.tryParseKES` rejects non-finite strings and accurately parses accounting parentheses in all prefix arrangements.
- `FinancialCalculator.calculateSafeToSpend` and `calculateCashFlow` are fully guarded against non-finite arithmetic.
- `Account.availableBalance` and `FinancialCalculator.calculateNetWorth` accurately compute borrowing headroom and debt liabilities without duplication.
- Static analysis reports 0 issues; all 153 unit and widget tests pass.

**Verdict**: **`APPROVE`**

---

## 5. Verification Method

To independently reproduce the verification:

1. **Run Static Analysis**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze
   ```
   *Expected Result*: `No issues found! (ran in ~7s)`

2. **Run Automated Test Suite**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test
   ```
   *Expected Result*: `+153: All tests passed!`

3. **Verify Target Code Paths**:
   - `lib/core/utils/currency_formatter.dart` (lines 80–88, 120–127, 206–252)
   - `lib/domain/services/financial_calculator.dart` (lines 188–190, 224–248, 312–324)
   - `lib/data/models/account_model.dart` (lines 89–98)
   - `test/unit/m2_adversarial_stress_test.dart` (lines 63–89, 127–185, 352–495)
