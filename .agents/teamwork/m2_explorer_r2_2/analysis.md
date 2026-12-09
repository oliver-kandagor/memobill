# Milestone 2 Iteration 2 Analysis: CurrencyFormatter & FinancialCalculator Robustness Remediation

**Author**: `teamwork_explorer` (M2 Explorer R2_2)  
**Date**: 2026-11-02  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Subject Components**:
- `lib/core/utils/currency_formatter.dart`
- `lib/domain/services/financial_calculator.dart`  
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_r2_2`

---

## 1. Executive Summary

During Milestone 2 Iteration 1 Gate review, the Reviewer and Challenger teams issued a **REQUEST_CHANGES / REJECT** verdict due to critical robustness flaws in currency formatting and parsing:
1. **CRITICAL Process Crash**: `CurrencyFormatter.formatCompact` (and `formatKES(compact: true)`) throws an unhandled Dart `UnsupportedError: Unsupported operation: Infinity or NaN toInt` when given `double.nan` or `double.infinity`.
2. **HIGH Data Poisoning Vulnerability**: `CurrencyFormatter.tryParseKES` parses the strings `"NaN"`, `"Infinity"`, `"-Infinity"`, and `"+Infinity"` as valid doubles (`double.nan` and `double.infinity`), which bypasses validation and infects transactions and downstream calculations.
3. **MEDIUM Accounting Format Rejection**: `CurrencyFormatter.tryParseKES` returns `null` for `"KES (1,250.00)"` because accounting parentheses were evaluated strictly before currency prefix stripping, failing standard Kenyan bank and accounting statement formats.
4. **HIGH Secondary Calculation Crash**: `FinancialCalculator.calculateSafeToSpend` crashes with `UnsupportedError` at line 238 `(ratio * 20).round()` whenever `spentToday` or budget parameters are `NaN` or non-finite.
5. **CRITICAL Proactive Finding**: `CurrencyFormatter.formatRetail` also contains an unhandled `(cleanAmount * 100).round()` at line 83 which crashes on `NaN` / `Infinity` when `privacyMode == false`.

All defects have been isolated to exact line numbers. Surgical, zero-allocation guard strategies have been formulated that restore 100% mathematical and runtime safety without altering public API contracts.

---

## 2. Root Cause Analysis & Empirical Evidence

### 2.1 Defect 1: `formatCompact` Crash on `double.nan` and `double.infinity`

- **Location**: `lib/core/utils/currency_formatter.dart:119-133` and `150-160`
- **Mechanism**:
  1. For `amount = double.nan` or `amount = double.infinity`, the threshold comparisons `absVal < 1000.0`, `absVal < 1000000.0`, and `absVal < 1000000000.0` all evaluate to `false` in IEEE 754 arithmetic.
  2. Execution falls through to line 131: `final double inB = absVal / 1000000000.0;` and calls `_formatCompactUnit(inB, 'B')`.
  3. Inside `_formatCompactUnit`:
     - If `amount` is `double.infinity`, `val >= 100.0` is `true`. Line 152 evaluates `val.round()`. In Dart, calling `.round()` on `double.infinity` throws `UnsupportedError: Unsupported operation: Infinity or NaN toInt`.
     - If `amount` is `double.nan`, `val >= 100.0` is `false`. Line 155 evaluates `(val * 10).round()`. Calling `.round()` on `double.nan` throws `UnsupportedError: Unsupported operation: Infinity or NaN toInt`.
- **Contrast with `formatKES`**: Standard non-compact `formatKES` handles `NaN` and `Infinity` gracefully because `intl.NumberFormat` formats them to `'NaN'` and `'∞'`. `formatCompact` bypassed `NumberFormat` without equivalent guards.
- **Empirical Proof**:
  ```dart
  expect(() => CurrencyFormatter.formatCompact(double.nan), throwsA(isA<UnsupportedError>()));
  expect(() => CurrencyFormatter.formatCompact(double.infinity), throwsA(isA<UnsupportedError>()));
  expect(() => CurrencyFormatter.formatKES(double.nan, compact: true), throwsA(isA<UnsupportedError>()));
  ```

---

### 2.2 Defect 2: `tryParseKES` / `parseKES` Leaking `NaN` and `Infinity`

- **Location**: `lib/core/utils/currency_formatter.dart:223-228`
- **Mechanism**:
  1. Dart's standard `double.tryParse(sanitized)` parses `"NaN"`, `"Infinity"`, `"-Infinity"`, and `"+Infinity"` as valid non-null IEEE 754 doubles.
  2. `tryParseKES` only checked `if (parsed == null) return null;`.
  3. It did not check `parsed.isFinite`.
  4. Consequently, `CurrencyFormatter.tryParseKES("NaN")` returned `double.nan` instead of `null`.
  5. `CurrencyFormatter.parseKES("NaN")` returned `double.nan` instead of the fallback `defaultValue` (`0.0`).
- **Blast Radius**:
  When a user enters or pastes `"NaN"` into a transaction entry field, a `Transaction(amount: NaN)` is stored. When passed to `FinancialCalculator.calculateCashFlow`, `cashOut` becomes `NaN`. When passed to `FinancialCalculator.calculateSafeToSpend`, the application crashes.

---

### 2.3 Defect 3: `tryParseKES` Rejection of `"KES (1,250.00)"`

- **Location**: `lib/core/utils/currency_formatter.dart:190-211`
- **Mechanism**:
  1. Line 192 evaluated:
     ```dart
     if (sanitized.startsWith('(') && sanitized.endsWith(')')) { ... }
     ```
  2. For `"KES (1,250.00)"`, the string starts with `'K'`, not `'('`. The check evaluated to `false`.
  3. Line 206 stripped the `"KES "` prefix. `sanitized` became `"(1,250.00)"`.
  4. The code never checked for parentheses again after prefix stripping.
  5. Line 223 passed `"(1250.00)"` to `double.tryParse`, which returned `null`.
- **Impact**: Standard accounting export formats where currency codes precede parenthesized negative figures (e.g., `KES (1,250.00)` or `Ksh (500.00)`) were rejected as invalid.

---

### 2.4 Defect 4: `FinancialCalculator.calculateSafeToSpend` Non-Finite Crash

- **Location**: `lib/domain/services/financial_calculator.dart:236-238`
- **Mechanism**:
  ```dart
  } else if (dailyAllowance > 0.0) {
    final ratio = spentToday / dailyAllowance;
    blocks = (ratio * 20).round().clamp(0, 20);
  }
  ```
  When `spentToday` is `double.nan` and `dailyAllowance > 0.0`, `ratio` becomes `double.nan`. Line 238 calls `(double.nan * 20).round()`, which throws `UnsupportedError: Unsupported operation: Infinity or NaN toInt`.
- **Mitigation**: Add an entry guard for non-finite inputs returning `SafeToSpend.zero`, and defensively guard `ratio.isFinite` before invoking `.round()`.

---

### 2.5 Secondary Defect: `CurrencyFormatter.formatRetail` Crash on `NaN` / `Infinity`

- **Location**: `lib/core/utils/currency_formatter.dart:82-84`
- **Mechanism**:
  ```dart
  final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
  final bool hasCents = (cleanAmount * 100).round() % 100 != 0;
  ```
  If `amount` is `NaN` or `Infinity`, line 83 evaluates `(double.nan * 100).round()`, crashing with `UnsupportedError`.
- **Mitigation**: Add early return guards for `amount.isNaN` and `amount.isInfinite` at the start of `formatRetail`.

---

## 3. Surgical Fix Strategy

### 3.1 Architectural Invariants Maintained
1. **Contract Compliance**: All signatures in `PROJECT.md` section "Interface Contracts" remain 100% unchanged.
2. **Deterministic Fallbacks**:
   - `formatCompact(double.nan)` -> `'$prefix NaN'` (default: `'Ksh NaN'`)
   - `formatCompact(double.infinity)` -> `'$prefix ∞'` (default: `'Ksh ∞'`)
   - `formatCompact(-double.infinity)` -> `'$unicodeMinus$prefix ∞'` (default: `'−Ksh ∞'`)
   - `formatCompact(double.infinity, isSigned: true)` -> `'+$prefix ∞'` (default: `'+Ksh ∞'`)
   - `tryParseKES("NaN")` -> `null`
   - `tryParseKES("Infinity")` -> `null`
   - `tryParseKES("-Infinity")` -> `null`
   - `parseKES("NaN")` -> `0.0` (or supplied `defaultValue`)
   - `tryParseKES("KES (1,250.00)")` -> `-1250.0`
   - `calculateSafeToSpend` with any non-finite double -> `SafeToSpend.zero`
3. **No External Dependencies**: Pure Dart core libraries (`dart:math`, `package:intl`).

---

## 4. Code Diff & Patch Specifications

### 4.1 Target File: `lib/core/utils/currency_formatter.dart`

#### Edit 1: `formatRetail` Non-Finite Guards
**Line Range**: 80–84
```dart
<<<< BEFORE
    if (privacyMode) return privacyMask;

    final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
    final bool hasCents = (cleanAmount * 100).round() % 100 != 0;
====
    if (privacyMode) return privacyMask;

    if (amount.isNaN) return '$retailPrefix NaN';
    if (amount.isInfinite) {
      final String sign = amount.isNegative
          ? unicodeMinus
          : (isSigned ? '+' : '');
      return '$sign$retailPrefix ∞';
    }

    final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
    final bool hasCents = (cleanAmount * 100).round() % 100 != 0;
>>>>
```

#### Edit 2: `formatCompact` Non-Finite Guards
**Line Range**: 110–115
```dart
<<<< BEFORE
    if (privacyMode) return privacyMask;

    final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
    final bool isNegative = cleanAmount < 0.0;
====
    if (privacyMode) return privacyMask;

    if (amount.isNaN) return '$prefix NaN';
    if (amount.isInfinite) {
      final String sign = amount.isNegative
          ? unicodeMinus
          : (isSigned ? '+' : '');
      return '$sign$prefix ∞';
    }

    final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
    final bool isNegative = cleanAmount < 0.0;
>>>>
```

#### Edit 3: `tryParseKES` Parentheses Order & Non-Finite Filtering
**Line Range**: 190–228
```dart
<<<< BEFORE
    // Check for accounting parentheses: (1250.00) -> -1250.00
    bool isNegative = false;
    if (sanitized.startsWith('(') && sanitized.endsWith(')')) {
      isNegative = true;
      sanitized = sanitized.substring(1, sanitized.length - 1).trim();
    }

    // Check for unicode minus or ascii minus
    if (sanitized.startsWith(unicodeMinus) || sanitized.startsWith('-')) {
      isNegative = true;
      sanitized = sanitized.substring(1).trim();
    } else if (sanitized.startsWith('+')) {
      sanitized = sanitized.substring(1).trim();
    }

    // Remove any currency symbol variations and whitespace
    sanitized = sanitized
        .replaceAll(
          RegExp(r'^(KES|KSH|Ksh|kes|sh|SH)[\.\s]*', caseSensitive: false),
          '',
        )
        .replaceAll(RegExp(r'[\s\u00A0,]', multiLine: true), '');

    // In case the sign was after prefix: e.g. "KES -1250" or "KES −1250"
    if (!isNegative &&
        (sanitized.startsWith(unicodeMinus) || sanitized.startsWith('-'))) {
      isNegative = true;
      sanitized = sanitized.substring(1).trim();
    } else if (sanitized.startsWith('+')) {
      sanitized = sanitized.substring(1).trim();
    }

    // Check if remaining characters form a valid double
    final double? parsed = double.tryParse(sanitized);
    if (parsed == null) return null;

    final double result = isNegative ? -parsed.abs() : parsed;
    return result.abs() == 0.0 ? 0.0 : result;
====
    // Check for accounting parentheses before prefix: e.g. (1250.00) or (KES 1,250.00)
    bool isNegative = false;
    if (sanitized.startsWith('(') && sanitized.endsWith(')')) {
      isNegative = true;
      sanitized = sanitized.substring(1, sanitized.length - 1).trim();
    }

    // Check for unicode minus, ascii minus, or plus before prefix
    if (sanitized.startsWith(unicodeMinus) || sanitized.startsWith('-')) {
      isNegative = true;
      sanitized = sanitized.substring(1).trim();
    } else if (sanitized.startsWith('+')) {
      sanitized = sanitized.substring(1).trim();
    }

    // Remove any currency symbol variations and whitespace
    sanitized = sanitized
        .replaceAll(
          RegExp(r'^(KES|KSH|Ksh|kes|sh|SH)[\.\s]*', caseSensitive: false),
          '',
        )
        .trim();

    // Check for accounting parentheses after prefix: e.g. KES (1,250.00)
    if (sanitized.startsWith('(') && sanitized.endsWith(')')) {
      isNegative = true;
      sanitized = sanitized.substring(1, sanitized.length - 1).trim();
    }

    // In case the sign was after prefix or inside parentheses: e.g. "KES -1250" or "KES −1250"
    if (!isNegative &&
        (sanitized.startsWith(unicodeMinus) || sanitized.startsWith('-'))) {
      isNegative = true;
      sanitized = sanitized.substring(1).trim();
    } else if (sanitized.startsWith('+')) {
      sanitized = sanitized.substring(1).trim();
    }

    // Strip internal whitespace, non-breaking spaces, and commas
    sanitized = sanitized.replaceAll(RegExp(r'[\s\u00A0,]', multiLine: true), '');
    if (sanitized.isEmpty) return null;

    // Check if remaining characters form a valid, finite double
    final double? parsed = double.tryParse(sanitized);
    if (parsed == null || !parsed.isFinite) return null;

    final double result = isNegative ? -parsed.abs() : parsed;
    return result.abs() == 0.0 ? 0.0 : result;
>>>>
```

---

### 4.2 Target File: `lib/domain/services/financial_calculator.dart`

#### Edit 1: `calculateSafeToSpend` Finite Entry Guard and Ratio Guard
**Line Range**: 220–241
```dart
<<<< BEFORE
  static SafeToSpend calculateSafeToSpend({
    required double monthlyDiscretionaryBudget,
    double spentToDate = 0.0,
    required double spentToday,
    required int daysRemainingInMonth,
  }) {
    final effectiveDays = math.max(1, daysRemainingInMonth);
    // Discretionary pool available starting today:
    final pool = monthlyDiscretionaryBudget - spentToDate;

    // Daily budget allowance for each remaining day:
    final dailyAllowance = pool > 0.0 ? (pool / effectiveDays) : 0.0;

    // Remaining allowance for today:
    final remainingToday = dailyAllowance - spentToday;
    final isOver = remainingToday < 0 || (pool <= 0 && spentToday > 0);

    // 20-block digital indicator calculation:
    int blocks = 0;
    if (isOver) {
      blocks = 20; // Full warning bar
    } else if (dailyAllowance > 0.0) {
      final ratio = spentToday / dailyAllowance;
      blocks = (ratio * 20).round().clamp(0, 20);
    } else {
      blocks = spentToday > 0 ? 20 : 0;
    }
====
  static SafeToSpend calculateSafeToSpend({
    required double monthlyDiscretionaryBudget,
    double spentToDate = 0.0,
    required double spentToday,
    required int daysRemainingInMonth,
  }) {
    if (!monthlyDiscretionaryBudget.isFinite ||
        !spentToDate.isFinite ||
        !spentToday.isFinite) {
      return SafeToSpend.zero;
    }

    final effectiveDays = math.max(1, daysRemainingInMonth);
    // Discretionary pool available starting today:
    final pool = monthlyDiscretionaryBudget - spentToDate;

    // Daily budget allowance for each remaining day:
    final dailyAllowance = pool > 0.0 ? (pool / effectiveDays) : 0.0;

    // Remaining allowance for today:
    final remainingToday = dailyAllowance - spentToday;
    final isOver = remainingToday < 0 || (pool <= 0 && spentToday > 0);

    // 20-block digital indicator calculation:
    int blocks = 0;
    if (isOver) {
      blocks = 20; // Full warning bar
    } else if (dailyAllowance > 0.0) {
      final ratio = spentToday / dailyAllowance;
      blocks = ratio.isFinite ? (ratio * 20).round().clamp(0, 20) : 0;
    } else {
      blocks = spentToday > 0 ? 20 : 0;
    }
>>>>
```

#### Edit 2: `calculateCashFlow` Non-Finite Transaction Filtering
**Line Range**: 187–197
```dart
<<<< BEFORE
    for (final tx in transactions) {
      if (tx.type == TransactionType.transfer) {
        // Strictly exclude internal transfers between user accounts
        continue;
      } else if (tx.type == TransactionType.income) {
        cashIn += tx.amount;
      } else if (tx.type == TransactionType.expense) {
        cashOut += tx.amount;
      }
    }
====
    for (final tx in transactions) {
      if (!tx.amount.isFinite) {
        continue;
      }
      if (tx.type == TransactionType.transfer) {
        // Strictly exclude internal transfers between user accounts
        continue;
      } else if (tx.type == TransactionType.income) {
        cashIn += tx.amount;
      } else if (tx.type == TransactionType.expense) {
        cashOut += tx.amount;
      }
    }
>>>>
```

---

## 5. Coordination with Test Alignment (`m2_explorer_r2_3`)

The Challenger in Iteration 1 intentionally wrote assertions expecting the unhardened behavior (either expecting `UnsupportedError` to throw or expecting `isNull` for `"KES (1,250.00)"`). Once the above fixes are applied, the following test assertions in `test/unit/m2_adversarial_stress_test.dart` must be aligned by `m2_explorer_r2_3` / implementer:

1. **Tests 6 & 7 (NaN/Inf in compact formatting)**:
   - *Previous*: `expect(() => CurrencyFormatter.formatCompact(double.nan), throwsA(isA<UnsupportedError>()));`
   - *Aligned*: `expect(CurrencyFormatter.formatCompact(double.nan), 'Ksh NaN');`
   - *Previous*: `expect(() => CurrencyFormatter.formatCompact(double.infinity), throwsA(isA<UnsupportedError>()));`
   - *Aligned*: `expect(CurrencyFormatter.formatCompact(double.infinity), 'Ksh ∞');` and `-double.infinity` -> `'−Ksh ∞'`.
2. **Test 13 (`KES (1,250.00)`)**:
   - *Previous*: `expect(CurrencyFormatter.tryParseKES('KES (1,250.00)'), isNull);`
   - *Aligned*: `expect(CurrencyFormatter.tryParseKES('KES (1,250.00)'), -1250.0);` and `expect(CurrencyFormatter.parseKES('KES (1,250.00)'), -1250.0);`
3. **Test 14 (`NaN` string injection into models)**:
   - *Previous*: `expect(parsedNaN?.isNaN, isTrue);`
   - *Aligned*: `expect(CurrencyFormatter.tryParseKES('NaN'), isNull);` and `expect(CurrencyFormatter.parseKES('NaN'), 0.0);`
   - *Previous*: `expect(() => FinancialCalculator.calculateSafeToSpend(...), throwsA(isA<UnsupportedError>()));`
   - *Aligned*: `expect(() => FinancialCalculator.calculateSafeToSpend(...), returnsNormally);`

---

## 6. Verification Plan

| Check | Target | Expected Result |
|---|---|---|
| `CurrencyFormatter.formatCompact(double.nan)` | Compact NaN | `'Ksh NaN'` (no exception) |
| `CurrencyFormatter.formatCompact(double.infinity)` | Compact Inf | `'Ksh ∞'` (no exception) |
| `CurrencyFormatter.formatCompact(-double.infinity)` | Compact -Inf | `'−Ksh ∞'` (no exception) |
| `CurrencyFormatter.formatRetail(double.nan)` | Retail NaN | `'Ksh NaN'` (no exception) |
| `CurrencyFormatter.tryParseKES("KES (1,250.00)")` | Bank statement format | `-1250.0` |
| `CurrencyFormatter.tryParseKES("NaN")` | Toxic string | `null` |
| `CurrencyFormatter.tryParseKES("Infinity")` | Toxic string | `null` |
| `CurrencyFormatter.parseKES("NaN")` | Toxic string with default | `0.0` |
| `FinancialCalculator.calculateSafeToSpend(spentToday: double.nan)` | Toxic input | `SafeToSpend.zero` (no exception) |
| `flutter analyze` | Whole project | 0 warnings, 0 errors |
| `flutter test` | Entire suite (153+ tests) | 100% pass |
