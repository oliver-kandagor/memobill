import 'dart:math';
import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart' hide Transaction;

import 'package:memobill/data/datasources/database_helper.dart';
import 'package:memobill/data/datasources/kenyan_defaults.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/category_model.dart';
import 'package:memobill/data/models/goal_model.dart';
import 'package:memobill/data/models/transaction_model.dart';
import 'package:memobill/data/repositories/finance_repository.dart';
import 'package:memobill/data/repositories/finance_repository_impl.dart';
import 'package:memobill/data/repositories/mock_finance_repository.dart';

void main() {
  setUpAll(() {
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
  });

  group('M2 DB Challenger: Kenyan Taxonomy & Default Seed Invariants', () {
    test('KenyanDefaults taxonomy contains exactly 17 expenses and 9 incomes', () {
      expect(KenyanDefaults.expenseCategories.length, 17);
      expect(KenyanDefaults.incomeCategories.length, 9);
      expect(KenyanDefaults.allCategories.length, 26);

      for (final cat in KenyanDefaults.expenseCategories) {
        expect(cat.type, CategoryType.expense);
        expect(cat.isKenyanDefault, isTrue);
        expect(cat.id.isNotEmpty, isTrue);
        expect(cat.name.isNotEmpty, isTrue);
        expect(cat.subcategories.isNotEmpty, isTrue);
        expect(cat.colorHex.startsWith('#'), isTrue);
        expect(cat.iconName.isNotEmpty, isTrue);
      }

      for (final cat in KenyanDefaults.incomeCategories) {
        expect(cat.type, CategoryType.income);
        expect(cat.isKenyanDefault, isTrue);
        expect(cat.id.isNotEmpty, isTrue);
        expect(cat.name.isNotEmpty, isTrue);
        expect(cat.subcategories.isNotEmpty, isTrue);
        expect(cat.colorHex.startsWith('#'), isTrue);
        expect(cat.iconName.isNotEmpty, isTrue);
      }
    });

    test('All 26 category IDs are strictly unique and lowercase snake_case', () {
      final ids = <String>{};
      final snakeCasePattern = RegExp(r'^[a-z]+(_[a-z0-9]+)*$');

      for (final cat in KenyanDefaults.allCategories) {
        expect(ids.contains(cat.id), isFalse,
            reason: 'Duplicate category ID found: ${cat.id}');
        expect(snakeCasePattern.hasMatch(cat.id), isTrue,
            reason: 'Category ID is not snake_case: ${cat.id}');
        ids.add(cat.id);
      }
      expect(ids.length, 26);
    });

    test('Key Kenyan economic entities exist in the category catalog', () {
      final ids = KenyanDefaults.allCategories.map((c) => c.id).toSet();
      final essentialKenyanExpenseIds = [
        'rent_housing',
        'kplc_tokens',
        'water_sewerage',
        'mama_mboga_groceries',
        'nyama_choma_dining',
        'matatu_transport_fuel',
        'school_fees_education',
        'chama_table_banking',
        'airtime_internet',
        'health_sha_medical',
        'family_remittances',
        'tithe_harambee_sadaka',
        'loan_fuliza_repayment',
      ];
      for (final id in essentialKenyanExpenseIds) {
        expect(ids.contains(id), isTrue,
            reason: 'Missing essential Kenyan category: $id');
      }

      final essentialKenyanIncomeIds = [
        'salary_net_pay',
        'business_hustle',
        'sacco_dividends',
        'chama_payout',
        'remittances_family_gift',
        'mmf_investment_yield',
      ];
      for (final id in essentialKenyanIncomeIds) {
        expect(ids.contains(id), isTrue,
            reason: 'Missing essential Kenyan income category: $id');
      }
    });

    test('KenyanDefaults default accounts have 4 pillars and Free tier uses 3', () {
      final defaults = KenyanDefaults.defaultAccounts;
      expect(defaults.length, 4);

      final freeAccounts = KenyanDefaults.initialFreeAccounts;
      expect(freeAccounts.length, 3);

      final mpesa = defaults.firstWhere((a) => a.id == 'account_mpesa_default');
      expect(mpesa.type, AccountType.mpesa);
      expect(mpesa.fulizaOverdraftLimit, 10000.0);
      expect(mpesa.currency, 'KES');

      final bank = defaults.firstWhere((a) => a.id == 'account_bank_default');
      expect(bank.type, AccountType.bank);
      expect(bank.currency, 'KES');

      final cash = defaults.firstWhere((a) => a.id == 'account_cash_default');
      expect(cash.type, AccountType.cash);
      expect(cash.currency, 'KES');

      final sacco = defaults.firstWhere((a) => a.id == 'account_sacco_default');
      expect(sacco.type, AccountType.sacco);
      expect(sacco.currency, 'KES');
    });

    test('Kenyan keyword resolver matches varied text accurately and handles fallback', () {
      expect(KenyanDefaults.findCategoryByKeyword('KPLC tokens paid')?.id,
          'kplc_tokens');
      expect(KenyanDefaults.findCategoryByKeyword('Token 888880 2000')?.id,
          'kplc_tokens');
      expect(KenyanDefaults.findCategoryByKeyword('Naivas Supermarket')?.id,
          'mama_mboga_groceries');
      expect(KenyanDefaults.findCategoryByKeyword('Sukuma wiki at market')?.id,
          'mama_mboga_groceries');
      expect(KenyanDefaults.findCategoryByKeyword('Uber trip to Westlands')?.id,
          'matatu_transport_fuel');
      expect(KenyanDefaults.findCategoryByKeyword('Matatu fare to Rongai')?.id,
          'matatu_transport_fuel');
      expect(KenyanDefaults.findCategoryByKeyword('Fuliza loan repayment')?.id,
          'loan_fuliza_repayment');
      expect(KenyanDefaults.findCategoryByKeyword('Hustler fund loan pay')?.id,
          'loan_fuliza_repayment');
      expect(KenyanDefaults.findCategoryByKeyword('Salary net pay')?.id,
          'salary_net_pay');
      expect(KenyanDefaults.findCategoryByKeyword('Stima sacco dividend')?.id,
          'sacco_dividends');
      expect(KenyanDefaults.findCategoryByKeyword('Sanlam MMF yield')?.id,
          'mmf_investment_yield');
      expect(KenyanDefaults.findCategoryByKeyword('Nonexistent gibberish xyz123'),
          isNull);

      // Fallback getter
      expect(KenyanDefaults.getCategoryById('non_existent_xyz').id,
          'miscellaneous');
    });
  });

  for (final repoType in ['MockFinanceRepository', 'FinanceRepositoryImpl (SQLite)']) {
    group('M2 DB Challenger: Invariant Stress on $repoType', () {
      late FinanceRepository repo;
      DatabaseHelper? dbHelper;

      setUp(() async {
        if (repoType.contains('Mock')) {
          repo = MockFinanceRepository(seedDefaults: true);
        } else {
          dbHelper = DatabaseHelper.inMemory(factory: databaseFactoryFfi);
          repo = FinanceRepositoryImpl(dbHelper: dbHelper);
        }
      });

      tearDown(() async {
        if (dbHelper != null) {
          await dbHelper!.close();
        }
      });

      test('Default seed invariant: exactly 4 accounts and 26 categories on startup',
          () async {
        final accounts = await repo.getAccounts();
        final categories = await repo.getCategories();
        expect(accounts.length, 4);
        expect(categories.length, 26);

        // Account balances all zero initially
        for (final acc in accounts) {
          expect(acc.balance, 0.0);
          expect(acc.fulizaUsed, 0.0);
        }
      });

      test('Dual-Account Conservation Invariant in Transfer transactions', () async {
        await repo.updateAccountBalance('account_bank_default', 25000.0);
        await repo.updateAccountBalance('account_mpesa_default', 5000.0);

        final initialSum = (await repo.getAccountById('account_bank_default'))!.balance +
            (await repo.getAccountById('account_mpesa_default'))!.balance;
        expect(initialSum, 30000.0);

        final tr = Transaction(
          id: 'stress_tr_1',
          accountId: 'account_bank_default',
          toAccountId: 'account_mpesa_default',
          type: TransactionType.transfer,
          amount: 8500.0,
          categoryId: 'miscellaneous',
          date: DateTime.now(),
        );

        await repo.addTransaction(tr);

        var bank = await repo.getAccountById('account_bank_default');
        var mpesa = await repo.getAccountById('account_mpesa_default');
        expect(bank?.balance, 16500.0);
        expect(mpesa?.balance, 13500.0);

        // Total sum conserved
        expect(bank!.balance + mpesa!.balance, initialSum);

        // Update transfer: change amount from 8,500 to 12,000
        final updatedTr = tr.copyWith(amount: 12000.0);
        await repo.updateTransaction(updatedTr);

        bank = await repo.getAccountById('account_bank_default');
        mpesa = await repo.getAccountById('account_mpesa_default');
        expect(bank?.balance, 13000.0);
        expect(mpesa?.balance, 17000.0);
        expect(bank!.balance + mpesa!.balance, initialSum);

        // Delete transfer: verify complete rollback to initial balances
        await repo.deleteTransaction('stress_tr_1');
        bank = await repo.getAccountById('account_bank_default');
        mpesa = await repo.getAccountById('account_mpesa_default');
        expect(bank?.balance, 25000.0);
        expect(mpesa?.balance, 5000.0);
        expect(bank!.balance + mpesa!.balance, initialSum);
      });

      test('Complex Transfer Account Mutation: changing source and destination accounts',
          () async {
        await repo.updateAccountBalance('account_bank_default', 50000.0);
        await repo.updateAccountBalance('account_mpesa_default', 10000.0);
        await repo.updateAccountBalance('account_cash_default', 5000.0);
        await repo.updateAccountBalance('account_sacco_default', 20000.0);

        // Transfer 4,000 from Bank to M-Pesa
        final tr = Transaction(
          id: 'tr_mutate',
          accountId: 'account_bank_default',
          toAccountId: 'account_mpesa_default',
          type: TransactionType.transfer,
          amount: 4000.0,
          categoryId: 'miscellaneous',
          date: DateTime.now(),
        );
        await repo.addTransaction(tr);

        expect((await repo.getAccountById('account_bank_default'))?.balance, 46000.0);
        expect((await repo.getAccountById('account_mpesa_default'))?.balance, 14000.0);

        // Mutate transfer: change source to Cash and destination to Sacco, amount to 3,000
        final mutatedTr = tr.copyWith(
          accountId: 'account_cash_default',
          toAccountId: 'account_sacco_default',
          amount: 3000.0,
        );
        await repo.updateTransaction(mutatedTr);

        // Old source (Bank) should be refunded back to 50,000
        expect((await repo.getAccountById('account_bank_default'))?.balance, 50000.0);
        // Old destination (M-Pesa) should have 4,000 removed back to 10,000
        expect((await repo.getAccountById('account_mpesa_default'))?.balance, 10000.0);
        // New source (Cash) should be debited by 3,000 (5,000 - 3,000 = 2,000)
        expect((await repo.getAccountById('account_cash_default'))?.balance, 2000.0);
        // New destination (Sacco) should be credited by 3,000 (20,000 + 3,000 = 23,000)
        expect((await repo.getAccountById('account_sacco_default'))?.balance, 23000.0);

        // Delete the mutated transfer: all 4 accounts must return to exact baseline
        await repo.deleteTransaction('tr_mutate');
        expect((await repo.getAccountById('account_bank_default'))?.balance, 50000.0);
        expect((await repo.getAccountById('account_mpesa_default'))?.balance, 10000.0);
        expect((await repo.getAccountById('account_cash_default'))?.balance, 5000.0);
        expect((await repo.getAccountById('account_sacco_default'))?.balance, 20000.0);
      });

      test('Transaction Type Mutation Lifecycle: Expense -> Income -> Transfer -> Delete',
          () async {
        await repo.updateAccountBalance('account_mpesa_default', 10000.0);
        await repo.updateAccountBalance('account_bank_default', 20000.0);

        // 1. Add Expense 2,500 on M-Pesa
        final tx = Transaction(
          id: 'tx_lifecycle',
          accountId: 'account_mpesa_default',
          type: TransactionType.expense,
          amount: 2500.0,
          categoryId: 'kplc_tokens',
          date: DateTime.now(),
        );
        await repo.addTransaction(tx);
        expect((await repo.getAccountById('account_mpesa_default'))?.balance, 7500.0);

        // 2. Change into Income 4,000 on M-Pesa
        final incTx = tx.copyWith(
          type: TransactionType.income,
          amount: 4000.0,
          categoryId: 'business_hustle',
        );
        await repo.updateTransaction(incTx);
        // Reversal of expense: +2,500 -> 10,000. Addition of income: +4,000 -> 14,000
        expect((await repo.getAccountById('account_mpesa_default'))?.balance, 14000.0);

        // 3. Change into Transfer 6,000 from M-Pesa to Bank
        final trTx = incTx.copyWith(
          type: TransactionType.transfer,
          amount: 6000.0,
          toAccountId: 'account_bank_default',
        );
        await repo.updateTransaction(trTx);
        // Reversal of income: -4,000 -> 10,000. Transfer out: -6,000 -> 4,000 on M-Pesa.
        // Transfer in on Bank: +6,000 -> 26,000 on Bank.
        expect((await repo.getAccountById('account_mpesa_default'))?.balance, 4000.0);
        expect((await repo.getAccountById('account_bank_default'))?.balance, 26000.0);

        // 4. Delete the transaction
        await repo.deleteTransaction('tx_lifecycle');
        // Rollback transfer: M-Pesa +6,000 -> 10,000; Bank -6,000 -> 20,000.
        expect((await repo.getAccountById('account_mpesa_default'))?.balance, 10000.0);
        expect((await repo.getAccountById('account_bank_default'))?.balance, 20000.0);
      });

      test('Fuliza overdraft tracking invariant across transitions and repayment',
          () async {
        // Start M-Pesa at 2,000 KES (Limit 10,000 KES)
        await repo.updateAccountBalance('account_mpesa_default', 2000.0);

        // Step 1: Expense of 1,500 (within cash)
        final tx1 = Transaction(
          id: 'fuliza_step_1',
          accountId: 'account_mpesa_default',
          type: TransactionType.expense,
          amount: 1500.0,
          categoryId: 'mama_mboga_groceries',
          date: DateTime.now(),
        );
        await repo.addTransaction(tx1);
        var mpesa = await repo.getAccountById('account_mpesa_default');
        expect(mpesa?.balance, 500.0);
        expect(mpesa?.fulizaUsed, 0.0);
        expect(mpesa?.isOverdrawn, isFalse);

        // Step 2: Expense of 3,500 (dips 3,000 into Fuliza)
        final tx2 = Transaction(
          id: 'fuliza_step_2',
          accountId: 'account_mpesa_default',
          type: TransactionType.expense,
          amount: 3500.0,
          categoryId: 'kplc_tokens',
          date: DateTime.now(),
        );
        await repo.addTransaction(tx2);
        mpesa = await repo.getAccountById('account_mpesa_default');
        expect(mpesa?.balance, -3000.0);
        expect(mpesa?.fulizaUsed, 3000.0);
        expect(mpesa?.isOverdrawn, isTrue);

        // Step 3: Partial repayment via income of 1,200
        final tx3 = Transaction(
          id: 'fuliza_step_3',
          accountId: 'account_mpesa_default',
          type: TransactionType.income,
          amount: 1200.0,
          categoryId: 'other_income',
          date: DateTime.now(),
        );
        await repo.addTransaction(tx3);
        mpesa = await repo.getAccountById('account_mpesa_default');
        expect(mpesa?.balance, -1800.0);
        expect(mpesa?.fulizaUsed, 1800.0);
        expect(mpesa?.isOverdrawn, isTrue);

        // Step 4: Overdraft limit cap test: spend 15,000 more (limit is 10,000)
        final tx4 = Transaction(
          id: 'fuliza_step_4',
          accountId: 'account_mpesa_default',
          type: TransactionType.expense,
          amount: 15000.0,
          categoryId: 'rent_housing',
          date: DateTime.now(),
        );
        await repo.addTransaction(tx4);
        mpesa = await repo.getAccountById('account_mpesa_default');
        expect(mpesa?.balance, -16800.0);
        // Fuliza used capped at overdraft limit 10,000
        expect(mpesa?.fulizaUsed, 10000.0);

        // Step 5: Complete repayment and return to positive
        final tx5 = Transaction(
          id: 'fuliza_step_5',
          accountId: 'account_mpesa_default',
          type: TransactionType.income,
          amount: 20000.0,
          categoryId: 'salary_net_pay',
          date: DateTime.now(),
        );
        await repo.addTransaction(tx5);
        mpesa = await repo.getAccountById('account_mpesa_default');
        expect(mpesa?.balance, 3200.0);
        expect(mpesa?.fulizaUsed, 0.0);
        expect(mpesa?.isOverdrawn, isFalse);
      });

      test('Non-Mpesa accounts going negative do NOT accrue fulizaUsed', () async {
        await repo.updateAccountBalance('account_bank_default', 1000.0);
        final tx = Transaction(
          id: 'bank_neg_tx',
          accountId: 'account_bank_default',
          type: TransactionType.expense,
          amount: 5000.0,
          categoryId: 'miscellaneous',
          date: DateTime.now(),
        );
        await repo.addTransaction(tx);
        final bank = await repo.getAccountById('account_bank_default');
        expect(bank?.balance, -4000.0);
        expect(bank?.fulizaUsed, 0.0);
      });

      test('Conservation Invariant under 50-step Pseudo-Random Walk', () async {
        final rng = Random(42); // deterministic seed
        final accountIds = [
          'account_mpesa_default',
          'account_bank_default',
          'account_cash_default',
          'account_sacco_default',
        ];

        // Seed accounts
        final initialBalances = {
          'account_mpesa_default': 20000.0,
          'account_bank_default': 100000.0,
          'account_cash_default': 10000.0,
          'account_sacco_default': 50000.0,
        };

        for (final entry in initialBalances.entries) {
          await repo.updateAccountBalance(entry.key, entry.value);
        }

        final expectedBalances = Map<String, double>.from(initialBalances);
        final generatedTxIds = <String>[];

        for (int i = 0; i < 50; i++) {
          final txId = 'rand_walk_$i';
          generatedTxIds.add(txId);

          final type = TransactionType.values[rng.nextInt(3)];
          final srcAcc = accountIds[rng.nextInt(accountIds.length)];
          final amount = ((rng.nextInt(1000) + 1) * 10).toDouble(); // 10 to 10000

          Transaction tx;
          if (type == TransactionType.transfer) {
            String destAcc;
            do {
              destAcc = accountIds[rng.nextInt(accountIds.length)];
            } while (destAcc == srcAcc);

            tx = Transaction(
              id: txId,
              accountId: srcAcc,
              toAccountId: destAcc,
              type: type,
              amount: amount,
              categoryId: 'miscellaneous',
              date: DateTime.now(),
            );
            expectedBalances[srcAcc] = expectedBalances[srcAcc]! - amount;
            expectedBalances[destAcc] = expectedBalances[destAcc]! + amount;
          } else if (type == TransactionType.income) {
            tx = Transaction(
              id: txId,
              accountId: srcAcc,
              type: type,
              amount: amount,
              categoryId: 'salary_net_pay',
              date: DateTime.now(),
            );
            expectedBalances[srcAcc] = expectedBalances[srcAcc]! + amount;
          } else {
            tx = Transaction(
              id: txId,
              accountId: srcAcc,
              type: type,
              amount: amount,
              categoryId: 'mama_mboga_groceries',
              date: DateTime.now(),
            );
            expectedBalances[srcAcc] = expectedBalances[srcAcc]! - amount;
          }

          await repo.addTransaction(tx);
        }

        // Verify ledger balance invariants match expected oracle
        for (final accId in accountIds) {
          final acc = await repo.getAccountById(accId);
          expect(acc!.balance, closeTo(expectedBalances[accId]!, 0.001),
              reason: 'Balance divergence on $accId after 50 transactions');
        }

        // Delete all 50 transactions in reverse order
        for (final txId in generatedTxIds.reversed) {
          await repo.deleteTransaction(txId);
        }

        // Verify every account returns exactly to its initial baseline
        for (final accId in accountIds) {
          final acc = await repo.getAccountById(accId);
          expect(acc!.balance, closeTo(initialBalances[accId]!, 0.001),
              reason: 'Balance did not return to baseline on $accId after total delete');
        }
      });

      test('Goal Contribution dual-mutation conservation', () async {
        await repo.updateAccountBalance('account_bank_default', 40000.0);
        final initialBank = (await repo.getAccountById('account_bank_default'))!.balance;

        final goal = Goal(
          id: 'goal_test_1',
          name: 'House Deposit',
          targetAmount: 200000.0,
          currentAmount: 15000.0,
        );
        await repo.saveGoal(goal);

        await repo.recordGoalContribution(
          goalId: 'goal_test_1',
          fromAccountId: 'account_bank_default',
          amount: 8000.0,
        );

        final bank = await repo.getAccountById('account_bank_default');
        final updatedGoal = await repo.getGoalById('goal_test_1');

        expect(bank?.balance, 32000.0);
        expect(updatedGoal?.currentAmount, 23000.0);

        // Economic conservation: total value retained in system
        expect(bank!.balance + updatedGoal!.currentAmount, initialBank + 15000.0);
      });

      test('resetToDefaults clears ledger and restores 4 accounts + 26 categories',
          () async {
        // Add arbitrary data
        await repo.addTransaction(Transaction(
          id: 'tx_dirty',
          accountId: 'account_mpesa_default',
          type: TransactionType.expense,
          amount: 500.0,
          categoryId: 'kplc_tokens',
          date: DateTime.now(),
        ));
        await repo.saveAccount(Account(
          id: 'acc_custom_extra',
          name: 'Crypto Wallet',
          type: AccountType.mmf,
          balance: 999.0,
        ));
        await repo.saveCategory(Category(
          id: 'cat_custom_extra',
          name: 'Custom Cat',
          type: CategoryType.expense,
          iconName: 'star',
          colorHex: '#000000',
        ));

        // Execute reset
        await repo.resetToDefaults();

        final accounts = await repo.getAccounts();
        final categories = await repo.getCategories();
        final txs = await repo.getTransactions();

        expect(txs.isEmpty, isTrue);
        expect(accounts.length, 4);
        expect(categories.length, 26);
        expect(accounts.any((a) => a.id == 'acc_custom_extra'), isFalse);
        expect(categories.any((c) => c.id == 'cat_custom_extra'), isFalse);

        for (final acc in accounts) {
          expect(acc.balance, 0.0);
          expect(acc.fulizaUsed, 0.0);
        }
      });
    });
  }

  group('M2 DB Challenger: SQLite Foreign Key & Atomic Rollback Stress', () {
    test('SQLite PRAGMA foreign_keys = ON prevents dangling category references',
        () async {
      final dbHelper = DatabaseHelper.inMemory(factory: databaseFactoryFfi);
      final repo = FinanceRepositoryImpl(dbHelper: dbHelper);

      // Attempting to add a transaction with a non-existent category ID must fail
      // and NOT alter the account balance.
      await repo.updateAccountBalance('account_mpesa_default', 10000.0);

      final invalidTx = Transaction(
        id: 'invalid_cat_tx',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 2000.0,
        categoryId: 'non_existent_category_id_999',
        date: DateTime.now(),
      );

      // Foreign key constraint violation expected
      expect(
        () async => await repo.addTransaction(invalidTx),
        throwsA(anything),
      );

      // Verify atomic rollback: balance must remain strictly 10,000.0
      final mpesa = await repo.getAccountById('account_mpesa_default');
      expect(mpesa?.balance, 10000.0);

      // Verify transaction was NOT written
      final tx = await repo.getTransactionById('invalid_cat_tx');
      expect(tx, isNull);

      await dbHelper.close();
    });

    test('SQLite PRAGMA foreign_keys = ON prevents deleting category with existing transactions',
        () async {
      final dbHelper = DatabaseHelper.inMemory(factory: databaseFactoryFfi);
      final repo = FinanceRepositoryImpl(dbHelper: dbHelper);

      final tx = Transaction(
        id: 'tx_fk_cat',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 1000.0,
        categoryId: 'kplc_tokens',
        date: DateTime.now(),
      );
      await repo.addTransaction(tx);

      // Deleting category 'kplc_tokens' should fail due to ON DELETE RESTRICT
      expect(
        () async => await repo.deleteCategory('kplc_tokens'),
        throwsA(anything),
      );

      // Category should still exist
      final cat = await repo.getCategoryById('kplc_tokens');
      expect(cat, isNotNull);

      await dbHelper.close();
    });
  });
}
