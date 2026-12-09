import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/data/models/budget_model.dart';
import 'package:memobill/data/models/transaction_model.dart';
import 'package:memobill/data/repositories/mock_finance_repository.dart';
import 'package:memobill/presentation/providers/finance_providers.dart';

void main() {
  group('Finance Riverpod Providers Tests', () {
    late MockFinanceRepository mockRepo;
    late ProviderContainer container;

    setUp(() {
      mockRepo = MockFinanceRepository(seedDefaults: true);
      container = ProviderContainer(
        overrides: [
          financeRepositoryProvider.overrideWithValue(mockRepo),
        ],
      );
    });

    tearDown(() {
      container.dispose();
    });

    test('accountsProvider loads seeded accounts from repository', () async {
      final accounts = await container.read(accountsProvider.future);
      expect(accounts.length, 4);
    });

    test('categoriesProvider loads 26 seeded categories', () async {
      final categories = await container.read(categoriesProvider.future);
      expect(categories.length, 26);
    });

    test('transactionsProvider and cashFlowSummaryProvider react to transaction mutations',
        () async {
      final notifier = container.read(transactionsProvider.notifier);

      final tx = Transaction(
        id: 'p_tx_1',
        accountId: 'account_mpesa_default',
        type: TransactionType.income,
        amount: 25000.0,
        categoryId: 'salary_net_pay',
        date: DateTime.now(),
      );
      await notifier.addTransaction(tx);

      final txs = await container.read(transactionsProvider.future);
      expect(txs.length, 1);

      final cashFlow = container.read(cashFlowSummaryProvider);
      expect(cashFlow.cashIn, 25000.0);
      expect(cashFlow.cashOut, 0.0);
      expect(cashFlow.net, 25000.0);
      expect(cashFlow.savingsRate, 1.0);

      // Verify accounts provider balance was updated
      final accounts = await container.read(accountsProvider.future);
      final mpesa =
          accounts.firstWhere((a) => a.id == 'account_mpesa_default');
      expect(mpesa.balance, 25000.0);
    });

    test('netWorthSummaryProvider computes assets, debts and total balance',
        () async {
      await mockRepo.updateAccountBalance('account_bank_default', 100000.0);
      await mockRepo.updateAccountBalance('account_mpesa_default', 20000.0);
      container.invalidate(accountsProvider);
      await container.read(accountsProvider.future);

      final nw = container.read(netWorthSummaryProvider);
      final totalBalance = container.read(totalBalanceProvider);

      expect(nw.totalAssets, 120000.0);
      expect(nw.totalDebts, 0.0);
      expect(nw.netWorth, 120000.0);
      expect(totalBalance, 120000.0);
    });

    test('budgetsProvider and budgetStatusesProvider evaluate budget health',
        () async {
      final bNotifier = container.read(budgetsProvider.notifier);
      final txNotifier = container.read(transactionsProvider.notifier);

      final budget = Budget(
        id: 'b_prov_1',
        categoryId: 'mama_mboga_groceries',
        monthlyLimit: 10000.0,
        periodMonthYear:
            '${DateTime.now().year}-${DateTime.now().month.toString().padLeft(2, '0')}',
      );
      await bNotifier.saveBudget(budget);

      // Add expense matching the budget
      await txNotifier.addTransaction(Transaction(
        id: 'tx_b_1',
        accountId: 'account_mpesa_default',
        type: TransactionType.expense,
        amount: 4000.0,
        categoryId: 'mama_mboga_groceries',
        date: DateTime.now(),
      ));

      // Wait for state
      await container.read(budgetsProvider.future);
      await container.read(transactionsProvider.future);

      final statuses = container.read(budgetStatusesProvider);
      expect(statuses.length, 1);
      expect(statuses.first.spent, 4000.0);
      expect(statuses.first.remaining, 6000.0);
      expect(statuses.first.isNormal, isTrue);
    });

    test('recentTransactionsProvider returns at most 5 items', () async {
      final notifier = container.read(transactionsProvider.notifier);
      for (int i = 0; i < 8; i++) {
        await notifier.addTransaction(Transaction(
          id: 'tx_loop_$i',
          accountId: 'account_mpesa_default',
          type: TransactionType.expense,
          amount: 100.0 * (i + 1),
          categoryId: 'kplc_tokens',
          date: DateTime.now().subtract(Duration(hours: i)),
        ));
      }

      await container.read(transactionsProvider.future);
      final recent = container.read(recentTransactionsProvider);
      expect(recent.length, 5);
    });
  });
}
