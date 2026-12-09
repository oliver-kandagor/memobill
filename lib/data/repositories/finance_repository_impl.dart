import 'package:sqflite/sqflite.dart' hide Transaction;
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
    final rows =
        await db.query('accounts', where: 'id = ?', whereArgs: [accountId]);
    if (rows.isEmpty) return;

    final account = Account.fromMap(rows.first);
    double newFulizaUsed = account.fulizaUsed;
    if (account.type == AccountType.mpesa &&
        account.fulizaOverdraftLimit > 0) {
      if (newBalance < 0) {
        newFulizaUsed =
            (-newBalance).clamp(0.0, account.fulizaOverdraftLimit);
      } else {
        newFulizaUsed = 0.0;
      }
    }

    await db.update(
      'accounts',
      {
        'balance': newBalance,
        'fuliza_used': newFulizaUsed,
        'updated_at': DateTime.now().toUtc().toIso8601String(),
      },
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
        whereArgs.add(filter.startDate!.toUtc().toIso8601String());
      }
      if (filter.endDate != null) {
        conditions.add('date <= ?');
        whereArgs.add(filter.endDate!.toUtc().toIso8601String());
      }
      if (filter.searchQuery != null && filter.searchQuery!.isNotEmpty) {
        conditions.add('(note LIKE ? OR id LIKE ?)');
        whereArgs
            .addAll(['%${filter.searchQuery}%', '%${filter.searchQuery}%']);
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
    final maps =
        await db.query('transactions', where: 'id = ?', whereArgs: [id]);
    if (maps.isEmpty) return null;
    return Transaction.fromMap(maps.first);
  }

  @override
  Future<void> addTransaction(Transaction transaction) async {
    final db = await _db;
    await db.transaction((txn) async {
      await txn.insert(
        'transactions',
        transaction.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace,
      );
      await _applyTxnBalanceAdjustment(txn, transaction, isReversal: false);
    });
  }

  @override
  Future<void> updateTransaction(Transaction transaction) async {
    final db = await _db;
    await db.transaction((txn) async {
      final oldMaps = await txn
          .query('transactions', where: 'id = ?', whereArgs: [transaction.id]);
      if (oldMaps.isNotEmpty) {
        final oldTx = Transaction.fromMap(oldMaps.first);
        await _applyTxnBalanceAdjustment(txn, oldTx, isReversal: true);
      }

      await txn.update(
        'transactions',
        transaction.toMap(),
        where: 'id = ?',
        whereArgs: [transaction.id],
      );

      await _applyTxnBalanceAdjustment(txn, transaction, isReversal: false);
    });
  }

  @override
  Future<void> deleteTransaction(String transactionId) async {
    final db = await _db;
    await db.transaction((txn) async {
      final oldMaps = await txn
          .query('transactions', where: 'id = ?', whereArgs: [transactionId]);
      if (oldMaps.isNotEmpty) {
        final oldTx = Transaction.fromMap(oldMaps.first);
        await _applyTxnBalanceAdjustment(txn, oldTx, isReversal: true);
      }
      await txn
          .delete('transactions', where: 'id = ?', whereArgs: [transactionId]);
    });
  }

  Future<void> _applyTxnBalanceAdjustment(
    DatabaseExecutor txn,
    Transaction tx, {
    required bool isReversal,
  }) async {
    final factor = isReversal ? -1.0 : 1.0;

    switch (tx.type) {
      case TransactionType.income:
        await _adjustAccountBalanceInTxn(txn, tx.accountId, tx.amount * factor);
        break;

      case TransactionType.expense:
        await _adjustAccountBalanceInTxn(
            txn, tx.accountId, -tx.amount * factor);
        break;

      case TransactionType.transfer:
        await _adjustAccountBalanceInTxn(
            txn, tx.accountId, -tx.amount * factor);
        if (tx.toAccountId != null) {
          await _adjustAccountBalanceInTxn(
              txn, tx.toAccountId!, tx.amount * factor);
        }
        break;
    }
  }

  Future<void> _adjustAccountBalanceInTxn(
      DatabaseExecutor txn, String accountId, double delta) async {
    final rows =
        await txn.query('accounts', where: 'id = ?', whereArgs: [accountId]);
    if (rows.isEmpty) return;

    final account = Account.fromMap(rows.first);
    final newBalance = account.balance + delta;

    double newFulizaUsed = account.fulizaUsed;
    if (account.type == AccountType.mpesa &&
        account.fulizaOverdraftLimit > 0) {
      if (newBalance < 0) {
        newFulizaUsed =
            (-newBalance).clamp(0.0, account.fulizaOverdraftLimit);
      } else {
        newFulizaUsed = 0.0;
      }
    }

    await txn.update(
      'accounts',
      {
        'balance': newBalance,
        'fuliza_used': newFulizaUsed,
        'updated_at': DateTime.now().toUtc().toIso8601String(),
      },
      where: 'id = ?',
      whereArgs: [accountId],
    );
  }

  // -------------------------------------------------------------
  // CATEGORIES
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
    final maps =
        await db.query('categories', where: 'id = ?', whereArgs: [id]);
    if (maps.isEmpty) return null;
    return Category.fromMap(maps.first);
  }

  @override
  Future<void> saveCategory(Category category) async {
    final db = await _db;
    await db.insert('categories', category.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace);
  }

  @override
  Future<void> deleteCategory(String categoryId) async {
    final db = await _db;
    await db.delete('categories', where: 'id = ?', whereArgs: [categoryId]);
  }

  // -------------------------------------------------------------
  // BUDGETS
  // -------------------------------------------------------------
  @override
  Future<List<Budget>> getBudgets({String? periodMonthYear}) async {
    final db = await _db;
    final maps = periodMonthYear != null
        ? await db.query('budgets',
            where: 'period_month_year = ?', whereArgs: [periodMonthYear])
        : await db.query('budgets');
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
    await db.insert('budgets', budget.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace);
  }

  @override
  Future<void> deleteBudget(String budgetId) async {
    final db = await _db;
    await db.delete('budgets', where: 'id = ?', whereArgs: [budgetId]);
  }

  // -------------------------------------------------------------
  // GOALS
  // -------------------------------------------------------------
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
    await db.insert('goals', goal.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace);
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
      await _adjustAccountBalanceInTxn(txn, fromAccountId, -amount);
      await txn.rawUpdate(
        'UPDATE goals SET current_amount = current_amount + ? WHERE id = ?',
        [amount, goalId],
      );
    });
  }

  // -------------------------------------------------------------
  // RESET
  // -------------------------------------------------------------
  @override
  Future<void> resetToDefaults() async {
    final db = await _db;
    await db.transaction((txn) async {
      await txn.delete('transactions');
      await txn.delete('budgets');
      await txn.delete('goals');
      await txn.delete('accounts');
      await txn.delete('categories');

      for (final account in KenyanDefaults.defaultAccounts) {
        await txn.insert('accounts', account.toMap());
      }
      for (final category in KenyanDefaults.allCategories) {
        await txn.insert('categories', category.toMap());
      }
    });
  }
}
