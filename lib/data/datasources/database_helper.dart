import 'dart:async';
import 'package:flutter/foundation.dart' hide Category;
import 'package:path/path.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart' hide Transaction;

import '../models/account_model.dart';
import '../models/transaction_model.dart';
import '../models/category_model.dart';
import '../models/budget_model.dart';
import '../models/goal_model.dart';
import '../models/monetization_state.dart';
import 'kenyan_defaults.dart';

class DatabaseHelper {
  static const String dbName = 'memobill.db';
  static const int dbVersion = 1;

  static DatabaseHelper? _instance;
  Database? _database;

  final DatabaseFactory? _customFactory;
  final String? _customPath;

  DatabaseHelper._internal({
    DatabaseFactory? customFactory,
    String? customPath,
  })  : _customFactory = customFactory,
        _customPath = customPath;

  static DatabaseHelper get instance =>
      _instance ??= DatabaseHelper._internal();

  factory DatabaseHelper({
    DatabaseFactory? customFactory,
    String? customPath,
  }) {
    if (customFactory != null || customPath != null) {
      return DatabaseHelper._internal(
        customFactory: customFactory,
        customPath: customPath,
      );
    }
    return instance;
  }

  /// Factory for in-memory unit tests using sqflite_common_ffi
  factory DatabaseHelper.inMemory({DatabaseFactory? factory}) {
    return DatabaseHelper._internal(
      customFactory: factory ?? databaseFactoryFfi,
      customPath: inMemoryDatabasePath,
    );
  }

  @visibleForTesting
  static void resetInstanceForTesting() {
    _instance = null;
  }

  Future<Database> get database async {
    if (_database != null && _database!.isOpen) {
      return _database!;
    }
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    final factory = _customFactory ?? databaseFactory;
    final String path =
        _customPath ?? join(await factory.getDatabasesPath(), dbName);

    return await factory.openDatabase(
      path,
      options: OpenDatabaseOptions(
        version: dbVersion,
        onConfigure: (db) async {
          await db.execute('PRAGMA foreign_keys = ON;');
        },
        onCreate: (db, version) async {
          await _createTables(db);
          await _seedDefaults(db);
        },
      ),
    );
  }

  Future<void> _createTables(DatabaseExecutor db) async {
    await db.execute('''
      CREATE TABLE accounts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        balance REAL NOT NULL DEFAULT 0.0,
        currency TEXT NOT NULL DEFAULT 'KES',
        institution TEXT,
        account_number_mask TEXT,
        fuliza_overdraft_limit REAL NOT NULL DEFAULT 0.0,
        fuliza_used REAL NOT NULL DEFAULT 0.0,
        color_hex TEXT,
        icon_name TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('''
      CREATE TABLE categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        icon_name TEXT NOT NULL,
        color_hex TEXT NOT NULL,
        is_kenyan_default INTEGER NOT NULL DEFAULT 1,
        subcategories TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('''
      CREATE TABLE transactions (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        to_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
        type TEXT NOT NULL,
        amount REAL NOT NULL,
        category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
        date TEXT NOT NULL,
        note TEXT,
        receipt_path TEXT,
        tags TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('''
      CREATE TABLE budgets (
        id TEXT PRIMARY KEY,
        category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        monthly_limit REAL NOT NULL,
        period_month_year TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(category_id, period_month_year)
      );
    ''');

    await db.execute('''
      CREATE TABLE goals (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        target_amount REAL NOT NULL,
        current_amount REAL NOT NULL DEFAULT 0.0,
        deadline TEXT,
        account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('''
      CREATE TABLE settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute(
        'CREATE INDEX idx_transactions_date ON transactions(date DESC);');
    await db.execute(
        'CREATE INDEX idx_transactions_account ON transactions(account_id);');
    await db.execute(
        'CREATE INDEX idx_transactions_category ON transactions(category_id);');
    await db.execute(
        'CREATE INDEX idx_budgets_period ON budgets(period_month_year);');
    await db.execute('CREATE INDEX idx_goals_account ON goals(account_id);');
  }

  Future<void> _seedDefaults(DatabaseExecutor db) async {
    for (final account in KenyanDefaults.defaultAccounts) {
      await db.insert('accounts', account.toMap(),
          conflictAlgorithm: ConflictAlgorithm.replace);
    }
    for (final category in KenyanDefaults.allCategories) {
      await db.insert('categories', category.toMap(),
          conflictAlgorithm: ConflictAlgorithm.replace);
    }
  }

  // --- Account CRUD ---
  Future<List<Account>> getAccounts() async {
    final db = await database;
    final List<Map<String, dynamic>> maps =
        await db.query('accounts', orderBy: 'name ASC');
    return maps.map((m) => Account.fromMap(m)).toList();
  }

  Future<Account?> getAccount(String id) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'accounts',
      where: 'id = ?',
      whereArgs: [id],
      limit: 1,
    );
    if (maps.isEmpty) return null;
    return Account.fromMap(maps.first);
  }

  Future<void> insertAccount(Account account) async {
    final db = await database;
    await db.insert('accounts', account.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> updateAccount(Account account) async {
    final db = await database;
    await db.update(
      'accounts',
      account.toMap(),
      where: 'id = ?',
      whereArgs: [account.id],
    );
  }

  Future<void> deleteAccount(String id) async {
    final db = await database;
    await db.delete('accounts', where: 'id = ?', whereArgs: [id]);
  }

  // --- Category CRUD ---
  Future<List<Category>> getCategories() async {
    final db = await database;
    final List<Map<String, dynamic>> maps =
        await db.query('categories', orderBy: 'name ASC');
    return maps.map((m) => Category.fromMap(m)).toList();
  }

  Future<Category?> getCategory(String id) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'categories',
      where: 'id = ?',
      whereArgs: [id],
      limit: 1,
    );
    if (maps.isEmpty) return null;
    return Category.fromMap(maps.first);
  }

  Future<void> insertCategory(Category category) async {
    final db = await database;
    await db.insert('categories', category.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> deleteCategory(String id) async {
    final db = await database;
    await db.delete('categories', where: 'id = ?', whereArgs: [id]);
  }

  // --- Transaction CRUD with Atomic Balance Updates & Rollback ---
  Future<List<Transaction>> getTransactions() async {
    final db = await database;
    final List<Map<String, dynamic>> maps =
        await db.query('transactions', orderBy: 'date DESC');
    return maps.map((m) => Transaction.fromMap(m)).toList();
  }

  Future<void> addTransaction(Transaction transaction) async {
    final db = await database;
    await db.transaction((txn) async {
      await txn.insert('transactions', transaction.toMap());
      await _applyBalanceAdjustment(txn, transaction, isReversal: false);
    });
  }

  Future<void> updateTransaction(Transaction newTxn) async {
    final db = await database;
    await db.transaction((txn) async {
      final oldRows = await txn
          .query('transactions', where: 'id = ?', whereArgs: [newTxn.id]);
      if (oldRows.isNotEmpty) {
        final oldTxn = Transaction.fromMap(oldRows.first);
        await _applyBalanceAdjustment(txn, oldTxn, isReversal: true);
      }
      await txn.update('transactions', newTxn.toMap(),
          where: 'id = ?', whereArgs: [newTxn.id]);
      await _applyBalanceAdjustment(txn, newTxn, isReversal: false);
    });
  }

  Future<void> deleteTransaction(String id) async {
    final db = await database;
    await db.transaction((txn) async {
      final rows =
          await txn.query('transactions', where: 'id = ?', whereArgs: [id]);
      if (rows.isNotEmpty) {
        final oldTxn = Transaction.fromMap(rows.first);
        await _applyBalanceAdjustment(txn, oldTxn, isReversal: true);
      }
      await txn.delete('transactions', where: 'id = ?', whereArgs: [id]);
    });
  }

  Future<void> _applyBalanceAdjustment(
    DatabaseExecutor txn,
    Transaction txnItem, {
    required bool isReversal,
  }) async {
    final factor = isReversal ? -1.0 : 1.0;

    switch (txnItem.type) {
      case TransactionType.income:
        await _adjustAccountBalance(
            txn, txnItem.accountId, txnItem.amount * factor);
        break;

      case TransactionType.expense:
        await _adjustAccountBalance(
            txn, txnItem.accountId, -txnItem.amount * factor);
        break;

      case TransactionType.transfer:
        await _adjustAccountBalance(
            txn, txnItem.accountId, -txnItem.amount * factor);
        if (txnItem.toAccountId != null) {
          await _adjustAccountBalance(
              txn, txnItem.toAccountId!, txnItem.amount * factor);
        }
        break;
    }
  }

  Future<void> _adjustAccountBalance(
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

  // --- Budgets CRUD ---
  Future<List<Budget>> getBudgets({String? periodMonthYear}) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = periodMonthYear != null
        ? await db.query('budgets',
            where: 'period_month_year = ?', whereArgs: [periodMonthYear])
        : await db.query('budgets');
    return maps.map((m) => Budget.fromMap(m)).toList();
  }

  Future<Budget?> getBudget(String id) async {
    final db = await database;
    final List<Map<String, dynamic>> maps =
        await db.query('budgets', where: 'id = ?', whereArgs: [id], limit: 1);
    if (maps.isEmpty) return null;
    return Budget.fromMap(maps.first);
  }

  Future<void> insertBudget(Budget budget) async {
    final db = await database;
    await db.insert('budgets', budget.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> deleteBudget(String id) async {
    final db = await database;
    await db.delete('budgets', where: 'id = ?', whereArgs: [id]);
  }

  // --- Goals CRUD ---
  Future<List<Goal>> getGoals() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('goals');
    return maps.map((m) => Goal.fromMap(m)).toList();
  }

  Future<Goal?> getGoal(String id) async {
    final db = await database;
    final List<Map<String, dynamic>> maps =
        await db.query('goals', where: 'id = ?', whereArgs: [id], limit: 1);
    if (maps.isEmpty) return null;
    return Goal.fromMap(maps.first);
  }

  Future<void> insertGoal(Goal goal) async {
    final db = await database;
    await db.insert('goals', goal.toMap(),
        conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> deleteGoal(String id) async {
    final db = await database;
    await db.delete('goals', where: 'id = ?', whereArgs: [id]);
  }

  Future<void> recordGoalContribution({
    required String goalId,
    required String fromAccountId,
    required double amount,
  }) async {
    final db = await database;
    await db.transaction((txn) async {
      await _adjustAccountBalance(txn, fromAccountId, -amount);
      await txn.rawUpdate(
        'UPDATE goals SET current_amount = current_amount + ? WHERE id = ?',
        [amount, goalId],
      );
    });
  }

  // --- Settings & Monetization State ---
  Future<MonetizationState> getMonetizationState() async {
    final db = await database;
    final rows = await db
        .query('settings', where: 'key = ?', whereArgs: ['monetization_state']);
    if (rows.isEmpty) return const MonetizationState();
    return MonetizationState.fromMap(
        {'is_pro': int.tryParse(rows.first['value'] as String) ?? 0});
  }

  Future<void> saveMonetizationState(MonetizationState state) async {
    final db = await database;
    await db.insert(
      'settings',
      {
        'key': 'monetization_state',
        'value': state.isPro ? '1' : '0',
        'updated_at': DateTime.now().toUtc().toIso8601String(),
      },
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  // Close & Clean
  Future<void> close() async {
    if (_database != null && _database!.isOpen) {
      await _database!.close();
      _database = null;
    }
  }
}
