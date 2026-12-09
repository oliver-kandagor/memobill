import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../data/datasources/database_helper.dart';
import '../../data/models/account_model.dart';
import '../../data/models/budget_model.dart';
import '../../data/models/category_model.dart';
import '../../data/models/goal_model.dart';
import '../../data/models/transaction_model.dart';
import '../../data/repositories/finance_repository.dart';
import '../../data/repositories/finance_repository_impl.dart';
import '../../domain/services/financial_calculator.dart';

// -------------------------------------------------------------
// REPOSITORY PROVIDER
// -------------------------------------------------------------
final financeRepositoryProvider = Provider<FinanceRepository>((ref) {
  // Default to FinanceRepositoryImpl with DatabaseHelper
  return FinanceRepositoryImpl(dbHelper: DatabaseHelper.instance);
});

// -------------------------------------------------------------
// FILTER & SCOPE SELECTION PROVIDERS
// -------------------------------------------------------------
final selectedAccountIdProvider = StateProvider<String?>((ref) => null);
final selectedDateRangeProvider = StateProvider<DateTimeRange?>((ref) => null);
final selectedTransactionTypeProvider =
    StateProvider<TransactionType?>((ref) => null);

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
      // Invalidate accounts provider so balance adjustments propagate immediately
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
    AsyncNotifierProvider<TransactionsNotifier, List<Transaction>>(
        TransactionsNotifier.new);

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
    AsyncNotifierProvider<CategoriesNotifier, List<Category>>(
        CategoriesNotifier.new);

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
      final monthlyBudget =
          budgets.fold<double>(0.0, (sum, b) => sum + b.monthlyLimit);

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
        monthlyDiscretionaryBudget:
            monthlyBudget > 0 ? monthlyBudget : 30000.0, // fallback baseline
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
