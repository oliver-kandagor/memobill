# Challenge Report: Milestone 2 Core Financial Engine & Kenyan Localization Models

**Author**: `teamwork_challenger` (M2 Challenger 2 — Empirical Challenger)  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Date**: 2026-11-02  
**Test Suite Executed**: `test/unit/m2_adversarial_stress_test.dart` + full test suite (153 tests total)

---

## Challenge Summary

**Overall risk assessment**: MEDIUM

The core computational logic, boundary conditions, and database transaction atomicity are robust and resilient under high-volume concurrency, invalid foreign keys, and extreme boundary values.
However, empirical stress testing surfaced an architectural inconsistency in how M-Pesa overdrafts (Fuliza) are simultaneously recorded across both negative account balances and utilized overdraft fields, resulting in a dual-accounting double-count in `FinancialCalculator.calculateNetWorth` and `Account.availableBalance`.

---

## Challenges

### [Medium] Challenge 1: Dual-Accounting of Fuliza Overdraft in Net Worth and Available Balance

- **Assumption challenged**: The model assumed that calculating debts via `debts += balance.abs()` (for negative balances) plus `debts += fulizaUsed` (for active overdrafts) would accurately aggregate liabilities across accounts.
- **Attack scenario**:
  1. An M-Pesa account with a 10,000 KES Fuliza limit starts with 1,000 KES balance.
  2. The user records a 4,000 KES expense.
  3. `FinanceRepositoryImpl._adjustAccountBalanceInTxn` computes:
     - `newBalance = 1,000 - 4,000 = -3,000 KES`
     - `newFulizaUsed = clamp(-(-3,000), 0, 10,000) = 3,000 KES`
  4. Both values are persisted to SQLite: `balance = -3,000`, `fuliza_used = 3,000`.
  5. When `FinancialCalculator.calculateNetWorth` is called, it executes:
     - `if (acc.balance < 0.0) debts += acc.balance.abs()` (+3,000 KES)
     - `if (acc.fulizaUsed > 0.0) debts += acc.fulizaUsed` (+3,000 KES)
     - `totalDebts = 6,000 KES` and `netWorth = -6,000 KES` (an overstatement of 3,000 KES in debt).
  6. Similarly, in `Account.availableBalance`:
     - `remainingOverdraft = clamp(10,000 - 3,000, 0, 10,000) = 7,000 KES`
     - `return balance + remainingOverdraft = -3,000 + 7,000 = 4,000 KES` (the user has 7,000 KES overdraft available, but only 4,000 KES is reported).
- **Blast radius**:
  - In Milestone 3, the Assets Screen and Net Worth card will display double the user's actual Fuliza debt if both fields are populated by the transaction engine.
- **Mitigation**:
  - Unify the Fuliza accounting mental model in Milestone 3 UI/presentation:
    - **Option A (Recommended)**: In `FinancialCalculator.calculateNetWorth`, avoid adding `acc.fulizaUsed` if `acc.balance < 0` (or add `max(acc.balance.abs(), acc.fulizaUsed)` for M-Pesa accounts).
    - **Option B**: In `Account.availableBalance`, compute `type == AccountType.mpesa ? (fulizaOverdraftLimit - fulizaUsed + math.max(0.0, balance)) : balance`.

### [Low] Challenge 2: Discretionary Pool Exhaustion with Zero Daily Spend

- **Assumption challenged**: If a user's monthly discretionary pool is already exhausted prior to today (`spentToDate > monthlyDiscretionaryBudget`), the system should immediately warn the user about being overspent.
- **Attack scenario**:
  - Monthly budget: 20,000 KES.
  - Spent to date: 25,000 KES (pool = -5,000 KES).
  - Spent today: 0 KES.
  - `SafeToSpend` returns `isOverspent: false` and `illuminatedBlocks: 0`, because `remainingToday == 0` and `(pool <= 0 && spentToday > 0)` is false.
- **Blast radius**:
  - The digital bar shows 0 lighted blocks on day start rather than a full warning bar, until the user spends at least 0.01 KES today (at which point it immediately triggers `isOverspent = true` and 20 blocks).
- **Mitigation**:
  - This is acceptable as daily pacing indicates *today's* consumption, but presentation widgets in Milestone 3 should display a badge if `discretionaryPool <= 0`.

---

## Stress Test Results

Executed via:
```bash
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
flutter test test/unit/m2_adversarial_stress_test.dart
```

| # | Stress Scenario | Expected Behavior | Actual Behavior | Result |
|---|-----------------|-------------------|-----------------|--------|
| 1 | Circular transfers between 3 accounts + self-transfer | `cashIn: 0.0, cashOut: 0.0, net: 0.0, savingsRate: 0.0` | `cashIn: 0.0, cashOut: 0.0, net: 0.0, savingsRate: 0.0` | **PASS** |
| 2 | Zero amounts across all transaction types | Zero cash flow summary without null/NaN | `cashIn: 0.0, cashOut: 0.0, net: 0.0, savingsRate: 0.0` | **PASS** |
| 3 | Deficit spending: 0 income, 50,000,000 KES expense | `net: -50M, savingsRate: 0.0, isPositive: false` (no divide-by-zero) | `net: -50,000,000.0, savingsRate: 0.0` | **PASS** |
| 4 | High volume randomized: 1,000 interleaved transactions | Invariant `net == cashIn - cashOut` strictly holds | Match to 0.001 precision across 1,000 txs | **PASS** |
| 5 | Safe-to-Spend with 0 calendar days remaining | Guarded to 1 day; allowance equals remaining pool | `daysRemaining: 1, dailyAllowance: 15,000.0` | **PASS** |
| 6 | Safe-to-Spend with -10 calendar days remaining | Clamped to 1 day without crashing | `daysRemaining: 1, dailyAllowance: 10,000.0` | **PASS** |
| 7 | Safe-to-Spend with negative pool (-5,000) & 1 KES spent | `dailyAllowance: 0.0, isOverspent: true, blocks: 20` | `isOverspent: true, illuminatedBlocks: 20` | **PASS** |
| 8 | Safe-to-Spend overspent today by exact 0.01 KES | `isOverspent: true, illuminatedBlocks: 20` | `remainingToday: -0.01, isOverspent: true, blocks: 20` | **PASS** |
| 9 | Safe-to-Spend exact 100% daily budget (1,000 of 1,000) | `isOverspent: false, illuminatedBlocks: 20` | `remainingToday: 0.0, isOverspent: false, blocks: 20` | **PASS** |
| 10 | Safe-to-Spend with 0 KES monthly budget | Safe fallback; spending triggers overspent | `dailyAllowance: 0.0, isOverspent: true` on spend | **PASS** |
| 11 | Budget evaluation at exact 79.99% (7,999 / 10,000) | `BudgetStatusTier.normal` | `tier: normal, isNormal: true, remaining: 2001.0` | **PASS** |
| 12 | Budget evaluation at exact 80.00% (8,000 / 10,000) | `BudgetStatusTier.warning` | `tier: warning, isWarning: true, remaining: 2000.0` | **PASS** |
| 13 | Budget evaluation at exact 99.99% (9,999 / 10,000) | `BudgetStatusTier.warning` | `tier: warning, isWarning: true, remaining: 1.0` | **PASS** |
| 14 | Budget evaluation at exact 100.00% (10,000 / 10,000) | `BudgetStatusTier.warning` (boundary requirement) | `tier: warning, isWarning: true, remaining: 0.0` | **PASS** |
| 15 | Budget evaluation at exact 100.01% (10,001 / 10,000) | `BudgetStatusTier.overspent` | `tier: overspent, isOverspent: true` | **PASS** |
| 16 | Budget evaluation at sub-cent 10,000.01 / 10,000 | `BudgetStatusTier.overspent` | `tier: overspent, isOverspent: true` | **PASS** |
| 17 | Extreme overdrawn accounts (Credit Card -250K, Bank -100K) | `totalAssets: 0.0, totalDebts: 400,000.0, netWorth: -400,000.0` | `totalDebts: 400,000.0, netWorth: -400,000.0` | **PASS** |
| 18 | Atomic rollback on non-existent account ID | Throws `DatabaseException`, no partial balance mutation | Threw `DatabaseException`, balance untouched | **PASS** |
| 19 | Atomic rollback on non-existent category ID | Throws `DatabaseException`, transaction not inserted | Threw `DatabaseException`, ledger clean | **PASS** |
| 20 | SQLite Cascade Delete: Delete account with 3 transactions | SQLite cascades and deletes all 3 transactions | All 3 transactions deleted via cascade | **PASS** |
| 21 | SQLite Restrict Delete: Delete category with active tx | Throws `DatabaseException` due to `ON DELETE RESTRICT` | Foreign key restrict exception thrown | **PASS** |
| 22 | Concurrency: 50 simultaneous transactions on one account | Serialized atomicity, balance decrements by exact 50,000 | Final balance: exactly 50,000.0, 50 txs stored | **PASS** |
| 23 | Concurrency: 40 simultaneous bi-directional transfers | Zero-sum balance preservation (50K started -> 50K final) | Both accounts preserved exact 50,000.0 | **PASS** |
| 24 | Transaction update: Expense changed to Income | Balance adjusts by net swing (+2000 revert, +3000 apply) | Balance correctly transitioned from 8,000 to 13,000 | **PASS** |
| 25 | Fuliza lifecycle persistence test | Records `balance: -3000` & `fulizaUsed: 3000` | Persisted and confirmed dual-value behavior | **PASS** |

---

## Unchallenged Areas

- **Platform-specific SQLite encryption**: `sqflite_sqlcipher` was not evaluated as standard SQLite was specified.
- **Physical SQLite storage limits (>100,000 rows)**: Out of scope for Milestone 2 unit/repository verification.
