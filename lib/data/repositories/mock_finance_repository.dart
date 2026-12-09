import '../datasources/kenyan_defaults.dart';
import '../models/account_model.dart';
import '../models/transaction_model.dart';
import '../models/budget_model.dart';
import '../models/category_model.dart';
import '../models/goal_model.dart';
import 'finance_repository.dart';

/// In-memory implementation of [FinanceRepository] for deterministic unit/widget tests.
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

  // -------------------------------------------------------------
  // ACCOUNTS
  // -------------------------------------------------------------
  @override
  Future<List<Account>> getAccounts() async =>
      _accounts.values.toList()..sort((a, b) => a.name.compareTo(b.name));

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
      double newFulizaUsed = acc.fulizaUsed;
      if (acc.type == AccountType.mpesa && acc.fulizaOverdraftLimit > 0) {
        if (newBalance < 0) {
          newFulizaUsed =
              (-newBalance).clamp(0.0, acc.fulizaOverdraftLimit);
        } else {
          newFulizaUsed = 0.0;
        }
      }
      _accounts[accountId] = acc.copyWith(
        balance: newBalance,
        fulizaUsed: newFulizaUsed,
        updatedAt: DateTime.now(),
      );
    }
  }

  // -------------------------------------------------------------
  // TRANSACTIONS
  // -------------------------------------------------------------
  @override
  Future<List<Transaction>> getTransactions({TransactionFilter? filter}) async {
    var list = _transactions.values.toList();
    if (filter != null) {
      if (filter.accountId != null) {
        list = list
            .where((t) =>
                t.accountId == filter.accountId ||
                t.toAccountId == filter.accountId)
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
        list = list
            .where((t) =>
                (t.note?.toLowerCase().contains(q) ?? false) ||
                t.id.toLowerCase().contains(q))
            .toList();
      }
    }
    list.sort((a, b) {
      final dateComp = b.date.compareTo(a.date);
      if (dateComp != 0) return dateComp;
      return b.id.compareTo(a.id);
    });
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
      _adjustAccount(tx.accountId, tx.amount);
    } else if (tx.type == TransactionType.expense) {
      _adjustAccount(tx.accountId, -tx.amount);
    } else if (tx.type == TransactionType.transfer && tx.toAccountId != null) {
      _adjustAccount(tx.accountId, -tx.amount);
      _adjustAccount(tx.toAccountId!, tx.amount);
    }
  }

  void _revertBalance(Transaction tx) {
    if (tx.type == TransactionType.income) {
      _adjustAccount(tx.accountId, -tx.amount);
    } else if (tx.type == TransactionType.expense) {
      _adjustAccount(tx.accountId, tx.amount);
    } else if (tx.type == TransactionType.transfer && tx.toAccountId != null) {
      _adjustAccount(tx.accountId, tx.amount);
      _adjustAccount(tx.toAccountId!, -tx.amount);
    }
  }

  void _adjustAccount(String accountId, double delta) {
    final acc = _accounts[accountId];
    if (acc != null) {
      final newBalance = acc.balance + delta;
      double newFulizaUsed = acc.fulizaUsed;
      if (acc.type == AccountType.mpesa && acc.fulizaOverdraftLimit > 0) {
        if (newBalance < 0) {
          newFulizaUsed =
              (-newBalance).clamp(0.0, acc.fulizaOverdraftLimit);
        } else {
          newFulizaUsed = 0.0;
        }
      }
      _accounts[accountId] = acc.copyWith(
        balance: newBalance,
        fulizaUsed: newFulizaUsed,
        updatedAt: DateTime.now(),
      );
    }
  }

  // -------------------------------------------------------------
  // CATEGORIES
  // -------------------------------------------------------------
  @override
  Future<List<Category>> getCategories() async =>
      _categories.values.toList()..sort((a, b) => a.name.compareTo(b.name));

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

  // -------------------------------------------------------------
  // BUDGETS
  // -------------------------------------------------------------
  @override
  Future<List<Budget>> getBudgets({String? periodMonthYear}) async {
    var list = _budgets.values.toList();
    if (periodMonthYear != null) {
      list = list.where((b) => b.periodMonthYear == periodMonthYear).toList();
    }
    return list;
  }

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

  // -------------------------------------------------------------
  // GOALS
  // -------------------------------------------------------------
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
      _adjustAccount(fromAccountId, -amount);
      _goals[goalId] = goal.copyWith(
        currentAmount: goal.currentAmount + amount,
        updatedAt: DateTime.now(),
      );
    }
  }

  // -------------------------------------------------------------
  // RESET
  // -------------------------------------------------------------
  @override
  Future<void> resetToDefaults() async {
    _seed();
  }
}
