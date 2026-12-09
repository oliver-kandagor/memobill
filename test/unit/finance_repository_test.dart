import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart' hide Transaction;

import 'package:memobill/data/datasources/database_helper.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/budget_model.dart';
import 'package:memobill/data/models/goal_model.dart';
import 'package:memobill/data/models/transaction_model.dart';
import 'package:memobill/data/repositories/finance_repository.dart';
import 'package:memobill/data/repositories/finance_repository_impl.dart';
import 'package:memobill/data/repositories/mock_finance_repository.dart';

void main() {
  setUpAll(() {
    // Initialize FFI for SQLite on macOS/desktop host testing
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
  });

  group('MockFinanceRepository Tests', () {
    late MockFinanceRepository repo;

    setUp(() {
      repo = MockFinanceRepository(seedDefaults: true);
    });

    test('Seeds 4 default accounts and 26 categories on init', () async {
      final accounts = await repo.getAccounts();
      final categories = await repo.getCategories();
      expect(accounts.length, 4);
      expect(categories.length, 26);
    });

    test('Account CRUD operations', () async {
      final newAcc = Account(
        id: 'acc_custom',
        name: 'NCBA MMF',
        type: AccountType.mmf,
        balance: 50000.0,
      );
      await repo.saveAccount(newAcc);
      var fetched = await repo.getAccountById('acc_custom');
      expect(fetched?.name, 'NCBA MMF');
      expect(fetched?.balance, 50000.0);

      await repo.deleteAccount('acc_custom');
      fetched = await repo.getAccountById('acc_custom');
      expect(fetched, isNull);
    });

    test('Add Expense decreases account balance', () async {
      await repo.updateAccountBalance('account_mpesa_default', 10000.0);
      final tx = Transaction(
        id: 'tx_exp_1',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 1500.0,
        categoryId: 'mama_mboga_groceries',
        date: DateTime.now(),
      );
      await repo.addTransaction(tx);

      final acc = await repo.getAccountById('account_mpesa_default');
      expect(acc?.balance, 8500.0);
    });

    test('Add Income increases account balance', () async {
      await repo.updateAccountBalance('account_bank_default', 5000.0);
      final tx = Transaction(
        id: 'tx_inc_1',
        accountId: 'account_bank_default',
        type: TransactionType.income,
        amount: 45000.0,
        categoryId: 'salary_net_pay',
        date: DateTime.now(),
      );
      await repo.addTransaction(tx);

      final acc = await repo.getAccountById('account_bank_default');
      expect(acc?.balance, 50000.0);
    });

    test('Add Transfer adjusts both source and destination accounts', () async {
      await repo.updateAccountBalance('account_bank_default', 20000.0);
      await repo.updateAccountBalance('account_mpesa_default', 4000.0);

      final tx = Transaction(
        id: 'tx_tr_1',
        accountId: 'account_bank_default',
        toAccountId: 'account_mpesa_default',
        type: TransactionType.transfer,
        amount: 3000.0,
        categoryId: 'miscellaneous',
        date: DateTime.now(),
      );
      await repo.addTransaction(tx);

      final bank = await repo.getAccountById('account_bank_default');
      final mpesa = await repo.getAccountById('account_mpesa_default');

      expect(bank?.balance, 17000.0);
      expect(mpesa?.balance, 7000.0);
    });

    test('Delete Transaction rolls back balance for income, expense and transfer',
        () async {
      // 1. Expense rollback
      await repo.updateAccountBalance('account_mpesa_default', 10000.0);
      final expTx = Transaction(
        id: 'tx_exp_roll',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 2000.0,
        categoryId: 'kplc_tokens',
        date: DateTime.now(),
      );
      await repo.addTransaction(expTx);
      expect((await repo.getAccountById('account_mpesa_default'))?.balance, 8000.0);
      await repo.deleteTransaction('tx_exp_roll');
      expect((await repo.getAccountById('account_mpesa_default'))?.balance, 10000.0);

      // 2. Income rollback
      final incTx = Transaction(
        id: 'tx_inc_roll',
        accountId: 'account_mpesa_default',
        type: TransactionType.income,
        amount: 5000.0,
        categoryId: 'business_hustle',
        date: DateTime.now(),
      );
      await repo.addTransaction(incTx);
      expect((await repo.getAccountById('account_mpesa_default'))?.balance, 15000.0);
      await repo.deleteTransaction('tx_inc_roll');
      expect((await repo.getAccountById('account_mpesa_default'))?.balance, 10000.0);

      // 3. Transfer rollback
      await repo.updateAccountBalance('account_bank_default', 20000.0);
      final trTx = Transaction(
        id: 'tx_tr_roll',
        accountId: 'account_bank_default',
        toAccountId: 'account_mpesa_default',
        type: TransactionType.transfer,
        amount: 4000.0,
        categoryId: 'miscellaneous',
        date: DateTime.now(),
      );
      await repo.addTransaction(trTx);
      expect((await repo.getAccountById('account_bank_default'))?.balance, 16000.0);
      expect((await repo.getAccountById('account_mpesa_default'))?.balance, 14000.0);
      await repo.deleteTransaction('tx_tr_roll');
      expect((await repo.getAccountById('account_bank_default'))?.balance, 20000.0);
      expect((await repo.getAccountById('account_mpesa_default'))?.balance, 10000.0);
    });

    test('Update Transaction correctly applies net balance adjustment', () async {
      await repo.updateAccountBalance('account_mpesa_default', 10000.0);
      final tx = Transaction(
        id: 'tx_up_1',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 1000.0,
        categoryId: 'mama_mboga_groceries',
        date: DateTime.now(),
      );
      await repo.addTransaction(tx);
      expect((await repo.getAccountById('account_mpesa_default'))?.balance, 9000.0);

      // Update to 2500 expense
      final updated = tx.copyWith(amount: 2500.0);
      await repo.updateTransaction(updated);
      expect((await repo.getAccountById('account_mpesa_default'))?.balance, 7500.0);
    });

    test('Transaction queries and filters', () async {
      final now = DateTime.now();
      final tx1 = Transaction(
        id: 'tx_filter_1',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 500.0,
        categoryId: 'mama_mboga_groceries',
        date: now.subtract(const Duration(days: 2)),
        note: 'Naivas greens',
      );
      final tx2 = Transaction(
        id: 'tx_filter_2',
        accountId: 'account_bank_default',
        type: TransactionType.income,
        amount: 10000.0,
        categoryId: 'salary_net_pay',
        date: now,
        note: 'Monthly salary',
      );
      await repo.addTransaction(tx1);
      await repo.addTransaction(tx2);

      final mpesaTxs = await repo.getTransactions(
          filter: const TransactionFilter(accountId: 'account_mpesa_default'));
      expect(mpesaTxs.length, 1);
      expect(mpesaTxs.first.id, 'tx_filter_1');

      final incomeTxs = await repo.getTransactions(
          filter: const TransactionFilter(type: TransactionType.income));
      expect(incomeTxs.length, 1);
      expect(incomeTxs.first.id, 'tx_filter_2');

      final searched = await repo.getTransactions(
          filter: const TransactionFilter(searchQuery: 'naivas'));
      expect(searched.length, 1);
      expect(searched.first.id, 'tx_filter_1');
    });

    test('Budget and Goal operations', () async {
      final budget = Budget(
        id: 'b_1',
        categoryId: 'rent_housing',
        monthlyLimit: 25000.0,
        periodMonthYear: '2026-11',
      );
      await repo.saveBudget(budget);
      var budgets = await repo.getBudgets();
      expect(budgets.length, 1);
      expect(budgets.first.monthlyLimit, 25000.0);

      final goal = Goal(
        id: 'g_1',
        name: 'Land Deposit',
        targetAmount: 500000.0,
        currentAmount: 50000.0,
      );
      await repo.saveGoal(goal);
      var goals = await repo.getGoals();
      expect(goals.length, 1);

      // Record contribution from M-Pesa to Goal
      await repo.updateAccountBalance('account_mpesa_default', 20000.0);
      await repo.recordGoalContribution(
        goalId: 'g_1',
        fromAccountId: 'account_mpesa_default',
        amount: 5000.0,
      );
      final acc = await repo.getAccountById('account_mpesa_default');
      final updatedGoal = await repo.getGoalById('g_1');
      expect(acc?.balance, 15000.0);
      expect(updatedGoal?.currentAmount, 55000.0);
    });

    test('resetToDefaults clears ledger and restores defaults', () async {
      await repo.addTransaction(Transaction(
        id: 'tx_tmp',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 500.0,
        categoryId: 'kplc_tokens',
        date: DateTime.now(),
      ));
      expect((await repo.getTransactions()).length, 1);

      await repo.resetToDefaults();
      expect((await repo.getTransactions()).isEmpty, isTrue);
      expect((await repo.getAccounts()).length, 4);
    });
  });

  group('FinanceRepositoryImpl SQLite Persistent Tests', () {
    late DatabaseHelper dbHelper;
    late FinanceRepositoryImpl repo;

    setUp(() async {
      dbHelper = DatabaseHelper.inMemory(factory: databaseFactoryFfi);
      repo = FinanceRepositoryImpl(dbHelper: dbHelper);
    });

    tearDown(() async {
      await dbHelper.close();
    });

    test('DatabaseHelper seeds default accounts and categories on creation',
        () async {
      final accounts = await repo.getAccounts();
      final categories = await repo.getCategories();
      expect(accounts.length, 4);
      expect(categories.length, 26);
    });

    test('Persistent atomic expense balance deduction and rollback', () async {
      await repo.updateAccountBalance('account_mpesa_default', 15000.0);

      final tx = Transaction(
        id: 'sqlite_tx_1',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 3000.0,
        categoryId: 'mama_mboga_groceries',
        date: DateTime.now(),
        note: 'Supermarket shopping',
      );

      await repo.addTransaction(tx);
      var acc = await repo.getAccountById('account_mpesa_default');
      expect(acc?.balance, 12000.0);

      // Verify transaction persisted
      final storedTx = await repo.getTransactionById('sqlite_tx_1');
      expect(storedTx?.note, 'Supermarket shopping');

      // Delete and verify rollback
      await repo.deleteTransaction('sqlite_tx_1');
      acc = await repo.getAccountById('account_mpesa_default');
      expect(acc?.balance, 15000.0);
    });

    test('Persistent atomic transfer adjusts source and destination', () async {
      await repo.updateAccountBalance('account_bank_default', 50000.0);
      await repo.updateAccountBalance('account_mpesa_default', 5000.0);

      final tx = Transaction(
        id: 'sqlite_tr_1',
        accountId: 'account_bank_default',
        toAccountId: 'account_mpesa_default',
        type: TransactionType.transfer,
        amount: 10000.0,
        categoryId: 'miscellaneous',
        date: DateTime.now(),
      );

      await repo.addTransaction(tx);
      var bank = await repo.getAccountById('account_bank_default');
      var mpesa = await repo.getAccountById('account_mpesa_default');
      expect(bank?.balance, 40000.0);
      expect(mpesa?.balance, 15000.0);

      // Rollback transfer
      await repo.deleteTransaction('sqlite_tr_1');
      bank = await repo.getAccountById('account_bank_default');
      mpesa = await repo.getAccountById('account_mpesa_default');
      expect(bank?.balance, 50000.0);
      expect(mpesa?.balance, 5000.0);
    });

    test('Persistent M-Pesa overdraft triggers fulizaUsed tracking', () async {
      // Start M-Pesa at 1,000 balance with 10,000 limit
      await repo.updateAccountBalance('account_mpesa_default', 1000.0);

      // Spend 3,500 (1,000 cash + 2,500 Fuliza)
      final tx = Transaction(
        id: 'fuliza_tx',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 3500.0,
        categoryId: 'kplc_tokens',
        date: DateTime.now(),
      );
      await repo.addTransaction(tx);

      final mpesa = await repo.getAccountById('account_mpesa_default');
      expect(mpesa?.balance, -2500.0);
      expect(mpesa?.fulizaUsed, 2500.0);
      expect(mpesa?.isOverdrawn, isTrue);
    });

    test('Persistent Budget & Goal operations', () async {
      final budget = Budget(
        id: 'b_sql',
        categoryId: 'school_fees_education',
        monthlyLimit: 30000.0,
        periodMonthYear: '2026-11',
      );
      await repo.saveBudget(budget);
      var budgets = await repo.getBudgets(periodMonthYear: '2026-11');
      expect(budgets.length, 1);
      expect(budgets.first.monthlyLimit, 30000.0);

      final goal = Goal(
        id: 'g_sql',
        name: 'Emergency Fund',
        targetAmount: 100000.0,
        currentAmount: 20000.0,
      );
      await repo.saveGoal(goal);
      expect((await repo.getGoals()).length, 1);

      await repo.updateAccountBalance('account_bank_default', 30000.0);
      await repo.recordGoalContribution(
        goalId: 'g_sql',
        fromAccountId: 'account_bank_default',
        amount: 10000.0,
      );

      final updatedGoal = await repo.getGoalById('g_sql');
      final updatedBank = await repo.getAccountById('account_bank_default');
      expect(updatedGoal?.currentAmount, 30000.0);
      expect(updatedBank?.balance, 20000.0);
    });

    test('Persistent resetToDefaults clears data and re-seeds', () async {
      await repo.addTransaction(Transaction(
        id: 'tx_sql_temp',
        accountId: 'account_mpesa_default',
        type: TransactionType.income,
        amount: 1000.0,
        categoryId: 'other_income',
        date: DateTime.now(),
      ));
      expect((await repo.getTransactions()).length, 1);

      await repo.resetToDefaults();
      expect((await repo.getTransactions()).isEmpty, isTrue);
      expect((await repo.getAccounts()).length, 4);
    });
  });
}
