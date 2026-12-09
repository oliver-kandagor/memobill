# Milestone 2 Iteration 2: Worker Remediation Brief

## Objective
Apply surgical fixes to resolve the 4 defects identified during Milestone 2 Iteration 1 review and stress testing:

### 1. `lib/data/models/account_model.dart`
Fix `availableBalance` getter (around line 89):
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

### 2. `lib/domain/services/financial_calculator.dart`
- Fix `calculateNetWorth` (around lines 303-315):
```dart
double assets = 0.0;
double debts = 0.0;

for (final acc in accounts) {
  if (acc.balance > 0.0) {
    assets += acc.balance;
  } else if (acc.balance < 0.0) {
    // When balance is negative, avoid double-counting Fuliza overdraft liability
    debts += math.max(acc.balance.abs(), acc.fulizaUsed);
  }

  // Standalone utilized overdraft without negative balance
  if (acc.balance >= 0.0 && acc.fulizaUsed > 0.0) {
    debts += acc.fulizaUsed;
  }
}
```
- Fix `calculateSafeToSpend`:
Guard against non-finite inputs at the top of the method:
```dart
if (!monthlyDiscretionaryBudget.isFinite || !spentToday.isFinite) {
  return SafeToSpend.zero;
}
```

### 3. `lib/core/utils/currency_formatter.dart`
- In `formatCompact` (around lines 112-117):
Add guard at the top of the method:
```dart
if (amount.isNaN) return '$prefix NaN';
if (amount.isInfinite) {
  return amount.isNegative ? '$unicodeMinus$prefix ∞' : '$prefix ∞';
}
```
- In `formatRetail`:
Add guard for non-finite values:
```dart
if (!amount.isFinite) return formatCompact(amount, prefix: prefix);
```
- In `tryParseKES`:
Strip currency prefixes BEFORE checking accounting parentheses:
```dart
sanitized = sanitized.replaceAll(RegExp(r'^(KES|Ksh|KSh|kes|ksh)\s*', caseSensitive: false), '').trim();
if (!isNegative && sanitized.startsWith('(') && sanitized.endsWith(')')) {
  isNegative = true;
  sanitized = sanitized.substring(1, sanitized.length - 1).trim();
}
```
And ensure parsed double is finite:
```dart
final double? parsed = double.tryParse(sanitized);
if (parsed == null || !parsed.isFinite) return null;
```

### 4. `test/unit/models_serialization_test.dart`
Line 58: Update expectation from `-2500.0 + 2500.0` to `2500.0`:
```dart
expect(account.availableBalance, 2500.0);
```

### 5. `test/unit/m2_adversarial_stress_test.dart`
Align the adversarial stress tests:
- Tests for `NaN` / `Infinity` in `formatCompact` should now expect `'Ksh NaN'` / `'Ksh ∞'`.
- Tests for `tryParseKES` with `'NaN'` or `'Infinity'` should now expect `isNull`.
- Test for `tryParseKES('KES (1,250.00)')` should now expect `-1250.0`.
- Verify all 153+ unit and widget tests pass.

### 6. Verification
- `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze` (Must be 0 errors, 0 warnings).
- `export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test` (Must achieve 100% pass rate across all tests).

## Reference Explorer Reports
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_r2_1/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_r2_2/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_explorer_r2_3/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)

## Mandatory Integrity Warning
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.
