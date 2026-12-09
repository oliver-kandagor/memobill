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
  Future<List<Budget>> getBudgets({String? periodMonthYear});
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
