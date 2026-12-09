# Analysis Report: Fuliza Overdraft Remediation for Net Worth & Available Balance

**Author**: `m2_explorer_r2_1` (Teamwork Explorer)  
**Milestone**: Milestone 2 Iteration 2 (Remediation for Net Worth & Available Balance)  
**Date**: 2026-11-02  
**Target Files**:
- `lib/domain/services/financial_calculator.dart` (`calculateNetWorth`, lines 297–321)
- `lib/data/models/account_model.dart` (`availableBalance`, lines 89–96)
- Companion test updates in `test/unit/financial_calculator_test.dart` and `test/unit/models_serialization_test.dart`

---

## 1. Executive Summary

Milestone 2 Iteration 1 Gate review identified a critical mathematical flaw in Kenyan Fuliza overdraft handling:
When an M-Pesa account balance is negative due to Fuliza overdraft, the overdraft liability is double-counted in `FinancialCalculator.calculateNetWorth` (artificially reducing user net worth and total balance by double the overdraft), and the overdraft is double-deducted in `Account.availableBalance` (showing `0.00 KES` or negative purchasing power even when substantial overdraft headroom remains).
This report provides the exact mathematical model, surgical code diffs, and verification test cases to remediate both defects cleanly without side effects.

---

## 2. Problem Statement & Scope

### 2.1 The Two Defect Paths
1. **`FinancialCalculator.calculateNetWorth`**:
   - Debts are accumulated by adding both negative account balances (`acc.balance.abs()`) AND `acc.fulizaUsed`.
   - When an M-Pesa account is overdrawn via `_adjustAccountBalance` / `_adjustAccountBalanceInTxn`, `balance` becomes `-X` (e.g., `-2,500.00 KES`) and `fulizaUsed` becomes `X` (e.g., `2,500.00 KES`).
   - `calculateNetWorth` adds `2,500.00` from `balance.abs()` and another `2,500.00` from `fulizaUsed`, reporting `5,000.00 KES` total debt.
   - Downstream, `totalBalanceProvider` (`netWorth.totalAssets - netWorth.totalDebts`) penalizes the user's dashboard balance by double the actual overdraft liability.

2. **`Account.availableBalance`**:
   - The getter computes `remainingOverdraft = (fulizaOverdraftLimit - fulizaUsed).clamp(0.0, fulizaOverdraftLimit)` and returns `balance + remainingOverdraft`.
   - When `balance < 0`, `balance` already equals `-fulizaUsed`.
   - Thus, `balance + remainingOverdraft = (-fulizaUsed) + (fulizaOverdraftLimit - fulizaUsed) = fulizaOverdraftLimit - 2 * fulizaUsed`.
   - If an M-Pesa user with a 10,000 KES limit draws 6,000 KES (`balance = -6,000`, `fulizaUsed = 6,000`, remaining overdraft = 4,000), `availableBalance` computes `-6,000 + 4,000 = -2,000 KES`. The user is reported as having negative purchasing power despite having 4,000 KES of approved overdraft available.

---

## 3. Mathematical & Accounting Analysis

### 3.1 Fuliza Mechanics in Kenyan Mobile Money
In Kenya, Safaricom's Fuliza is an automated overdraft facility linked to an M-Pesa mobile wallet:
- An approved limit $L$ is granted (e.g., KES 10,000).
- When a user has cash $C$ (e.g., KES 1,000) and executes an expense of $E$ (e.g., KES 3,500):
  1. Cash is completely exhausted ($C \to 0$).
  2. Overdraft $U = E - C = 2,500\text{ KES}$ is drawn.
  3. The user owes Safaricom $U = 2,500\text{ KES}$.
  4. The user has remaining borrowing power $L - U = 10,000 - 2,500 = 7,500\text{ KES}$.

### 3.2 Memobill Ledger Representation
In Memobill's repository layer (`FinanceRepositoryImpl._adjustAccountBalanceInTxn`, `DatabaseHelper._adjustAccountBalance`, and `MockFinanceRepository._adjustAccountBalance`):
```dart
newBalance = account.balance + delta;
if (account.type == AccountType.mpesa && account.fulizaOverdraftLimit > 0) {
  if (newBalance < 0) {
    newFulizaUsed = (-newBalance).clamp(0.0, account.fulizaOverdraftLimit);
  } else {
    newFulizaUsed = 0.0;
  }
}
```
Thus, whenever $B < 0$:
- $B = -U$ (or $B \le -U$ if fees/manual balance adjustment occur).
- `acc.balance.abs()` and `acc.fulizaUsed` represent the **same underlying economic liability**.

### 3.3 Available Balance Derivation
For an account with balance $B$, limit $L$, and utilized overdraft $U$:
- If $B \ge 0$: The user possesses cash $B$ plus unused credit $L - U$.
  $$\text{Available} = B + (L - U)$$
- If $B < 0$: Cash is depleted ($0$). The user possesses only the unused overdraft credit $L - U$.
  $$\text{Available} = L - U$$
Notice that adding $B$ when $B < 0$ subtracts $U$ twice:
$$\text{Available}_{\text{buggy}} = -U + (L - U) = L - 2U$$
By guarding $B < 0$, the calculation simplifies to:
```dart
if (balance < 0) {
  return remainingOverdraft;
}
return balance + remainingOverdraft;
```
Or equivalently:
$$\text{Available} = \max(0.0, B) + (L - U)$$

### 3.4 Net Worth Derivation
The fundamental accounting equation is:
$$\text{Net Worth} = \text{Total Assets} - \text{Total Liabilities (Debts)}$$
For any account $a$:
- **Asset contribution**:
  $$\text{Asset}(a) = \begin{cases} a.balance & \text{if } a.balance > 0 \\ 0 & \text{otherwise} \end{cases}$$
- **Debt contribution**:
  - Non-M-Pesa account (Bank overdraft, credit card):
    $$\text{Debt}(a) = \begin{cases} |a.balance| & \text{if } a.balance < 0 \\ 0 & \text{otherwise} \end{cases}$$
  - M-Pesa account with potential Fuliza:
    - If $a.balance < 0$, the negative balance is already a debt of $|a.balance|$. If $a.fulizaUsed > |a.balance|$, any excess is also a debt:
      $$\text{Debt}(a) = |a.balance| + \max(0.0, a.fulizaUsed - |a.balance|) = \max(|a.balance|, a.fulizaUsed)$$
    - If $a.balance \ge 0$, any outstanding $a.fulizaUsed$ is a debt:
      $$\text{Debt}(a) = a.fulizaUsed$$

Combining these:
```dart
if (acc.balance < 0.0) {
  debts += math.max(acc.balance.abs(), acc.fulizaUsed);
} else if (acc.fulizaUsed > 0.0) {
  debts += acc.fulizaUsed;
}
```
This formulation handles all 5 possible permutations seamlessly:
1. Normal M-Pesa ($B > 0, U = 0$): Asset $B$, Debt $0$.
2. Overdrawn M-Pesa ($B = -2500, U = 2500$): Asset $0$, Debt $\max(2500, 2500) = 2500$.
3. Overdrawn M-Pesa with excess fee ($B = -2000, U = 2500$): Asset $0$, Debt $\max(2000, 2500) = 2500$.
4. Overdrawn M-Pesa with excess negative balance ($B = -3000, U = 2500$): Asset $0$, Debt $\max(3000, 2500) = 3000$.
5. M-Pesa with positive balance and uncollected Fuliza debt ($B = 2000, U = 3500$, as in `financial_calculator_test.dart:340`): Asset $2000$, Debt $3500$.

---

## 4. Proposed Surgical Code Snippets

### 4.1 Fix 1: `Account.availableBalance` in `lib/data/models/account_model.dart`

**Location**: Lines 89–96

**Before**:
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

**After**:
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

### 4.2 Fix 2: `FinancialCalculator.calculateNetWorth` in `lib/domain/services/financial_calculator.dart`

**Location**: Lines 303–315

**Before**:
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

**After**:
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

*Note*: `import 'dart:math' as math;` is already present at line 1 of `lib/domain/services/financial_calculator.dart`.

---

## 5. Companion Test Alignments

### 5.1 Update in `test/unit/models_serialization_test.dart`
**Location**: Line 58  
The previous test asserted `-2500.0 + 2500.0` (= `0.0`), asserting against the defect.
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
      expect(account.availableBalance, 2500.0); // Corrected from -2500.0 + 2500.0 (was 0.0)
    });
```

### 5.2 Add Dedicated Test in `test/unit/financial_calculator_test.dart`
Add under `group('FinancialCalculator - Kenyan Net Worth', ...)`:
```dart
    test('Overdrawn M-Pesa account does not double-count Fuliza debt in Net Worth', () {
      final accounts = [
        Account(
          id: 'acc_mpesa',
          name: 'M-Pesa',
          type: AccountType.mpesa,
          balance: -2500.0,
          fulizaOverdraftLimit: 10000.0,
          fulizaUsed: 2500.0,
        ),
        Account(
          id: 'acc_bank',
          name: 'Equity Bank',
          type: AccountType.bank,
          balance: 20000.0,
        ),
      ];
      final nw = FinancialCalculator.calculateNetWorth(accounts);
      expect(nw.totalAssets, 20000.0);
      expect(nw.totalDebts, 2500.0); // Must be exactly 2500.0, NOT 5000.0
      expect(nw.netWorth, 17500.0);  // Must be 20000.0 - 2500.0 = 17500.0
    });
```

---

## 6. Verification & Impact Matrix

| Area | Component | Before Fix | After Fix |
|---|---|---|---|
| **M-Pesa Net Worth** | Overdrawn M-Pesa (`bal: -2500, used: 2500`) | Debt = `5,000 KES` | Debt = `2,500 KES` |
| **Total Balance Provider** | `ref.watch(totalBalanceProvider)` | Depressed by `2X` overdraft | Accurate net wealth |
| **Purchasing Power** | M-Pesa (`bal: -2500, limit: 5000, used: 2500`) | Available = `0.00 KES` | Available = `2,500.00 KES` |
| **High Overdraft Draw** | M-Pesa (`bal: -6000, limit: 10000, used: 6000`) | Available = `-2,000.00 KES` | Available = `4,000.00 KES` |
| **Standard Cash/Bank** | Non-M-Pesa accounts | Unchanged | Unchanged |
| **Existing Tests** | `financial_calculator_test.dart:339` (`bal: 2000, used: 3500`) | Debt = `3,500 KES` | Debt = `3,500 KES` (Passes) |
