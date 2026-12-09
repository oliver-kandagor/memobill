# Technical Analysis & Architecture Specification: Financial Calculator & Repository Engine (M2)

**Author**: `teamwork_explorer` (M2 Explorer 3)  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Reference Sources**: `monsey-claude-html/`, `spec_miner_survey_ref/reference_spec.md`, `PROJECT.md`, `ORIGINAL_REQUEST.md`  
**Target Output Files**:
- `lib/domain/services/financial_calculator.dart`
- `lib/data/repositories/finance_repository.dart`
- `lib/data/repositories/finance_repository_impl.dart`
- `lib/data/repositories/mock_finance_repository.dart`
- `lib/presentation/providers/finance_providers.dart`
- `test/unit/financial_calculator_test.dart`
- `test/unit/finance_repository_test.dart`

---

## 1. Architectural Overview & Design Philosophy

Memobill's financial engine is architected around Clean Architecture and Domain-Driven Design principles:

```
┌──────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│   (Screens, Widgets, Riverpod Providers & AsyncNotifiers)    │
└───────────────────────────────┬──────────────────────────────┘
                                │ watches / dispatches
                                ▼
┌──────────────────────────────────────────────────────────────┐
│                      Domain Layer                            │
│   (Pure Calculators: CashFlow, SafeToSpend, NetWorth, Budget)│
└───────────────────────────────┬──────────────────────────────┘
                                │ calls repository
                                ▼
┌──────────────────────────────────────────────────────────────┐
│                      Data Layer                              │
│   - FinanceRepository (Abstract Contract)                    │
│   - FinanceRepositoryImpl (SQLite with Balance Rollback)     │
│   - MockFinanceRepository (In-Memory Deterministic Mock)     │
│   - Models: Account, Transaction, Budget, Category, Goal     │
└──────────────────────────────────────────────────────────────┘
```

### Key Architectural Invariants:
1. **Zero Side-Effect Domain Functions**: `FinancialCalculator` is a static class of pure functions. It takes raw immutable collections/values and returns immutable calculation value objects. It possesses zero database, platform, or UI dependencies.
2. **Transfer Invariant**: Internal transfers between a user's own accounts/wallets (`TransactionType.transfer`) are **strictly excluded** from Cash In, Cash Out, and Savings Rate calculations. They adjust balance locations, but do not represent income or expenditure.
3. **Atomic Balance Adjustments with Rollback**: Whenever a transaction is inserted, updated, or deleted in `FinanceRepository`, the affected account balances are automatically updated within an atomic database transaction. If an operation fails, all balance changes rollback automatically.
4. **Deterministic In-Memory Mocking**: `MockFinanceRepository` provides 100% behavioral parity with `FinanceRepositoryImpl` without filesystem or SQLite C-library overhead, guaranteeing rapid, non-flaky unit tests.

---

## 2. Domain Calculation Engine (`FinancialCalculator`)

### 2.1 Formal Mathematical Specifications

#### A. Cash Flow Formula
For a given set of transactions $\mathcal{T} = \{t_1, t_2, \dots, t_n\}$ within a selected period:

$$\text{Cash In} = \sum_{t \in \mathcal{T},\, t.\text{type} = \text{income}} t.\text{amount}$$

$$\text{Cash Out} = \sum_{t \in \mathcal{T},\, t.\text{type} = \text{expense}} t.\text{amount}$$

$$\text{Net Cash Flow} = \text{Cash In} - \text{Cash Out}$$

$$\text{Savings Rate} = \begin{cases} \dfrac{\text{Net Cash Flow}}{\text{Cash In}} & \text{if } \text{Cash In} > 0 \\ 0.0 & \text{otherwise} \end{cases}$$

> **Critical Rule**: All transactions where $t.\text{type} = \text{transfer}$ are strictly filtered out:
> $$\forall t \in \mathcal{T} \text{ where } t.\text{type} = \text{transfer} \implies t \notin \text{Cash In} \land t \notin \text{Cash Out}$$

#### B. Safe-to-Spend 20-Block Daily Allowance Pacing
Adapted from Monsey's `SafeToSpend.jsx`, this algorithm calculates the allowable daily spending rate to prevent cash exhaustion before the next payday:

1. **Discretionary Pool**:
   $$\text{Discretionary Pool} = \text{Monthly Discretionary Budget} - \text{Spent to Date}$$
   *If user has not set a monthly discretionary budget, default to: $(\text{Monthly Income} - \text{Fixed Commitments} - \text{Savings Goals})$.*

2. **Daily Allowance**:
   $$\text{Days Remaining} = \max(1, \text{daysUntilCycleEnd})$$
   $$\text{Daily Allowance} = \begin{cases} \dfrac{\text{Discretionary Pool}}{\text{Days Remaining}} & \text{if } \text{Discretionary Pool} > 0 \\ 0.0 & \text{otherwise} \end{cases}$$

3. **Today's Remaining Allowance**:
   $$\text{Remaining Today} = \text{Daily Allowance} - \text{Spent Today}$$

4. **Today's Total Target & Overspent State**:
   $$\text{Daily Target} = \text{Daily Allowance}$$
   $$\text{isOverspent} = (\text{Remaining Today} < 0) \lor (\text{Discretionary Pool} \le 0 \land \text{Spent Today} > 0)$$

5. **20-Block Digital Indicator Metric ($n = 20$)**:
   $$\text{Illuminated Blocks} = \begin{cases} 
   20 & \text{if } \text{isOverspent} \\
   0 & \text{if } \text{Daily Target} \le 0 \land \text{Spent Today} = 0 \\
   \operatorname{clamp}\left(0, 20, \operatorname{round}\left(\dfrac{\text{Spent Today}}{\text{Daily Target}} \times 20\right)\right) & \text{otherwise}
   \end{cases}$$

#### C. Category Budget Status Evaluation
For a category budget with monthly limit $L$ and current spent amount $S$:

$$\text{Percentage} = \begin{cases} \dfrac{S}{L} & \text{if } L > 0 \\ (S > 0 ? 1.0 : 0.0) & \text{if } L \le 0 \end{cases}$$

$$\text{Remaining} = \max(0.0, L - S)$$

$$\text{Budget Status Tier} = \begin{cases}
\text{overspent} & \text{if } S > L \text{ (i.e. } \text{Percentage} > 1.0\text{)} \\
\text{warning} & \text{if } 0.8 \le \text{Percentage} \le 1.0 \\
\text{normal} & \text{if } \text{Percentage} < 0.8
\end{cases}$$

**Velocity Projection**:
Given $D_{\text{passed}}$ days elapsed in the month and $D_{\text{total}}$ days in the month:
$$\text{Projected Spend} = \begin{cases} \left(\dfrac{S}{D_{\text{passed}}}\right) \times D_{\text{total}} & \text{if } D_{\text{passed}} > 0 \\ S & \text{otherwise} \end{cases}$$

#### D. Kenyan Net Worth Formula
Accounts in Kenya encompass positive asset balances (M-Pesa, bank, cash, Sacco, MMF) as well as credit facilities and overdrafts (M-Pesa Fuliza, credit cards, bank loans):

$$\text{Total Assets} = \sum_{a \in \text{Accounts},\, a.\text{balance} > 0} a.\text{balance}$$

$$\text{Total Debts} = \sum_{a \in \text{Accounts},\, a.\text{balance} < 0} |a.\text{balance}| + \sum_{a \in \text{Accounts}} a.\text{fulizaUsed}$$

$$\text{Net Worth} = \text{Total Assets} - \text{Total Debts}$$

---

### 2.2 Dart Specification: `FinancialCalculator` & Value Objects

Below is the concrete code specification for `lib/domain/services/financial_calculator.dart`:

```dart
import 'dart:math' as math;
import '../../data/models/account_model.dart';
import '../../data/models/budget_model.dart';
import '../../data/models/transaction_model.dart';

/// Immutable summary of cash inflows, outflows, and net retention.
class CashFlowSummary {
  final double cashIn;
  final double cashOut;
  final double net;
  final double savingsRate; // e.g. 0.25 for 25%

  const CashFlowSummary({
    required this.cashIn,
    required this.cashOut,
    required this.net,
    required this.savingsRate,
  });

  static const zero = CashFlowSummary(
    cashIn: 0.0,
    cashOut: 0.0,
    net: 0.0,
    savingsRate: 0.0,
  );

  bool get isPositive => net >= 0;
  double get savingsPercentage => savingsRate * 100;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is CashFlowSummary &&
          runtimeType == other.runtimeType &&
          cashIn == other.cashIn &&
          cashOut == other.cashOut &&
          net == other.net &&
          savingsRate == other.savingsRate;

  @override
  int get hashCode => Object.hash(cashIn, cashOut, net, savingsRate);

  @override
  String toString() =>
      'CashFlowSummary(cashIn: $cashIn, cashOut: $cashOut, net: $net, savingsRate: ${(savingsRate * 100).toStringAsFixed(1)}%)';
}

/// Digital 20-block pacing state for daily discretionary spending.
class SafeToSpend {
  final double dailyAllowance;     // Target allowance for today
  final double spentToday;          // Discretionary expenses logged today
  final double remainingToday;      // dailyAllowance - spentToday (can be negative)
  final double discretionaryPool;   // Remaining monthly pool
  final int daysRemaining;          // Days left in current cycle
  final int illuminatedBlocks;      // 0 to 20 blocks
  final bool isOverspent;           // True if remainingToday < 0

  const SafeToSpend({
    required this.dailyAllowance,
    required this.spentToday,
    required this.remainingToday,
    required this.discretionaryPool,
    required this.daysRemaining,
    required this.illuminatedBlocks,
    required this.isOverspent,
  });

  static const zero = SafeToSpend(
    dailyAllowance: 0.0,
    spentToday: 0.0,
    remainingToday: 0.0,
    discretionaryPool: 0.0,
    daysRemaining: 1,
    illuminatedBlocks: 0,
    isOverspent: false,
  );

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is SafeToSpend &&
          runtimeType == other.runtimeType &&
          dailyAllowance == other.dailyAllowance &&
          spentToday == other.spentToday &&
          remainingToday == other.remainingToday &&
          discretionaryPool == other.discretionaryPool &&
          daysRemaining == other.daysRemaining &&
          illuminatedBlocks == other.illuminatedBlocks &&
          isOverspent == other.isOverspent;

  @override
  int get hashCode => Object.hash(
        dailyAllowance,
        spentToday,
        remainingToday,
        discretionaryPool,
        daysRemaining,
        illuminatedBlocks,
        isOverspent,
      );

  @override
  String toString() =>
      'SafeToSpend(remainingToday: $remainingToday, dailyAllowance: $dailyAllowance, blocks: $illuminatedBlocks/20, over: $isOverspent)';
}

/// Budget status health categories.
enum BudgetStatusTier {
  normal,   // < 80% spent
  warning,  // >= 80% and <= 100% spent
  overspent // > 100% spent
}

/// Comprehensive health evaluation of a category budget.
class BudgetStatus {
  final Budget budget;
  final double spent;
  final double remaining;
  final double percentage; // 0.0 to 1.0+
  final BudgetStatusTier tier;
  final double? projectedSpend;

  const BudgetStatus({
    required this.budget,
    required this.spent,
    required this.remaining,
    required this.percentage,
    required this.tier,
    this.projectedSpend,
  });

  bool get isNormal => tier == BudgetStatusTier.normal;
  bool get isWarning => tier == BudgetStatusTier.warning;
  bool get isOverspent => tier == BudgetStatusTier.overspent;
}

/// Kenyan Net Worth breakdown.
class NetWorthSummary {
  final double totalAssets;
  final double totalDebts;
  final double netWorth;

  const NetWorthSummary({
    required this.totalAssets,
    required this.totalDebts,
    required this.netWorth,
  });

  static const zero = NetWorthSummary(
    totalAssets: 0.0,
    totalDebts: 0.0,
    netWorth: 0.0,
  );

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NetWorthSummary &&
          runtimeType == other.runtimeType &&
          totalAssets == other.totalAssets &&
          totalDebts == other.totalDebts &&
          netWorth == other.netWorth;

  @override
  int get hashCode => Object.hash(totalAssets, totalDebts, netWorth);

  @override
  String toString() =>
      'NetWorthSummary(assets: $totalAssets, debts: $totalDebts, netWorth: $netWorth)';
}

/// Pure static calculation functions for Memobill.
class FinancialCalculator {
  FinancialCalculator._();

  /// Calculates Cash In, Cash Out, Net Cash Flow, and Savings Rate.
  ///
  /// CRITICAL INVARIANT: Transactions with [TransactionType.transfer]
  /// are strictly excluded from both [cashIn] and [cashOut].
  static CashFlowSummary calculateCashFlow(List<Transaction> transactions) {
    if (transactions.isEmpty) return CashFlowSummary.zero;

    double cashIn = 0.0;
    double cashOut = 0.0;

    for (final tx in transactions) {
      if (tx.type == TransactionType.transfer) {
        // Exclude internal transfers between user accounts
        continue;
      } else if (tx.type == TransactionType.income) {
        cashIn += tx.amount;
      } else if (tx.type == TransactionType.expense) {
        cashOut += tx.amount;
      }
    }

    final net = cashIn - cashOut;
    final savingsRate = cashIn > 0.0 ? (net / cashIn) : 0.0;

    return CashFlowSummary(
      cashIn: cashIn,
      cashOut: cashOut,
      net: net,
      savingsRate: savingsRate,
    );
  }

  /// Calculates the 20-block Safe-to-Spend pacing metric.
  ///
  /// [monthlyDiscretionaryBudget]: Total budget allocated for discretionary spend.
  /// [spentToDate]: Total discretionary spend logged in current monthly cycle before today.
  /// [spentToday]: Discretionary spend logged today.
  /// [daysRemainingInMonth]: Calendar days remaining in cycle (including today).
  static SafeToSpend calculateSafeToSpend({
    required double monthlyDiscretionaryBudget,
    required double spentToDate,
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
      blocks = 20; // Full red warning bar
    } else if (dailyAllowance > 0.0) {
      final ratio = spentToday / dailyAllowance;
      blocks = (ratio * 20).round().clamp(0, 20);
    } else {
      blocks = spentToday > 0 ? 20 : 0;
    }

    return SafeToSpend(
      dailyAllowance: dailyAllowance,
      spentToday: spentToday,
      remainingToday: remainingToday,
      discretionaryPool: pool,
      daysRemaining: effectiveDays,
      illuminatedBlocks: blocks,
      isOverspent: isOver,
    );
  }

  /// Evaluates health, status tier, and spend projection of a budget.
  static BudgetStatus evaluateBudget(
    Budget budget,
    double currentSpent, {
    int? daysPassedInMonth,
    int? totalDaysInMonth,
  }) {
    final limit = budget.monthlyLimit;
    final percentage = limit > 0.0 ? (currentSpent / limit) : (currentSpent > 0.0 ? 1.0 : 0.0);
    final remaining = math.max(0.0, limit - currentSpent);

    BudgetStatusTier tier;
    if (currentSpent > limit) {
      tier = BudgetStatusTier.overspent;
    } else if (percentage >= 0.8) {
      tier = BudgetStatusTier.warning;
    } else {
      tier = BudgetStatusTier.normal;
    }

    double? projected;
    if (daysPassedInMonth != null &&
        totalDaysInMonth != null &&
        daysPassedInMonth > 0 &&
        totalDaysInMonth >= daysPassedInMonth) {
      projected = (currentSpent / daysPassedInMonth) * totalDaysInMonth;
    }

    return BudgetStatus(
      budget: budget,
      spent: currentSpent,
      remaining: remaining,
      percentage: percentage,
      tier: tier,
      projectedSpend: projected,
    );
  }

  /// Computes Kenyan Net Worth across all user accounts.
  ///
  /// Assets: Positive account balances.
  /// Debts: Negative balances (credit cards/overdrafts) + Fuliza overdraft utilized.
  static NetWorthSummary calculateNetWorth(List<Account> accounts) {
    if (accounts.isEmpty) return NetWorthSummary.zero;

    double assets = 0.0;
    double debts = 0.0;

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

    return NetWorthSummary(
      totalAssets: assets,
      totalDebts: debts,
      netWorth: assets - debts,
    );
  }
}
```

---

## 3. Persistent Repository Architecture (`FinanceRepository`)

### 3.1 Abstract Contract: `FinanceRepository`
File path: `lib/data/repositories/finance_repository.dart`

```dart
import '../models/account_model.dart';
import '../models/transaction_model.dart';
import '../models/budget_model.dart';
import '../models/category_model.dart';
import '../models/goal_model.dart';

/// Filter parameters for querying transactions.
class TransactionFilter {
  final String? accountId;
  final String? categoryId;
  final TransactionType? type;
  final DateTime? startDate;
  final DateTime? endDate;
  final String? searchQuery;

  const TransactionFilter({
    this.accountId,
    this.categoryId,
    this.type,
    this.startDate,
    this.endDate,
    this.searchQuery,
  });
}

/// Abstract contract for managing all financial entities and ledger mutations.
abstract class FinanceRepository {
  // Accounts
  Future<List<Account>> getAccounts();
  Future<Account?> getAccountById(String id);
  Future<void> saveAccount(Account account);
  Future<void> deleteAccount(String accountId);
  Future<void> updateAccountBalance(String accountId, double newBalance);

  // Transactions (with automatic balance adjustments)
  Future<List<Transaction>> getTransactions({TransactionFilter? filter});
  Future<Transaction?> getTransactionById(String id);
  Future<void> addTransaction(Transaction transaction);
  Future<void> updateTransaction(Transaction transaction);
  Future<void> deleteTransaction(String transactionId);

  // Categories
  Future<List<Category>> getCategories();
  Future<Category?> getCategoryById(String id);
  Future<void> saveCategory(Category category);
  Future<void> deleteCategory(String categoryId);

  // Budgets
  Future<List<Budget>> getBudgets();
  Future<Budget?> getBudgetById(String id);
  Future<void> saveBudget(Budget budget);
  Future<void> deleteBudget(String budgetId);

  // Goals
  Future<List<Goal>> getGoals();
  Future<Goal?> getGoalById(String id);
  Future<void> saveGoal(Goal goal);
  Future<void> deleteGoal(String goalId);
  Future<void> recordGoalContribution({
    required String goalId,
    required String fromAccountId,
    required double amount,
  });

  // System & Reset
  Future<void> resetToDefaults();
}
```

---

### 3.2 Balance Adjustment & Rollback Algorithms

The repository is responsible for keeping account balances in strict sync with transactions. 

#### Adding a Transaction (`addTransaction`):
```dart
void _applyBalanceAdjustment(Transaction tx, Map<String, Account> accounts) {
  switch (tx.type) {
    case TransactionType.income:
      final account = accounts[tx.accountId]!;
      accounts[tx.accountId] = account.copyWith(balance: account.balance + tx.amount);
      break;
    case TransactionType.expense:
      final account = accounts[tx.accountId]!;
      accounts[tx.accountId] = account.copyWith(balance: account.balance - tx.amount);
      break;
    case TransactionType.transfer:
      final source = accounts[tx.accountId]!;
      final dest = accounts[tx.toAccountId]!;
      accounts[tx.accountId] = source.copyWith(balance: source.balance - tx.amount);
      accounts[tx.toAccountId!] = dest.copyWith(balance: dest.balance + tx.amount);
      break;
  }
}
```

#### Deleting a Transaction (`deleteTransaction` Rollback):
```dart
void _revertBalanceAdjustment(Transaction tx, Map<String, Account> accounts) {
  switch (tx.type) {
    case TransactionType.income:
      final account = accounts[tx.accountId]!;
      accounts[tx.accountId] = account.copyWith(balance: account.balance - tx.amount);
      break;
    case TransactionType.expense:
      final account = accounts[tx.accountId]!;
      accounts[tx.accountId] = account.copyWith(balance: account.balance + tx.amount);
      break;
    case TransactionType.transfer:
      final source = accounts[tx.accountId]!;
      final dest = accounts[tx.toAccountId]!;
      accounts[tx.accountId] = source.copyWith(balance: source.balance + tx.amount);
      accounts[tx.toAccountId!] = dest.copyWith(balance: dest.balance - tx.amount);
      break;
  }
}
```

#### Updating a Transaction (`updateTransaction`):
1. Fetch existing persisted transaction `oldTx = getTransactionById(newTx.id)`.
2. Revert `oldTx` balance effects via `_revertBalanceAdjustment(oldTx)`.
3. Apply `newTx` balance effects via `_applyBalanceAdjustment(newTx)`.
4. Persist updated transaction `newTx`.
5. Execute steps 2–4 inside a single SQLite transaction `db.transaction((txn) async { ... })`.

---

### 3.3 SQLite Implementation: `FinanceRepositoryImpl`
File path: `lib/data/repositories/finance_repository_impl.dart`

```dart
import 'package:sqflite/sqflite.dart';
import '../datasources/database_helper.dart';
import '../datasources/kenyan_defaults.dart';
import '../models/account_model.dart';
import '../models/transaction_model.dart';
import '../models/budget_model.dart';
import '../models/category_model.dart';
import '../models/goal_model.dart';
import 'finance_repository.dart';

class FinanceRepositoryImpl implements FinanceRepository {
  final DatabaseHelper _dbHelper;

  FinanceRepositoryImpl({DatabaseHelper? dbHelper})
      : _dbHelper = dbHelper ?? DatabaseHelper.instance;

  Future<Database> get _db => _dbHelper.database;

  // -------------------------------------------------------------
  // ACCOUNTS
  // -------------------------------------------------------------
  @override
  Future<List<Account>> getAccounts() async {
    final db = await _db;
    final maps = await db.query('accounts', orderBy: 'name ASC');
    return maps.map((m) => Account.fromMap(m)).toList();
  }

  @override
  Future<Account?> getAccountById(String id) async {
    final db = await _db;
    final maps = await db.query('accounts', where: 'id = ?', whereArgs: [id]);
    if (maps.isEmpty) return null;
    return Account.fromMap(maps.first);
  }

  @override
  Future<void> saveAccount(Account account) async {
    final db = await _db;
    await db.insert(
      'accounts',
      account.toMap(),
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  @override
  Future<void> deleteAccount(String accountId) async {
    final db = await _db;
    await db.delete('accounts', where: 'id = ?', whereArgs: [accountId]);
  }

  @override
  Future<void> updateAccountBalance(String accountId, double newBalance) async {
    final db = await _db;
    await db.update(
      'accounts',
      {'balance': newBalance},
      where: 'id = ?',
      whereArgs: [accountId],
    );
  }

  // -------------------------------------------------------------
  // TRANSACTIONS WITH AUTOMATIC BALANCE ADJUSTMENT & ROLLBACK
  // -------------------------------------------------------------
  @override
  Future<List<Transaction>> getTransactions({TransactionFilter? filter}) async {
    final db = await _db;
    String? whereClause;
    List<dynamic> whereArgs = [];

    if (filter != null) {
      final conditions = <String>[];
      if (filter.accountId != null) {
        conditions.add('(account_id = ? OR to_account_id = ?)');
        whereArgs.addAll([filter.accountId, filter.accountId]);
      }
      if (filter.categoryId != null) {
        conditions.add('category_id = ?');
        whereArgs.add(filter.categoryId);
      }
      if (filter.type != null) {
        conditions.add('type = ?');
        whereArgs.add(filter.type!.name);
      }
      if (filter.startDate != null) {
        conditions.add('date >= ?');
        whereArgs.add(filter.startDate!.toIso8601String());
      }
      if (filter.endDate != null) {
        conditions.add('date <= ?');
        whereArgs.add(filter.endDate!.toIso8601String());
      }
      if (filter.searchQuery != null && filter.searchQuery!.isNotEmpty) {
        conditions.add('(note LIKE ? OR id LIKE ?)');
        whereArgs.addAll(['%${filter.searchQuery}%', '%${filter.searchQuery}%']);
      }
      if (conditions.isNotEmpty) {
        whereClause = conditions.join(' AND ');
      }
    }

    final maps = await db.query(
      'transactions',
      where: whereClause,
      whereArgs: whereArgs.isEmpty ? null : whereArgs,
      orderBy: 'date DESC, id DESC',
    );
    return maps.map((m) => Transaction.fromMap(m)).toList();
  }

  @override
  Future<Transaction?> getTransactionById(String id) async {
    final db = await _db;
    final maps = await db.query('transactions', where: 'id = ?', whereArgs: [id]);
    if (maps.isEmpty) return null;
    return Transaction.fromMap(maps.first);
  }

  @override
  Future<void> addTransaction(Transaction transaction) async {
    final db = await _db;
    await db.transaction((txn) async {
      // 1. Insert transaction
      await txn.insert(
        'transactions',
        transaction.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace,
      );

      // 2. Adjust balance
      await _applyTxnBalanceAdjustment(txn, transaction);
    });
  }

  @override
  Future<void> updateTransaction(Transaction transaction) async {
    final db = await _db;
    await db.transaction((txn) async {
      final oldMaps = await txn.query('transactions', where: 'id = ?', whereArgs: [transaction.id]);
      if (oldMaps.isNotEmpty) {
        final oldTx = Transaction.fromMap(oldMaps.first);
        // Rollback previous balance adjustment
        await _revertTxnBalanceAdjustment(txn, oldTx);
      }

      // Update transaction record
      await txn.update(
        'transactions',
        transaction.toMap(),
        where: 'id = ?',
        whereArgs: [transaction.id],
      );

      // Apply new balance adjustment
      await _applyTxnBalanceAdjustment(txn, transaction);
    });
  }

  @override
  Future<void> deleteTransaction(String transactionId) async {
    final db = await _db;
    await db.transaction((txn) async {
      final oldMaps = await txn.query('transactions', where: 'id = ?', whereArgs: [transactionId]);
      if (oldMaps.isNotEmpty) {
        final oldTx = Transaction.fromMap(oldMaps.first);
        await _revertTxnBalanceAdjustment(txn, oldTx);
      }
      await txn.delete('transactions', where: 'id = ?', whereArgs: [transactionId]);
    });
  }

  Future<void> _applyTxnBalanceAdjustment(TransactionExecutor txn, Transaction tx) async {
    if (tx.type == TransactionType.income) {
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance + ? WHERE id = ?',
        [tx.amount, tx.accountId],
      );
    } else if (tx.type == TransactionType.expense) {
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance - ? WHERE id = ?',
        [tx.amount, tx.accountId],
      );
    } else if (tx.type == TransactionType.transfer && tx.toAccountId != null) {
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance - ? WHERE id = ?',
        [tx.amount, tx.accountId],
      );
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance + ? WHERE id = ?',
        [tx.amount, tx.toAccountId],
      );
    }
  }

  Future<void> _revertTxnBalanceAdjustment(TransactionExecutor txn, Transaction tx) async {
    if (tx.type == TransactionType.income) {
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance - ? WHERE id = ?',
        [tx.amount, tx.accountId],
      );
    } else if (tx.type == TransactionType.expense) {
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance + ? WHERE id = ?',
        [tx.amount, tx.accountId],
      );
    } else if (tx.type == TransactionType.transfer && tx.toAccountId != null) {
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance + ? WHERE id = ?',
        [tx.amount, tx.accountId],
      );
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance - ? WHERE id = ?',
        [tx.amount, tx.toAccountId],
      );
    }
  }

  // -------------------------------------------------------------
  // CATEGORIES, BUDGETS, GOALS & RESET
  // -------------------------------------------------------------
  @override
  Future<List<Category>> getCategories() async {
    final db = await _db;
    final maps = await db.query('categories', orderBy: 'name ASC');
    return maps.map((m) => Category.fromMap(m)).toList();
  }

  @override
  Future<Category?> getCategoryById(String id) async {
    final db = await _db;
    final maps = await db.query('categories', where: 'id = ?', whereArgs: [id]);
    if (maps.isEmpty) return null;
    return Category.fromMap(maps.first);
  }

  @override
  Future<void> saveCategory(Category category) async {
    final db = await _db;
    await db.insert('categories', category.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  @override
  Future<void> deleteCategory(String categoryId) async {
    final db = await _db;
    await db.delete('categories', where: 'id = ?', whereArgs: [categoryId]);
  }

  @override
  Future<List<Budget>> getBudgets() async {
    final db = await _db;
    final maps = await db.query('budgets');
    return maps.map((m) => Budget.fromMap(m)).toList();
  }

  @override
  Future<Budget?> getBudgetById(String id) async {
    final db = await _db;
    final maps = await db.query('budgets', where: 'id = ?', whereArgs: [id]);
    if (maps.isEmpty) return null;
    return Budget.fromMap(maps.first);
  }

  @override
  Future<void> saveBudget(Budget budget) async {
    final db = await _db;
    await db.insert('budgets', budget.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  @override
  Future<void> deleteBudget(String budgetId) async {
    final db = await _db;
    await db.delete('budgets', where: 'id = ?', whereArgs: [budgetId]);
  }

  @override
  Future<List<Goal>> getGoals() async {
    final db = await _db;
    final maps = await db.query('goals');
    return maps.map((m) => Goal.fromMap(m)).toList();
  }

  @override
  Future<Goal?> getGoalById(String id) async {
    final db = await _db;
    final maps = await db.query('goals', where: 'id = ?', whereArgs: [id]);
    if (maps.isEmpty) return null;
    return Goal.fromMap(maps.first);
  }

  @override
  Future<void> saveGoal(Goal goal) async {
    final db = await _db;
    await db.insert('goals', goal.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  @override
  Future<void> deleteGoal(String goalId) async {
    final db = await _db;
    await db.delete('goals', where: 'id = ?', whereArgs: [goalId]);
  }

  @override
  Future<void> recordGoalContribution({
    required String goalId,
    required String fromAccountId,
    required double amount,
  }) async {
    final db = await _db;
    await db.transaction((txn) async {
      await txn.rawUpdate(
        'UPDATE accounts SET balance = balance - ? WHERE id = ?',
        [amount, fromAccountId],
      );
      await txn.rawUpdate(
        'UPDATE goals SET current_amount = current_amount + ? WHERE id = ?',
        [amount, goalId],
      );
    });
  }

  @override
  Future<void> resetToDefaults() async {
    final db = await _db;
    await db.transaction((txn) async {
      await txn.delete('transactions');
      await txn.delete('budgets');
      await txn.delete('goals');
      await txn.delete('accounts');
      await txn.delete('categories');

      // Re-seed default Kenyan accounts and categories
      for (final account in KenyanDefaults.defaultAccounts) {
        await txn.insert('accounts', account.toMap());
      }
      for (final category in KenyanDefaults.allCategories) {
        await txn.insert('categories', category.toMap());
      }
    });
  }
}
```

---

### 3.4 In-Memory Deterministic Mock: `MockFinanceRepository`
File path: `lib/data/repositories/mock_finance_repository.dart`

```dart
import '../datasources/kenyan_defaults.dart';
import '../models/account_model.dart';
import '../models/transaction_model.dart';
import '../models/budget_model.dart';
import '../models/category_model.dart';
import '../models/goal_model.dart';
import 'finance_repository.dart';

/// In-memory implementation of [FinanceRepository] for unit/widget tests and simulation.
class MockFinanceRepository implements FinanceRepository {
  final Map<String, Account> _accounts = {};
  final Map<String, Transaction> _transactions = {};
  final Map<String, Category> _categories = {};
  final Map<String, Budget> _budgets = {};
  final Map<String, Goal> _goals = {};

  MockFinanceRepository({bool seedDefaults = true}) {
    if (seedDefaults) {
      _seed();
    }
  }

  void _seed() {
    _accounts.clear();
    _transactions.clear();
    _categories.clear();
    _budgets.clear();
    _goals.clear();

    for (final acc in KenyanDefaults.defaultAccounts) {
      _accounts[acc.id] = acc;
    }
    for (final cat in KenyanDefaults.allCategories) {
      _categories[cat.id] = cat;
    }
  }

  // Accounts
  @override
  Future<List<Account>> getAccounts() async => _accounts.values.toList();

  @override
  Future<Account?> getAccountById(String id) async => _accounts[id];

  @override
  Future<void> saveAccount(Account account) async {
    _accounts[account.id] = account;
  }

  @override
  Future<void> deleteAccount(String accountId) async {
    _accounts.remove(accountId);
  }

  @override
  Future<void> updateAccountBalance(String accountId, double newBalance) async {
    final acc = _accounts[accountId];
    if (acc != null) {
      _accounts[accountId] = acc.copyWith(balance: newBalance);
    }
  }

  // Transactions
  @override
  Future<List<Transaction>> getTransactions({TransactionFilter? filter}) async {
    var list = _transactions.values.toList();
    if (filter != null) {
      if (filter.accountId != null) {
        list = list
            .where((t) =>
                t.accountId == filter.accountId || t.toAccountId == filter.accountId)
            .toList();
      }
      if (filter.categoryId != null) {
        list = list.where((t) => t.categoryId == filter.categoryId).toList();
      }
      if (filter.type != null) {
        list = list.where((t) => t.type == filter.type).toList();
      }
      if (filter.startDate != null) {
        list = list.where((t) => !t.date.isBefore(filter.startDate!)).toList();
      }
      if (filter.endDate != null) {
        list = list.where((t) => !t.date.isAfter(filter.endDate!)).toList();
      }
      if (filter.searchQuery != null && filter.searchQuery!.isNotEmpty) {
        final q = filter.searchQuery!.toLowerCase();
        list = list.where((t) => (t.note?.toLowerCase().contains(q) ?? false)).toList();
      }
    }
    list.sort((a, b) => b.date.compareTo(a.date));
    return list;
  }

  @override
  Future<Transaction?> getTransactionById(String id) async => _transactions[id];

  @override
  Future<void> addTransaction(Transaction transaction) async {
    _transactions[transaction.id] = transaction;
    _applyBalance(transaction);
  }

  @override
  Future<void> updateTransaction(Transaction transaction) async {
    final old = _transactions[transaction.id];
    if (old != null) {
      _revertBalance(old);
    }
    _transactions[transaction.id] = transaction;
    _applyBalance(transaction);
  }

  @override
  Future<void> deleteTransaction(String transactionId) async {
    final old = _transactions.remove(transactionId);
    if (old != null) {
      _revertBalance(old);
    }
  }

  void _applyBalance(Transaction tx) {
    if (tx.type == TransactionType.income) {
      final acc = _accounts[tx.accountId];
      if (acc != null) {
        _accounts[tx.accountId] = acc.copyWith(balance: acc.balance + tx.amount);
      }
    } else if (tx.type == TransactionType.expense) {
      final acc = _accounts[tx.accountId];
      if (acc != null) {
        _accounts[tx.accountId] = acc.copyWith(balance: acc.balance - tx.amount);
      }
    } else if (tx.type == TransactionType.transfer && tx.toAccountId != null) {
      final src = _accounts[tx.accountId];
      final dst = _accounts[tx.toAccountId];
      if (src != null) {
        _accounts[tx.accountId] = src.copyWith(balance: src.balance - tx.amount);
      }
      if (dst != null) {
        _accounts[tx.toAccountId!] = dst.copyWith(balance: dst.balance + tx.amount);
      }
    }
  }

  void _revertBalance(Transaction tx) {
    if (tx.type == TransactionType.income) {
      final acc = _accounts[tx.accountId];
      if (acc != null) {
        _accounts[tx.accountId] = acc.copyWith(balance: acc.balance - tx.amount);
      }
    } else if (tx.type == TransactionType.expense) {
      final acc = _accounts[tx.accountId];
      if (acc != null) {
        _accounts[tx.accountId] = acc.copyWith(balance: acc.balance + tx.amount);
      }
    } else if (tx.type == TransactionType.transfer && tx.toAccountId != null) {
      final src = _accounts[tx.accountId];
      final dst = _accounts[tx.toAccountId];
      if (src != null) {
        _accounts[tx.accountId] = src.copyWith(balance: src.balance + tx.amount);
      }
      if (dst != null) {
        _accounts[tx.toAccountId!] = dst.copyWith(balance: dst.balance - tx.amount);
      }
    }
  }

  // Categories
  @override
  Future<List<Category>> getCategories() async => _categories.values.toList();

  @override
  Future<Category?> getCategoryById(String id) async => _categories[id];

  @override
  Future<void> saveCategory(Category category) async {
    _categories[category.id] = category;
  }

  @override
  Future<void> deleteCategory(String categoryId) async {
    _categories.remove(categoryId);
  }

  // Budgets
  @override
  Future<List<Budget>> getBudgets() async => _budgets.values.toList();

  @override
  Future<Budget?> getBudgetById(String id) async => _budgets[id];

  @override
  Future<void> saveBudget(Budget budget) async {
    _budgets[budget.id] = budget;
  }

  @override
  Future<void> deleteBudget(String budgetId) async {
    _budgets.remove(budgetId);
  }

  // Goals
  @override
  Future<List<Goal>> getGoals() async => _goals.values.toList();

  @override
  Future<Goal?> getGoalById(String id) async => _goals[id];

  @override
  Future<void> saveGoal(Goal goal) async {
    _goals[goal.id] = goal;
  }

  @override
  Future<void> deleteGoal(String goalId) async {
    _goals.remove(goalId);
  }

  @override
  Future<void> recordGoalContribution({
    required String goalId,
    required String fromAccountId,
    required double amount,
  }) async {
    final acc = _accounts[fromAccountId];
    final goal = _goals[goalId];
    if (acc != null && goal != null) {
      _accounts[fromAccountId] = acc.copyWith(balance: acc.balance - amount);
      _goals[goalId] = goal.copyWith(currentAmount: goal.currentAmount + amount);
    }
  }

  @override
  Future<void> resetToDefaults() async {
    _seed();
  }
}
```

---

## 4. Riverpod State Architecture (`lib/presentation/providers/finance_providers.dart`)

The presentation layer consumes data using standard Riverpod 2.x `AsyncNotifier` patterns:

```
                  ┌───────────────────────────────┐
                  │   financeRepositoryProvider   │
                  └───────────────┬───────────────┘
                                  │ reads repository
          ┌───────────────────────┼───────────────────────┐
          ▼                       ▼                       ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ accountsProvider │    │transactionsProvi…│    │ budgetsProvider  │
└─────────┬────────┘    └─────────┬────────┘    └─────────┬────────┘
          │                       │                       │
          ▼                       ▼                       ▼
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│netWorthSummaryP… │    │cashFlowSummaryP… │    │safeToSpendProvi… │
└──────────────────┘    └──────────────────┘    └──────────────────┘
```

### Complete Code Specification: `lib/presentation/providers/finance_providers.dart`

```dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../data/models/account_model.dart';
import '../../data/models/budget_model.dart';
import '../../data/models/category_model.dart';
import '../../data/models/goal_model.dart';
import '../../data/models/transaction_model.dart';
import '../../data/repositories/finance_repository.dart';
import '../../domain/services/financial_calculator.dart';

// -------------------------------------------------------------
// REPOSITORY DEPENDENCY INJECTION
// -------------------------------------------------------------
final financeRepositoryProvider = Provider<FinanceRepository>((ref) {
  throw UnimplementedError('financeRepositoryProvider must be initialized in main.dart');
});

// -------------------------------------------------------------
// FILTER & SCOPE SELECTION PROVIDERS
// -------------------------------------------------------------
final selectedAccountIdProvider = StateProvider<String?>((ref) => null);
final selectedDateRangeProvider = StateProvider<DateTimeRange?>((ref) => null);
final selectedTransactionTypeProvider = StateProvider<TransactionType?>((ref) => null);

class DateTimeRange {
  final DateTime start;
  final DateTime end;
  const DateTimeRange({required this.start, required this.end});
}

// -------------------------------------------------------------
// ASYNC STATE NOTIFIERS
// -------------------------------------------------------------

/// Accounts Notifier managing account list and CRUD operations.
class AccountsNotifier extends AsyncNotifier<List<Account>> {
  @override
  Future<List<Account>> build() async {
    final repo = ref.watch(financeRepositoryProvider);
    return repo.getAccounts();
  }

  Future<void> addAccount(Account account) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.saveAccount(account);
      return repo.getAccounts();
    });
  }

  Future<void> updateAccount(Account account) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.saveAccount(account);
      return repo.getAccounts();
    });
  }

  Future<void> deleteAccount(String accountId) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.deleteAccount(accountId);
      return repo.getAccounts();
    });
  }

  Future<void> refresh() async {
    ref.invalidateSelf();
    await future;
  }
}

final accountsProvider =
    AsyncNotifierProvider<AccountsNotifier, List<Account>>(AccountsNotifier.new);

/// Transactions Notifier managing ledger transactions and CRUD operations.
class TransactionsNotifier extends AsyncNotifier<List<Transaction>> {
  @override
  Future<List<Transaction>> build() async {
    final repo = ref.watch(financeRepositoryProvider);
    final selectedAccountId = ref.watch(selectedAccountIdProvider);
    final dateRange = ref.watch(selectedDateRangeProvider);
    final type = ref.watch(selectedTransactionTypeProvider);

    final filter = TransactionFilter(
      accountId: selectedAccountId,
      startDate: dateRange?.start,
      endDate: dateRange?.end,
      type: type,
    );

    return repo.getTransactions(filter: filter);
  }

  Future<void> addTransaction(Transaction tx) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.addTransaction(tx);
      // Refresh accounts because transaction altered balances!
      ref.invalidate(accountsProvider);
      return build();
    });
  }

  Future<void> updateTransaction(Transaction tx) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.updateTransaction(tx);
      ref.invalidate(accountsProvider);
      return build();
    });
  }

  Future<void> deleteTransaction(String transactionId) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.deleteTransaction(transactionId);
      ref.invalidate(accountsProvider);
      return build();
    });
  }

  Future<void> refresh() async {
    ref.invalidateSelf();
    await future;
  }
}

final transactionsProvider =
    AsyncNotifierProvider<TransactionsNotifier, List<Transaction>>(TransactionsNotifier.new);

/// Categories Notifier.
class CategoriesNotifier extends AsyncNotifier<List<Category>> {
  @override
  Future<List<Category>> build() async {
    final repo = ref.watch(financeRepositoryProvider);
    return repo.getCategories();
  }

  Future<void> saveCategory(Category cat) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.saveCategory(cat);
      return repo.getCategories();
    });
  }

  Future<void> deleteCategory(String id) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.deleteCategory(id);
      return repo.getCategories();
    });
  }
}

final categoriesProvider =
    AsyncNotifierProvider<CategoriesNotifier, List<Category>>(CategoriesNotifier.new);

/// Budgets Notifier.
class BudgetsNotifier extends AsyncNotifier<List<Budget>> {
  @override
  Future<List<Budget>> build() async {
    final repo = ref.watch(financeRepositoryProvider);
    return repo.getBudgets();
  }

  Future<void> saveBudget(Budget budget) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.saveBudget(budget);
      return repo.getBudgets();
    });
  }

  Future<void> deleteBudget(String id) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.deleteBudget(id);
      return repo.getBudgets();
    });
  }
}

final budgetsProvider =
    AsyncNotifierProvider<BudgetsNotifier, List<Budget>>(BudgetsNotifier.new);

/// Goals Notifier.
class GoalsNotifier extends AsyncNotifier<List<Goal>> {
  @override
  Future<List<Goal>> build() async {
    final repo = ref.watch(financeRepositoryProvider);
    return repo.getGoals();
  }

  Future<void> saveGoal(Goal goal) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.saveGoal(goal);
      return repo.getGoals();
    });
  }

  Future<void> deleteGoal(String id) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.deleteGoal(id);
      return repo.getGoals();
    });
  }

  Future<void> recordContribution({
    required String goalId,
    required String fromAccountId,
    required double amount,
  }) async {
    final repo = ref.read(financeRepositoryProvider);
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await repo.recordGoalContribution(
        goalId: goalId,
        fromAccountId: fromAccountId,
        amount: amount,
      );
      ref.invalidate(accountsProvider);
      return repo.getGoals();
    });
  }
}

final goalsProvider =
    AsyncNotifierProvider<GoalsNotifier, List<Goal>>(GoalsNotifier.new);

// -------------------------------------------------------------
// DERIVED / COMPUTED PROVIDERS (Domain Calculations)
// -------------------------------------------------------------

/// Computes Cash Flow Summary (Cash In, Out, Net, Savings Rate) for current transactions.
final cashFlowSummaryProvider = Provider<CashFlowSummary>((ref) {
  final txsAsync = ref.watch(transactionsProvider);
  return txsAsync.maybeWhen(
    data: (txs) => FinancialCalculator.calculateCashFlow(txs),
    orElse: () => CashFlowSummary.zero,
  );
});

/// Computes Net Worth across all user accounts.
final netWorthSummaryProvider = Provider<NetWorthSummary>((ref) {
  final accountsAsync = ref.watch(accountsProvider);
  return accountsAsync.maybeWhen(
    data: (accounts) => FinancialCalculator.calculateNetWorth(accounts),
    orElse: () => NetWorthSummary.zero,
  );
});

/// Computes Total Balance across all accounts.
final totalBalanceProvider = Provider<double>((ref) {
  final netWorth = ref.watch(netWorthSummaryProvider);
  return netWorth.totalAssets - netWorth.totalDebts;
});

/// Computes Safe-to-Spend pacing metric based on current date and monthly transactions.
final safeToSpendProvider = Provider<SafeToSpend>((ref) {
  final txsAsync = ref.watch(transactionsProvider);
  final budgetsAsync = ref.watch(budgetsProvider);

  return txsAsync.maybeWhen(
    data: (txs) {
      final now = DateTime.now();
      final totalDaysInMonth = DateTime(now.year, now.month + 1, 0).day;
      final daysRemaining = math.max(1, totalDaysInMonth - now.day + 1);

      // Sum all category budget limits as monthly discretionary baseline
      final budgets = budgetsAsync.value ?? [];
      final monthlyBudget = budgets.fold<double>(0.0, (sum, b) => sum + b.monthlyLimit);

      // Calculate spent today vs spent earlier in the cycle
      double spentToday = 0.0;
      double spentToDate = 0.0;

      for (final tx in txs) {
        if (tx.type == TransactionType.expense) {
          final isToday = tx.date.year == now.year &&
              tx.date.month == now.month &&
              tx.date.day == now.day;
          if (isToday) {
            spentToday += tx.amount;
          } else if (tx.date.month == now.month && tx.date.year == now.year) {
            spentToDate += tx.amount;
          }
        }
      }

      return FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: monthlyBudget > 0 ? monthlyBudget : 30000.0, // fallback baseline
        spentToDate: spentToDate,
        spentToday: spentToday,
        daysRemainingInMonth: daysRemaining,
      );
    },
    orElse: () => SafeToSpend.zero,
  );
});

/// Evaluates budget statuses across all active budgets.
final budgetStatusesProvider = Provider<List<BudgetStatus>>((ref) {
  final budgets = ref.watch(budgetsProvider).value ?? [];
  final txs = ref.watch(transactionsProvider).value ?? [];

  final now = DateTime.now();
  final totalDays = DateTime(now.year, now.month + 1, 0).day;
  final daysPassed = now.day;

  return budgets.map((b) {
    // Sum expenses for this budget category in current month
    final spent = txs
        .where((t) =>
            t.type == TransactionType.expense &&
            t.categoryId == b.categoryId &&
            t.date.year == now.year &&
            t.date.month == now.month)
        .fold<double>(0.0, (sum, t) => sum + t.amount);

    return FinancialCalculator.evaluateBudget(
      b,
      spent,
      daysPassedInMonth: daysPassed,
      totalDaysInMonth: totalDays,
    );
  }).toList();
});

/// Returns top 5 most recent transactions for Home screen feed.
final recentTransactionsProvider = Provider<List<Transaction>>((ref) {
  final txs = ref.watch(transactionsProvider).value ?? [];
  return txs.take(5).toList();
});
```

---

## 5. Comprehensive Test Suite Plan

### 5.1 Unit Tests: `test/unit/financial_calculator_test.dart`

The test suite must exhaustively test all mathematical rules, edge cases, and Kenyan-specific invariants:

| # | Group | Test Case | Target Input | Expected Output | Rationale |
|---|---|---|---|---|---|
| 1 | Cash Flow | Empty transaction list | `[]` | `cashIn: 0, cashOut: 0, net: 0, savingsRate: 0.0` | Baseline zero check |
| 2 | Cash Flow | Incomes only | 2 income txs (50,000 + 25,000) | `cashIn: 75,000, cashOut: 0, net: 75,000, savingsRate: 1.0` | 100% savings rate |
| 3 | Cash Flow | Expenses only | 2 expense txs (12,000 + 8,000) | `cashIn: 0, cashOut: 20,000, net: -20,000, savingsRate: 0.0` | No division by zero |
| 4 | Cash Flow | Balanced mixed flows | In: 100,000; Out: 60,000 | `net: 40,000, savingsRate: 0.40` | Exact 40% rate |
| 5 | Cash Flow | **CRITICAL TRANSFER INVARIANT** | In: 50,000; Out: 20,000; Transfer: 100,000 | `cashIn: 50,000, cashOut: 20,000, net: 30,000, savingsRate: 0.60` | Transfer is 100% excluded |
| 6 | Cash Flow | Deficit spending | In: 40,000; Out: 50,000 | `net: -10,000, savingsRate: -0.25` | Negative net flow |
| 7 | Safe to Spend | Normal pacing | Pool: 30,000, SpentToDate: 0, SpentToday: 500, Days: 15 | `dailyAllowance: 2000, remaining: 1500, blocks: 5/20, over: false` | 500/2000 = 25% = 5 blocks |
| 8 | Safe to Spend | Exact daily target reached | Pool: 30,000, SpentToDate: 0, SpentToday: 2000, Days: 15 | `dailyAllowance: 2000, remaining: 0, blocks: 20/20, over: false` | Exactly 20 blocks |
| 9 | Safe to Spend | Overspent today | Pool: 30,000, SpentToDate: 0, SpentToday: 2500, Days: 15 | `dailyAllowance: 2000, remaining: -500, blocks: 20/20, over: true` | Overspent triggers full 20 red blocks |
| 10 | Safe to Spend | Discretionary pool exhausted | Pool: 20,000, SpentToDate: 25,000, SpentToday: 100, Days: 5 | `dailyAllowance: 0, remaining: -100, blocks: 20, over: true` | Deficit pool |
| 11 | Safe to Spend | Last day of month | Days: 1, Pool: 1,500, SpentToday: 0 | `dailyAllowance: 1500, remaining: 1500, blocks: 0, over: false` | 1 day divisor |
| 12 | Safe to Spend | Zero days remaining guard | Days: 0, Pool: 1,000, SpentToday: 0 | `effectiveDays: 1, dailyAllowance: 1000` | Avoid division by zero |
| 13 | Budget Status | Normal spend (<80%) | Limit: 10,000, Spent: 5,000 | `percentage: 0.5, tier: normal, remaining: 5,000` | Under 80% |
| 14 | Budget Status | Warning spend (80% boundary) | Limit: 10,000, Spent: 8,000 | `percentage: 0.8, tier: warning, remaining: 2,000` | Exact 80% boundary |
| 15 | Budget Status | Warning spend (100% boundary) | Limit: 10,000, Spent: 10,000 | `percentage: 1.0, tier: warning, remaining: 0` | Exact 100% boundary |
| 16 | Budget Status | Overspent (>100%) | Limit: 10,000, Spent: 12,500 | `percentage: 1.25, tier: overspent, remaining: 0` | Over limit |
| 17 | Budget Status | Velocity projection | Limit: 30,000, Spent: 10,000, Day 10 of 30 | `projectedSpend: 30,000` | (10,000/10)*30 = 30,000 |
| 18 | Net Worth | Pure positive assets | M-Pesa: 5,000; Bank: 100,000 | `assets: 105,000, debts: 0, netWorth: 105,000` | Positive balances only |
| 19 | Net Worth | Overdraft credit debt | Bank: 50,000; Credit card: -15,000 | `assets: 50,000, debts: 15,000, netWorth: 35,000` | Negative balance treated as debt |
| 20 | Net Worth | Fuliza overdraft debt | M-Pesa: 2,000 (fulizaUsed: 3,500); Bank: 20,000 | `assets: 22,000, debts: 3,500, netWorth: 18,500` | Fuliza added to debt |

---

### 5.2 Unit Tests: `test/unit/finance_repository_test.dart`

Tests verifying `MockFinanceRepository` and `FinanceRepositoryImpl` (via `sqflite_common_ffi`):

| # | Feature | Test Case | Action | Verification |
|---|---|---|---|---|
| 1 | Seeding | Seed Kenyan defaults | Construct repository with `seedDefaults: true` | Contains 4 Kenyan default accounts and 26 Kenyan categories |
| 2 | Accounts | Account CRUD | Save account, query accounts, delete account | List length updates, queried account matches saved fields |
| 3 | Transactions | Add Expense | Add expense transaction of 1,500 on account with 10,000 balance | Account balance automatically becomes 8,500 |
| 4 | Transactions | Add Income | Add income transaction of 45,000 on account with 5,000 balance | Account balance automatically becomes 50,000 |
| 5 | Transactions | Add Transfer | Add transfer of 3,000 from Bank (20,000) to M-Pesa (4,000) | Bank balance becomes 17,000; M-Pesa balance becomes 7,000 |
| 6 | Transactions | Delete Expense Rollback | Delete 1,500 expense transaction created in #3 | Account balance restored back to 10,000 |
| 7 | Transactions | Delete Income Rollback | Delete 45,000 income transaction created in #4 | Account balance restored back to 5,000 |
| 8 | Transactions | Delete Transfer Rollback | Delete 3,000 transfer transaction created in #5 | Bank balance restored to 20,000; M-Pesa restored to 4,000 |
| 9 | Transactions | Update Amount | Change expense amount from 1,000 to 2,500 on account with 10,000 original | Balance correctly reflects net delta: 7,500 |
| 10 | Transactions | Update Type | Change transaction from expense of 1,000 to income of 1,000 | Balance adjusts by +2,000 (+1,000 reversal + 1,000 credit) |
| 11 | Filters | Query by Account | Query transactions with `TransactionFilter(accountId: 'mpesa')` | Returns only transactions where accountId or toAccountId is 'mpesa' |
| 12 | Filters | Query by Date Range | Query transactions within date range | Returns transactions strictly between start and end dates |
| 13 | Budgets | Budget CRUD | Save budget, get budgets, update limit, delete budget | Budgets reflect latest limits |
| 14 | Goals | Goal Contribution | Call `recordGoalContribution` of 5,000 from M-Pesa to Emergency Goal | M-Pesa balance decremented by 5,000; Goal `currentAmount` incremented by 5,000 |
| 15 | Reset | Reset to defaults | Add random data, call `resetToDefaults()` | Custom transactions cleared, default accounts/categories restored |

---

## 6. Synthesis & Dependencies Coordination

### Inter-Explorer Coordination Check:
- **`m2_explorer_1`**: Defines `Account`, `Transaction`, `Category`, `Budget`, `Goal`, `MonetizationState` models and SQLite tables. Our `FinanceRepository` interfaces and `FinancialCalculator` directly reference and utilize these exact model signatures and field names (`id`, `accountId`, `toAccountId`, `type`, `amount`, `categoryId`, `date`, `note`, `fulizaUsed`, etc.).
- **`m2_explorer_2`**: Specifies `CurrencyFormatter` and `KenyanDefaults`. Our `MockFinanceRepository` and `resetToDefaults()` directly import `KenyanDefaults.defaultAccounts` and `KenyanDefaults.allCategories`.
- **`m2_explorer_3` (This Document)**: Delivers the core computational engine (`FinancialCalculator`), storage abstraction (`FinanceRepository`), state management layer (`finance_providers.dart`), and comprehensive unit test verification suites.

The entire technical design is cohesive, type-safe, decoupled, and completely aligned with the Monsey reference architecture and Kenyan localized requirements.
