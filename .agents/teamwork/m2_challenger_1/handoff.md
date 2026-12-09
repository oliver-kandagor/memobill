# Milestone 2 Adversarial Verification Handoff Report

**Author**: `teamwork_challenger` (M2 Challenger 1)  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Status**: **REJECTED (Action Required)**  
**Verdict**: **REJECT**  
**Date**: 2026-11-02  

---

## 1. Observation

Direct tool invocations and verbatim outputs observed during empirical adversarial stress-testing:

1. **Static Analysis**:
   Command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze`
   Output:
   ```
   Analyzing memobill...
   No issues found! (ran in 4.3s)
   ```

2. **Automated Test Suite**:
   Command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test`
   Output:
   ```
   00:20 +148: All tests passed!
   ```
   Total: 148 tests executed (123 baseline tests + 25 new adversarial stress tests in `test/unit/m2_adversarial_stress_test.dart`), 0 failures.

3. **Verbatim Runtime Exception 1 (Crash on `NaN` in `formatCompact`)**:
   Target: `CurrencyFormatter.formatCompact(double.nan)` and `CurrencyFormatter.formatKES(double.nan, compact: true)`
   Location: `lib/core/utils/currency_formatter.dart:155`
   Output:
   ```
   Unsupported operation: Infinity or NaN toInt
   dart:core                                                   double.round
   package:memobill/core/utils/currency_formatter.dart 155:45  CurrencyFormatter._formatCompactUnit
   package:memobill/core/utils/currency_formatter.dart 132:25  CurrencyFormatter.formatCompact
   ```

4. **Verbatim Runtime Exception 2 (Crash on `Infinity` in `formatCompact`)**:
   Target: `CurrencyFormatter.formatCompact(double.infinity)` and `CurrencyFormatter.formatKES(double.infinity, compact: true)`
   Location: `lib/core/utils/currency_formatter.dart:152`
   Output:
   ```
   Unsupported operation: Infinity or NaN toInt
   dart:core                                                   double.round
   package:memobill/core/utils/currency_formatter.dart 152:21  CurrencyFormatter._formatCompactUnit
   package:memobill/core/utils/currency_formatter.dart 132:25  CurrencyFormatter.formatCompact
   ```

5. **Verbatim Behavior 3 (`tryParseKES` Leaking `NaN` and `Infinity`)**:
   Target: `CurrencyFormatter.tryParseKES("NaN")` and `CurrencyFormatter.tryParseKES("Infinity")`
   Location: `lib/core/utils/currency_formatter.dart:223`
   Output:
   ```
   tryParseKES("NaN") -> NaN (isFinite: false, isNaN: true)
   tryParseKES("Infinity") -> Infinity (isFinite: false, isInfinite: true)
   tryParseKES("-Infinity") -> -Infinity (isFinite: false, isInfinite: true)
   ```

6. **Verbatim Downstream Crash in `FinancialCalculator.calculateSafeToSpend` on Parsed `NaN`**:
   Target: `FinancialCalculator.calculateSafeToSpend(monthlyDiscretionaryBudget: 10000.0, spentToday: CurrencyFormatter.parseKES('NaN'), daysRemainingInMonth: 10)`
   Location: `lib/domain/services/financial_calculator.dart:238`
   Output:
   ```
   Unsupported operation: Infinity or NaN toInt
   dart:core                                                      double.round
   package:memobill/domain/services/financial_calculator.dart 238:29 FinancialCalculator.calculateSafeToSpend
   ```

7. **Verbatim Behavior 4 (`tryParseKES` Failing Accounting Parentheses with Prefix)**:
   Location: `lib/core/utils/currency_formatter.dart:192`
   Output:
   ```
   tryParseKES("(1,250.00)") -> -1250.0
   tryParseKES("(KES 1,250.00)") -> -1250.0
   tryParseKES("KES (1,250.00)") -> null
   ```

8. **Verbatim Behavior 5 (Colloquial Suffix Rejection)**:
   Location: `lib/core/utils/currency_formatter.dart:207`
   Output:
   ```
   tryParseKES("1250 KES") -> null
   tryParseKES("1250/=") -> null
   tryParseKES("KES 1250/=") -> null
   ```

---

## 2. Logic Chain

1. **Premise**: In personal finance software, numeric formatters and parsers must never crash the host application with uncaught runtime exceptions when provided extreme numerical inputs (`NaN`, `Infinity`) or valid localized text inputs.
2. **Observation -> Deduction 1 (Compact Formatting Crash)**:
   - Observation 3 & 4 demonstrate that `CurrencyFormatter.formatCompact` directly calls `.round()` on `inB` (lines 152 and 155 of `lib/core/utils/currency_formatter.dart`).
   - When `amount` is `NaN` or `Infinity`, `val.round()` attempts to convert `NaN` or `Infinity` to an integer (`toInt`), which Dart strictly forbids and throws `UnsupportedError`.
   - Therefore, displaying compact currency on any dashboard, safe-to-spend card, or chart with an uninitialized or divided-by-zero value causes an uncaught application crash.
3. **Observation -> Deduction 2 (NaN Injection & Downstream Calculation Crash)**:
   - Observation 5 shows `CurrencyFormatter.tryParseKES("NaN")` returning `NaN` instead of `null` because Dart's `double.tryParse` parses `"NaN"` to `double.nan`.
   - Observation 6 proves that when `NaN` is parsed into a `Transaction` and processed by `FinancialCalculator.calculateSafeToSpend`, line 238 computes `ratio = spentToday / dailyAllowance` (which is `NaN`) and invokes `(ratio * 20).round()`.
   - This throws another uncaught `UnsupportedError: Infinity or NaN toInt`, crashing the Safe-to-Spend 20-block widget.
4. **Observation -> Deduction 3 (Prefix Parentheses Order)**:
   - In Observation 7, `sanitized.startsWith('(')` occurs before `sanitized.replaceAll(...)` removes the `'KES'` prefix.
   - For `"KES (1,250.00)"`, it does not start with `'('` and thus skips the parentheses handler. When the `'KES'` prefix is later removed, the parentheses are never parsed, causing `double.tryParse("(1250.00)")` to fail and return `null`.
   - In Kenyan banking statements, `"KES (1,250.00)"` is a standard debit representation.

---

## 3. Caveats

- **No Caveats Regarding Tested Scope**: `CurrencyFormatter` and `KenyanDefaults` were exhaustively tested across 25 adversarial cases.
- **Robust Areas Confirmed**:
  - The 26 Kenyan categories (17 expense, 9 income) have 0 ID collisions, 0 name collisions, 0 duplicate subcategories, and 0 orphaned keyword mappings.
  - The keyword resolver correctly implements longest-match precedence (e.g. resolving `'Stima Sacco Dividend deposit'` to `sacco_dividends` rather than `kplc_tokens`).
  - Privacy masking (`••••••• KES`) is 100% consistent across all formatting methods and safely returns `null` on parse.
  - The Unicode minus glyph `\u2212` (code unit `0x2212`) is strictly enforced on all negative amounts and is distinct from ASCII hyphen `\u002D`.

---

## 4. Conclusion

**Final Verdict**: **REJECT**

Milestone 2 cannot be approved in its current state because of:
1. **Critical Crash Flaw**: `CurrencyFormatter.formatCompact` and `CurrencyFormatter.formatKES(..., compact: true)` throw uncaught `UnsupportedError` exceptions on `double.nan` and `double.infinity`.
2. **High Severity Vulnerability**: `CurrencyFormatter.tryParseKES` allows `"NaN"` and `"Infinity"` strings to enter domain models, crashing `FinancialCalculator.calculateSafeToSpend`.
3. **Medium Severity Parsing Defect**: `CurrencyFormatter.tryParseKES` fails to parse `"KES (1,250.00)"` accounting parentheses.

The implementer (`teamwork_worker`) must resolve these issues before Milestone 2 can be approved.

### Actionable Fixes for Implementer:

1. **In `lib/core/utils/currency_formatter.dart` (`formatCompact`)**:
   Add guard at top of method:
   ```dart
   if (amount.isNaN) return '$prefix NaN';
   if (amount.isInfinite) {
     return amount.isNegative ? '$unicodeMinus$prefix ∞' : '$prefix ∞';
   }
   ```

2. **In `lib/core/utils/currency_formatter.dart` (`tryParseKES`)**:
   - Ensure parsed result is finite:
     ```dart
     final double? parsed = double.tryParse(sanitized);
     if (parsed == null || !parsed.isFinite) return null;
     ```
   - Strip prefixes BEFORE checking accounting parentheses, or check for parentheses after prefix stripping:
     ```dart
     if (!isNegative && sanitized.startsWith('(') && sanitized.endsWith(')')) {
       isNegative = true;
       sanitized = sanitized.substring(1, sanitized.length - 1).trim();
     }
     ```

3. **In `lib/domain/services/financial_calculator.dart` (`calculateSafeToSpend`)**:
   Add finite guard:
   ```dart
   if (!monthlyDiscretionaryBudget.isFinite || !spentToday.isFinite) {
     return SafeToSpend.zero;
   }
   ```

---

## 5. Verification Method

To independently verify all findings and test suites:

1. Run the static analyzer:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter analyze
   ```
   Expected: `No issues found!`

2. Run the adversarial stress test suite:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter test test/unit/m2_adversarial_stress_test.dart
   ```
   Expected: 25/25 tests pass, confirming all empirical crash assertions and behavior captures.

3. Run the full project test suite:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter test
   ```
   Expected: 148/148 tests pass.
