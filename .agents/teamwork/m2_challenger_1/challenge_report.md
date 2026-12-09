# Milestone 2 Adversarial Stress Test & Challenge Report

**Target**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Subject Components**: `CurrencyFormatter` (`lib/core/utils/currency_formatter.dart`) and `KenyanDefaults` (`lib/data/datasources/kenyan_defaults.dart`)  
**Investigator**: `teamwork_challenger` (M2 Challenger 1)  
**Execution Date**: 2026-11-02  
**Test Suite**: `test/unit/m2_adversarial_stress_test.dart` (25 automated test cases)

---

## 1. Challenge Summary

**Overall Risk Assessment**: **CRITICAL**

Empirical testing uncovered **5 concrete defects**, including **1 CRITICAL unhandled process crash** in currency formatting and **1 HIGH data-corruption/secondary crash vulnerability** in string parsing. When extreme numerical values (`NaN`, `Infinity`) or standard accounting formats are encountered, components fail to degrade gracefully and throw uncaught Dart `UnsupportedError` runtime exceptions.

Because the system instructions explicitly mandated stress-testing extreme doubles (`NaN`, `infinity`) and adversarial strings for `parseKES`, and because these flaws cause production crashes in core formatting and calculation paths, Milestone 2 is **REJECTED** pending targeted fixes.

---

## 2. Detailed Challenges & Empirical Findings

### [CRITICAL] Challenge 1: `formatCompact` and `formatKES(compact: true)` Throw Uncaught `UnsupportedError: Unsupported operation: Infinity or NaN toInt`

- **Components Affected**: `CurrencyFormatter.formatCompact`, `CurrencyFormatter.formatKES(compact: true)`
- **Location**: `lib/core/utils/currency_formatter.dart:152` and `lib/core/utils/currency_formatter.dart:155` in `_formatCompactUnit`
- **Assumption Challenged**: Assumption that input to compact formatting is always a finite number.
- **Attack Scenario**:
  1. An uninitialized or divide-by-zero calculation produces `double.nan` or `double.infinity`.
  2. The value is passed to `CurrencyFormatter.formatCompact(amount)` or `CurrencyFormatter.formatKES(amount, compact: true)`.
  3. In `formatCompact`, `absVal < 1000.0`, `absVal < 1000000.0`, and `absVal < 1000000000.0` all evaluate to `false` for `double.nan` and `double.infinity`.
  4. Execution enters the `else` branch: `final double inB = absVal / 1000000000.0;`
  5. In `_formatCompactUnit(inB, 'B')`:
     - For `double.infinity`: `val >= 100.0` evaluates to `true`. Execution evaluates `${val.round()}$unit`. In Dart, `double.infinity.round()` throws `UnsupportedError: Unsupported operation: Infinity or NaN toInt`.
     - For `double.nan`: `val >= 100.0` evaluates to `false`. Execution evaluates `(val * 10).round()`. Calling `round()` on `NaN` throws `UnsupportedError: Unsupported operation: Infinity or NaN toInt`.
- **Empirical Proof**:
  ```dart
  expect(() => CurrencyFormatter.formatCompact(double.nan), throwsA(isA<UnsupportedError>()));
  expect(() => CurrencyFormatter.formatCompact(double.infinity), throwsA(isA<UnsupportedError>()));
  expect(() => CurrencyFormatter.formatKES(double.nan, compact: true), throwsA(isA<UnsupportedError>()));
  expect(() => CurrencyFormatter.formatKES(double.infinity, compact: true), throwsA(isA<UnsupportedError>()));
  ```
  Verified by `test/unit/m2_adversarial_stress_test.dart` (tests 6 & 7).
- **Blast Radius**: Crash of the Flutter rendering pipeline or widget build tree whenever compact currency is displayed for an uninitialized, overflowed, or NaN state (e.g. Home dashboard summaries, Safe-to-Spend cards, or charts).
- **Recommended Mitigation**:
  Add finite guard checks at the top of `formatCompact`:
  ```dart
  if (amount.isNaN) return '$prefix NaN';
  if (amount.isInfinite) {
    return amount.isNegative ? '$unicodeMinus$prefix ∞' : '$prefix ∞';
  }
  ```

---

### [HIGH] Challenge 2: `tryParseKES` and `parseKES` Accept `"NaN"`, `"Infinity"`, and `"-Infinity"` as Valid Numbers, Corrupting Downstream Calculators

- **Components Affected**: `CurrencyFormatter.tryParseKES`, `CurrencyFormatter.parseKES`
- **Location**: `lib/core/utils/currency_formatter.dart:223-228`
- **Assumption Challenged**: Assumption that `double.tryParse` only returns valid finite financial figures.
- **Attack Scenario**:
  1. A user enters `"NaN"` or `"Infinity"` in a text input field, or an OCR/statement parser encounters the token `"NaN"`.
  2. `CurrencyFormatter.tryParseKES("NaN")` executes `double.tryParse("NaN")`. In Dart, `double.tryParse("NaN")` returns `double.nan` (non-null!).
  3. `tryParseKES` treats this as a valid parsed amount and returns `double.nan`.
  4. `parseKES("NaN")` returns `double.nan`.
  5. The resulting `Transaction(amount: NaN)` enters the system.
  6. When `FinancialCalculator.calculateCashFlow` processes the transaction, `cashIn` or `cashOut` becomes `NaN`.
  7. When `FinancialCalculator.calculateSafeToSpend` processes `spentToday: NaN`, line 238 executes: `(ratio * 20).round()`, which immediately crashes with `UnsupportedError: Unsupported operation: Infinity or NaN toInt`!
- **Empirical Proof**:
  ```dart
  expect(CurrencyFormatter.tryParseKES('NaN')?.isNaN, isTrue);
  expect(CurrencyFormatter.tryParseKES('Infinity')?.isInfinite, isTrue);
  
  // Downstream crash in FinancialCalculator.calculateSafeToSpend:
  expect(
    () => FinancialCalculator.calculateSafeToSpend(
      monthlyDiscretionaryBudget: 10000.0,
      spentToday: CurrencyFormatter.parseKES('NaN'),
      daysRemainingInMonth: 10,
    ),
    throwsA(isA<UnsupportedError>()),
  );
  ```
  Verified by `test/unit/m2_adversarial_stress_test.dart` (test 14).
- **Blast Radius**: Data corruption of financial totals in memory/SQLite, leading to downstream application crashes in the 20-block Safe-to-Spend indicator and compact formatting.
- **Recommended Mitigation**:
  In `tryParseKES`, reject any non-finite result:
  ```dart
  final double? parsed = double.tryParse(sanitized);
  if (parsed == null || !parsed.isFinite) return null;
  ```

---

### [MEDIUM] Challenge 3: `tryParseKES` Rejects Standard Accounting Parentheses When Currency Prefix Precedes Parentheses (e.g., `"KES (1,250.00)"`)

- **Components Affected**: `CurrencyFormatter.tryParseKES`, `CurrencyFormatter.parseKES`
- **Location**: `lib/core/utils/currency_formatter.dart:192-211`
- **Assumption Challenged**: Assumption that accounting parentheses always wrap the entire string including any currency code.
- **Attack Scenario**:
  1. A user pastes or imports an accounting statement item: `"KES (1,250.00)"`.
  2. Line 192 checks: `sanitized.startsWith('(') && sanitized.endsWith(')')`. Because the string starts with `'KES'`, this check evaluates to `false`.
  3. Line 207 removes the `'KES '` prefix. `sanitized` becomes `"(1,250.00)"` with commas stripped to `"(1250.00)"`.
  4. The code only checks for `unicodeMinus` or `'-'` after prefix removal, NOT for parentheses.
  5. Line 223 calls `double.tryParse("(1250.00)")`, which fails and returns `null`.
  6. Result: `(KES 1,250.00)` parses to `-1250.0`, but `KES (1,250.00)` parses to `null` (or default `0.0`).
- **Empirical Proof**:
  ```dart
  expect(CurrencyFormatter.tryParseKES('(KES 1,250.00)'), -1250.0); // Succeeded
  expect(CurrencyFormatter.tryParseKES('KES (1,250.00)'), isNull);  // Defect
  ```
  Verified by `test/unit/m2_adversarial_stress_test.dart` (test 13).
- **Blast Radius**: User input silently dropped or converted to 0.0 when copying and pasting standard Kenyan bank or accounting statement lines.
- **Recommended Mitigation**:
  Strip currency prefixes and whitespace BEFORE evaluating accounting parentheses, or handle parentheses both before and after prefix stripping.

---

### [LOW] Challenge 4: `tryParseKES` Rejects Common Kenyan Currency Suffix Notations (`"1250 KES"`, `"1250/="`, `"KES 1250/="`)

- **Components Affected**: `CurrencyFormatter.tryParseKES`
- **Location**: `lib/core/utils/currency_formatter.dart:207-210`
- **Assumption Challenged**: Assumption that currency identifiers only appear as leading prefixes.
- **Attack Scenario**:
  1. Kenyan users frequently write amounts with trailing currency tags or the traditional shilling symbol `/=` (e.g. `1500/=`, `1,250 KES`, `KES 1,250/=`).
  2. The prefix regex is strictly anchored at the start: `r'^(KES|KSH|Ksh|kes|sh|SH)[\.\s]*'`.
  3. Trailing currency codes and `/=` remain in the string, causing `double.tryParse` to return `null`.
- **Empirical Proof**:
  ```dart
  expect(CurrencyFormatter.tryParseKES('1250 KES'), isNull);
  expect(CurrencyFormatter.tryParseKES('1250/='), isNull);
  expect(CurrencyFormatter.tryParseKES('KES 1250/='), isNull);
  ```
  Verified by `test/unit/m2_adversarial_stress_test.dart` (test 16).
- **Blast Radius**: Degraded user experience during manual transaction entry when colloquial Kenyan notation is used.
- **Recommended Mitigation**:
  Sanitize trailing `/=` and trailing currency tokens:
  ```dart
  sanitized = sanitized
      .replaceAll(RegExp(r'/=$'), '')
      .replaceAll(RegExp(r'(KES|KSH|Ksh|kes|sh|SH)$', caseSensitive: false), '')
      .trim();
  ```

---

### [LOW] Challenge 5: Threshold Boundary Rounding in `formatCompact` Outputs `"1000K"` and `"1000M"`

- **Components Affected**: `CurrencyFormatter.formatCompact`
- **Location**: `lib/core/utils/currency_formatter.dart:124-133`
- **Assumption Challenged**: Assumption that value-based branching before rounding aligns with rounded tier display.
- **Attack Scenario**:
  1. For `999,950 <= amount < 1,000,000` (e.g. 999,950.0), `absVal < 1000000.0` is true.
  2. `inK = 999.95`.
  3. `_formatCompactUnit(999.95, 'K')` calls `val.round()`, which evaluates to `1000`.
  4. The output is `"Ksh 1000K"` instead of transitioning cleanly to `"Ksh 1M"`.
  5. Similarly, `999,950,000.0` outputs `"Ksh 1000M"` instead of `"Ksh 1B"`.
- **Empirical Proof**:
  ```dart
  expect(CurrencyFormatter.formatCompact(999950.0), 'Ksh 1000K');
  expect(CurrencyFormatter.formatCompact(999950000.0), 'Ksh 1000M');
  ```
  Verified by `test/unit/m2_adversarial_stress_test.dart` (test 4).
- **Blast Radius**: Cosmetic defect in dashboard cards and chart axis labels.
- **Recommended Mitigation**:
  Check threshold boundaries on rounded quantities, or adjust `absVal` comparison threshold by 0.5 of unit precision before branching.

---

## 3. Stress Test Results Summary

| Test Area | Scenario | Expected | Actual | Status |
|---|---|---|---|---|
| **Zero Variants** | `0.0`, `-0.0`, signed `0.0` | `KES 0.00`, `Ksh 0` | `KES 0.00`, `Ksh 0` | **PASS** |
| **Micro-cents** | `0.001`, `0.009`, `0.99` | Rounded to 2 decimals | `KES 0.00`, `KES 0.01`, `KES 0.99` | **PASS** |
| **Boundary 1000** | `999.0`, `999.4`, `1000.0` | `Ksh 999`, `Ksh 999.40`, `Ksh 1K` | `Ksh 999`, `Ksh 999.40`, `Ksh 1K` | **PASS** |
| **Boundary 1M / 1B** | `999950.0`, `999950000.0` | Clean tier transition (`1M`, `1B`) | `Ksh 1000K`, `Ksh 1000M` | **FAIL (Cosmetic)** |
| **Extreme Magnitudes** | `1e12`, `-1e12` | `Ksh 1000B`, `−Ksh 1000B` | `Ksh 1000B`, `−Ksh 1000B` | **PASS** |
| **Compact NaN Crash** | `formatCompact(double.nan)` | Graceful `'Ksh NaN'` | Throws `UnsupportedError` | **FAIL (CRITICAL)** |
| **Compact Inf Crash** | `formatCompact(double.infinity)` | Graceful `'Ksh ∞'` | Throws `UnsupportedError` | **FAIL (CRITICAL)** |
| **Standard KES NaN/Inf** | `formatKES(NaN / Inf)` | `KES NaN`, `KES ∞` | `KES NaN`, `KES ∞` | **PASS** |
| **Whitespace Resilience** | `\t`, `\n`, `\u00A0` (NBSP) | Stripped cleanly | Stripped cleanly, parsed | **PASS** |
| **Kenyan Prefixes** | `KES`, `Ksh`, `KSH`, `sh`, `KES.` | All parsed to double | All parsed to double | **PASS** |
| **Sign Positioning** | `-KES 1250`, `KES -1250`, `−KES` | Parsed to `-1250.0` | Parsed to `-1250.0` | **PASS** |
| **Accounting Parens** | `(1250.00)`, `(KES 1250)` | Parsed to `-1250.0` | Parsed to `-1250.0` | **PASS** |
| **Accounting Parens Prefix**| `KES (1,250.00)` | Parsed to `-1250.0` | Returns `null` | **FAIL (Medium)** |
| **NaN String Injection** | `tryParseKES("NaN")` | Returns `null` | Returns `double.nan` | **FAIL (High)** |
| **Inf String Injection** | `tryParseKES("Infinity")` | Returns `null` | Returns `double.infinity` | **FAIL (High)** |
| **Garbage / Foreign Currency**| `$`, `€`, `£`, SQLi, Emoji | Returns `null` | Returns `null` | **PASS** |
| **Colloquial Suffixes** | `1250 KES`, `1250/=` | Parsed to `1250.0` | Returns `null` | **FAIL (Low)** |
| **Unicode Minus Glyph** | `\u2212` vs ASCII `-` | Strict `\u2212` on negatives | Strict `\u2212` on negatives | **PASS** |
| **Privacy Masking** | `format*(privacyMode: true)` | Identical `'••••••• KES'` | Identical `'••••••• KES'` | **PASS** |
| **Privacy Mask Parsing** | `tryParseKES(mask)` | Returns `null` | Returns `null` | **PASS** |
| **Category ID Collisions** | 26 default categories | Zero collisions | 26 unique IDs & names | **PASS** |
| **Subcategory Integrity** | 26 categories | Non-empty, no duplicates | Verified clean | **PASS** |
| **Keyword Orphan Keys** | `categoryKeywords` index | Maps to existing IDs | 100% mapped, 0 orphans | **PASS** |
| **Longest Match Resolution**| `stima sacco` vs `stima` | Longest match wins | Resolved to `sacco_dividends` | **PASS** |
| **Account IDs & Overdraft** | 4 default accounts | M-Pesa 10K, others 0K | Unique IDs, Fuliza verified | **PASS** |

---

## 4. Unchallenged Areas

- **UI Widget Rendering of Currency**: Out of scope for Milestone 2 (belongs to Milestone 3).
- **SQLite FFI Engine Performance under Concurrent Writes**: Database concurrency stress will be verified in Milestone 3 repository and E2E tracks.

---

## 5. Recommendation

**Verdict**: **REJECT**

Milestone 2 cannot be approved in its current state due to the reproducible process crashes in `CurrencyFormatter.formatCompact` under `NaN`/`Infinity` and the vulnerability allowing `NaN`/`Infinity` injection via `parseKES`.

The fixes required are straightforward and surgical (approximately 10 lines in `lib/core/utils/currency_formatter.dart`). Once the implementer applies the mitigations detailed in Challenges 1, 2, and 3, Milestone 2 will be fully hardened and ready for approval.
