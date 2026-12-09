# Milestone 2 Iteration 2 Handoff: Test Suite Alignment & Regression Remediation

**Author**: `teamwork_explorer` (M2 Explorer R2_3)  
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_r2_3`  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Status**: Hard Handoff (Investigation & Synthesis Complete)  
**Date**: 2026-11-02  

---

## 1. Observation

Direct empirical observations from code inspection and test execution:

1. **`test/unit/models_serialization_test.dart:58`**:
   Line 58 contains:
   ```dart
   expect(account.availableBalance, -2500.0 + 2500.0);
   ```
   The test sets `balance: -2500.0, fulizaOverdraftLimit: 5000.0, fulizaUsed: 2500.0`. The expression `-2500.0 + 2500.0` evaluates to `0.0`, asserting that an overdrawn user with 2,500 KES unused overdraft limit has `0.0 KES` available balance.

2. **`test/unit/m2_adversarial_stress_test.dart` Lines 63–93**:
   Tests 6 and 7 assert Dart runtime exceptions rather than graceful degradations:
   ```dart
   // Line 66:
   expect(() => CurrencyFormatter.formatCompact(double.nan), throwsA(isA<UnsupportedError>()));
   // Line 71:
   expect(() => CurrencyFormatter.formatKES(double.nan, compact: true), throwsA(isA<UnsupportedError>()));
   // Line 78:
   expect(() => CurrencyFormatter.formatCompact(double.infinity), throwsA(isA<UnsupportedError>()));
   // Line 82:
   expect(() => CurrencyFormatter.formatCompact(-double.infinity), throwsA(isA<UnsupportedError>()));
   // Line 86:
   expect(() => CurrencyFormatter.formatKES(double.infinity, compact: true), throwsA(isA<UnsupportedError>()));
   // Line 90:
   expect(() => CurrencyFormatter.formatKES(-double.infinity, compact: true), throwsA(isA<UnsupportedError>()));
   ```

3. **`test/unit/m2_adversarial_stress_test.dart` Lines 144–153**:
   Test 13 asserts that accounting parentheses with prefix fails to parse:
   ```dart
   // Line 152:
   expect(CurrencyFormatter.tryParseKES('KES (1,250.00)'), isNull);
   ```

4. **`test/unit/m2_adversarial_stress_test.dart` Lines 155–187**:
   Test 14 asserts that `tryParseKES` allows non-finite strings and crashes downstream calculators:
   ```dart
   // Line 158:
   expect(parsedNaN?.isNaN, isTrue, reason: 'tryParseKES allows NaN string without sanitization');
   // Line 161:
   expect(parsedInf?.isInfinite, isTrue, reason: 'tryParseKES allows Infinity string without sanitization');
   // Line 185:
   expect(() => FinancialCalculator.calculateSafeToSpend(...), throwsA(isA<UnsupportedError>()));
   ```

5. **Empirical Baseline Test Suite**:
   Command: `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test`  
   Result: `00:23 +148: All tests passed!`  
   Breakdown: 55 widget tests + 68 standard unit tests + 25 adversarial tests = 148 passing tests.

---

## 2. Logic Chain

1. **Test Failure Mechanism on Code Fix (From Observations 1–4)**:
   - When `m2_worker` applies the surgical fix formulated by `m2_explorer_r2_1` (`lib/data/models/account_model.dart:89-96`, where `balance < 0` returns `remainingOverdraft`), `Account.availableBalance` for `acc_fuliza` will evaluate to `2500.0`.
   - If line 58 of `models_serialization_test.dart` remains `expect(account.availableBalance, -2500.0 + 2500.0)` (which evaluates to `0.0`), the test will fail with `Expected: <0.0> Actual: <2500.0>`.
   - Similarly, when `m2_worker` applies the surgical fix formulated by `m2_explorer_r2_2` (`lib/core/utils/currency_formatter.dart` and `lib/domain/services/financial_calculator.dart`), `formatCompact(double.nan)` and `formatCompact(double.infinity)` will no longer throw `UnsupportedError`, `tryParseKES('KES (1,250.00)')` will parse to `-1250.0`, and `tryParseKES('NaN')` will return `null`.
   - Consequently, Tests 6, 7, 13, and 14 in `m2_adversarial_stress_test.dart` will fail if their expectations are not aligned with the remediated behavior.

2. **Alignment Strategy for `models_serialization_test.dart:58`**:
   - Update line 58 to: `expect(account.availableBalance, 2500.0);`
   - Rationale: The limit is 5,000.0 KES and drawn overdraft is 2,500.0 KES. Remaining borrowing power is 5,000.0 - 2,500.0 = 2,500.0 KES.

3. **Alignment Strategy for `m2_adversarial_stress_test.dart`**:
   - **Test 6**: Change `throwsA(isA<UnsupportedError>())` to `expect(CurrencyFormatter.formatCompact(double.nan), 'Ksh NaN')` and `expect(CurrencyFormatter.formatKES(double.nan, compact: true), 'Ksh NaN')`.
   - **Test 7**: Change `throwsA(isA<UnsupportedError>())` to expect `'Ksh ∞'` and `'−Ksh ∞'`.
   - **Test 13**: Change line 152 from `isNull` to `expect(CurrencyFormatter.tryParseKES('KES (1,250.00)'), -1250.0)` and `expect(CurrencyFormatter.parseKES('KES (1,250.00)'), -1250.0)`.
   - **Test 14**: Change assertions to expect `isNull` for `tryParseKES('NaN')`, `tryParseKES('Infinity')`, and `tryParseKES('-Infinity')`; `0.0` for `parseKES`; and verify `FinancialCalculator.calculateSafeToSpend` returns normally with safe fallback.

4. **Reaching 153+ Passing Tests (From Observation 5)**:
   - Baseline suite has 148 passing tests.
   - Aligning the 4 adversarial tests keeps all 148 existing tests passing.
   - Adding 5 dedicated regression tests in `m2_adversarial_stress_test.dart` (Net Worth overdraft deduplication, multi-scenario available balance, `formatRetail` non-finite stability, `calculateCashFlow` non-finite filtering, and `calculateSafeToSpend` non-finite fallback) increases total tests to **153 tests**.

---

## 3. Caveats

- **No Caveats on Test Invariants**: The aligned test cases enforce the mathematical contracts defined in `PROJECT.md` and Kenyan mobile banking rules.
- **Dependency on Peer Fixes**: The aligned tests assume the implementation patches from `m2_explorer_r2_1/analysis.md` and `m2_explorer_r2_2/analysis.md` are applied concurrently by `m2_worker`.

---

## 4. Conclusion

The test suite must be aligned simultaneously with the implementation patches:
1. Update `test/unit/models_serialization_test.dart:58` to expect `2500.0`.
2. Align Tests 6, 7, 13, and 14 in `test/unit/m2_adversarial_stress_test.dart` to assert graceful formatting (`'Ksh NaN'`, `'Ksh ∞'`), accounting parsing (`-1250.0`), and non-finite rejection (`null` / `0.0`).
3. Append 5 new stress test cases to `test/unit/m2_adversarial_stress_test.dart` to expand coverage to 153+ tests.

---

## 5. Verification Method

1. **Verify Static Analysis**:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter analyze
   ```
   *Expected*: `No issues found!`

2. **Verify Aligned Model Serialization Tests**:
   ```bash
   flutter test test/unit/models_serialization_test.dart
   ```
   *Expected*: All 18 tests pass cleanly.

3. **Verify Aligned Adversarial Stress Tests**:
   ```bash
   flutter test test/unit/m2_adversarial_stress_test.dart
   ```
   *Expected*: All 30 tests (25 aligned + 5 added) pass cleanly.

4. **Verify Full Automated Test Suite**:
   ```bash
   flutter test
   ```
   *Expected*: `All 153 tests passed! (0 failures, 0 errors, 0 skipped)`.
