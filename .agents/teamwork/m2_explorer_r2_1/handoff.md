# Handoff Report: Fuliza Net Worth & Available Balance Remediation

**Author**: `m2_explorer_r2_1` (Teamwork Explorer)  
**Milestone**: Milestone 2 Iteration 2 (Remediation for Net Worth & Available Balance)  
**Date**: 2026-11-02  
**Type**: Hard Handoff (Investigation & Surgical Strategy Complete)  
**Recipient**: `m2_worker` / Orchestrator  

---

## 1. Observation

Direct code and test observations from `/Users/kanda/Music/memobill`:

1. **`FinancialCalculator.calculateNetWorth` (`lib/domain/services/financial_calculator.dart:303-315`)**:
   ```dart
   303:    for (final acc in accounts) {
   304:      if (acc.balance > 0.0) {
   305:        assets += acc.balance;
   306:      } else if (acc.balance < 0.0) {
   307:        debts += acc.balance.abs();
   308:      }
   309:
   310:      // Add active Fuliza overdraft debt if present on M-Pesa account
   311:      if (acc.fulizaUsed > 0.0) {
   312:        debts += acc.fulizaUsed;
   313:      }
   314:    }
   ```
   When an M-Pesa account has an overdraft balance (e.g., `balance = -2500.0` and `fulizaUsed = 2500.0`), line 307 adds `2500.0` to `debts`, and line 312 adds another `2500.0` to `debts`, totaling `5000.0` debt for a single `2500.0` overdraft loan.

2. **Downstream Total Balance Impact (`lib/presentation/providers/finance_providers.dart:271-274`)**:
   ```dart
   271: final totalBalanceProvider = Provider<double>((ref) {
   272:   final netWorth = ref.watch(netWorthSummaryProvider);
   273:   return netWorth.totalAssets - netWorth.totalDebts;
   274: });
   ```
   The inflated `totalDebts` directly distorts the user's Total Balance computed by Riverpod across the UI.

3. **`Account.availableBalance` (`lib/data/models/account_model.dart:89-96`)**:
   ```dart
   89:  double get availableBalance {
   90:    if (type == AccountType.mpesa && fulizaOverdraftLimit > 0) {
   91:      final remainingOverdraft =
   92:          (fulizaOverdraftLimit - fulizaUsed).clamp(0.0, fulizaOverdraftLimit);
   93:      return balance + remainingOverdraft;
   94:    }
   95:    return balance;
   96:  }
   ```
   When `balance < 0`, `balance` already equals `-fulizaUsed`. Adding `balance` to `(fulizaOverdraftLimit - fulizaUsed)` yields `fulizaOverdraftLimit - 2 * fulizaUsed`.
   For example, if `fulizaOverdraftLimit = 5000.0`, `fulizaUsed = 2500.0`, and `balance = -2500.0`:
   `remainingOverdraft = 2500.0`.
   `availableBalance = -2500.0 + 2500.0 = 0.0 KES`, falsely claiming the user has 0 spending power when they still have 2,500 KES overdraft available.

4. **Self-Certifying Assertion (`test/unit/models_serialization_test.dart:47-59`)**:
   ```dart
   47:    test('Account handles negative overdraft balances correctly', () {
   48:      final account = Account(
   49:        id: 'acc_fuliza',
   50:        name: 'Fuliza Drawn',
   51:        type: AccountType.mpesa,
   52:        balance: -2500.0,
   53:        fulizaOverdraftLimit: 5000.0,
   54:        fulizaUsed: 2500.0,
   55:      );
   56:      expect(account.isOverdrawn, true);
   57:      expect(account.balance, -2500.0);
   58:      expect(account.availableBalance, -2500.0 + 2500.0);
   59:    });
   ```
   Line 58 asserted `-2500.0 + 2500.0` (which evaluates to `0.0`), validating the erroneous calculation.

5. **Existing Net Worth Test Coverage (`test/unit/financial_calculator_test.dart:339-360`)**:
   ```dart
   339:    test('Fuliza overdraft used added to debts', () {
   340:      final accounts = [
   341:        Account(
   342:          id: '1',
   343:          name: 'M-Pesa',
   344:          type: AccountType.mpesa,
   345:          balance: 2000.0,
   346:          fulizaOverdraftLimit: 10000.0,
   347:          fulizaUsed: 3500.0,
   348:        ), ...
   ```
   The existing test only covered positive balance with overdraft debt (`balance = 2000.0, fulizaUsed = 3500.0`), leaving overdrawn M-Pesa accounts (`balance < 0`) untested.

---

## 2. Logic Chain

1. **Premise 1 (Underlying Liability)**: In single-entry / transaction-adjusted accounting models (as confirmed by `FinanceRepositoryImpl._adjustAccountBalanceInTxn:233-238`), an overdrawn M-Pesa account records the overdraft debt simultaneously as a negative balance (`balance = -X`) and as utilized overdraft (`fuliza_used = X`). (Obs 1, 3).
2. **Premise 2 (Double Counting in Net Worth)**: Because `acc.balance.abs()` and `acc.fulizaUsed` both measure the user's liability for the drawn overdraft, adding both to `debts` double-counts the liability whenever `acc.balance < 0`. (Obs 1).
3. **Premise 3 (Double Deduction in Available Balance)**: The available purchasing power of an account is cash on hand plus unused overdraft credit. When cash is zero/negative, the user cannot spend cash; their purchasing power is solely the remaining overdraft credit `(limit - used)`. Adding negative balance `(-used)` to `(limit - used)` subtracts `used` a second time, resulting in `limit - 2 * used`. (Obs 3).
4. **Conclusion 1 (Net Worth Fix)**: By accumulating `math.max(acc.balance.abs(), acc.fulizaUsed)` when `acc.balance < 0`, and `acc.fulizaUsed` when `acc.balance >= 0`, net worth calculation captures the full debt without double-counting, while remaining backwards compatible with accounts having positive balance and residual debt (Obs 5).
5. **Conclusion 2 (Available Balance Fix)**: When `acc.balance < 0`, `Account.availableBalance` must directly return `remainingOverdraft`, avoiding the addition of the negative balance.
6. **Conclusion 3 (Test Suite Alignment)**: Updating line 58 of `models_serialization_test.dart` to expect `2500.0` and adding an overdrawn net worth test to `financial_calculator_test.dart` verifies that both invariants hold.

---

## 3. Caveats

- **Scope Boundary**: This analysis covers only `FinancialCalculator.calculateNetWorth`, `Account.availableBalance`, and companion tests. Other issues (such as `CurrencyFormatter` NaN/Infinity guards and `flutter analyze` unused import cleanup) are handled in parallel by `m2_explorer_r2_2` and `m2_explorer_r2_3`.
- **Alternative Formulation**: Reviewers noted an alternative where `uncountedFuliza = math.max(0.0, acc.fulizaUsed - acc.balance.abs())` is added. As proven algebraically in `analysis.md`, `acc.balance.abs() + math.max(0.0, acc.fulizaUsed - acc.balance.abs())` is mathematically equivalent to `math.max(acc.balance.abs(), acc.fulizaUsed)`.
- **Non-M-Pesa Overdraft**: For bank accounts or credit cards without a Fuliza limit, `availableBalance` continues to return `balance` (which can be negative for debt tracking).

---

## 4. Conclusion

The surgical fixes are straightforward and low-risk:

### 1. `lib/data/models/account_model.dart:89-96`
Replace `availableBalance` getter with:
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

### 2. `lib/domain/services/financial_calculator.dart:303-315`
Replace the calculation loop in `calculateNetWorth` with:
```dart
    for (final acc in accounts) {
      if (acc.balance > 0.0) {
        assets += acc.balance;
      }

      // Negative balance represents debt. Fuliza overdraft also represents debt,
      // but must not be double-counted if already captured in a negative balance.
      if (acc.balance < 0.0) {
        debts += math.max(acc.balance.abs(), acc.fulizaUsed);
      } else if (acc.fulizaUsed > 0.0) {
        debts += acc.fulizaUsed;
      }
    }
```

### 3. `test/unit/models_serialization_test.dart:58`
Update assertion to:
```dart
      expect(account.availableBalance, 2500.0);
```

### 4. `test/unit/financial_calculator_test.dart`
Add test verifying that an overdrawn M-Pesa account produces exact debt and net worth without double-counting.

---

## 5. Verification Method

### 5.1 Local Verification Commands
Execute the targeted test suites:
```bash
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
flutter test test/unit/financial_calculator_test.dart test/unit/models_serialization_test.dart
```

### 5.2 Full Test Suite Verification
```bash
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
flutter test
```

### 5.3 Invalidation Conditions
The fix is invalid if:
1. An M-Pesa account with `balance: -2500.0, fulizaUsed: 2500.0, fulizaOverdraftLimit: 5000.0` has `availableBalance != 2500.0`.
2. `calculateNetWorth` on an M-Pesa account with `balance: -2500.0, fulizaUsed: 2500.0` returns `totalDebts != 2500.0`.
3. The existing test `Fuliza overdraft used added to debts` (`balance: 2000.0, fulizaUsed: 3500.0`) fails to return `totalDebts: 3500.0`.
