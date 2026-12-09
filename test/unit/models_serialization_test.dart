import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/budget_model.dart';
import 'package:memobill/data/models/category_model.dart';
import 'package:memobill/data/models/goal_model.dart';
import 'package:memobill/data/models/monetization_state.dart';
import 'package:memobill/data/models/transaction_model.dart';

void main() {
  group('Account Model Tests', () {
    test('toMap and fromMap preserves all fields including Fuliza limits', () {
      final now = DateTime.now();
      final account = Account(
        id: 'acc_mpesa_1',
        name: 'M-Pesa Primary',
        type: AccountType.mpesa,
        balance: 4500.50,
        currency: 'KES',
        institution: 'Safaricom',
        accountNumberMask: '+254 712 ••• 789',
        fulizaOverdraftLimit: 10000.0,
        fulizaUsed: 1500.0,
        colorHex: '#10B981',
        iconName: 'phone',
        createdAt: now,
        updatedAt: now,
      );

      final map = account.toMap();
      final restored = Account.fromMap(map);

      expect(restored.id, 'acc_mpesa_1');
      expect(restored.name, 'M-Pesa Primary');
      expect(restored.type, AccountType.mpesa);
      expect(restored.balance, 4500.50);
      expect(restored.currency, 'KES');
      expect(restored.institution, 'Safaricom');
      expect(restored.accountNumberMask, '+254 712 ••• 789');
      expect(restored.fulizaOverdraftLimit, 10000.0);
      expect(restored.fulizaUsed, 1500.0);
      expect(restored.isOverdrawn, true);
      expect(restored.availableBalance, 4500.50 + (10000.0 - 1500.0));
      expect(restored.colorHex, '#10B981');
      expect(restored.iconName, 'phone');
    });

    test('Account handles negative overdraft balances correctly', () {
      final account = Account(
        id: 'acc_fuliza',
        name: 'Fuliza Drawn',
        type: AccountType.mpesa,
        balance: -2500.0,
        fulizaOverdraftLimit: 5000.0,
        fulizaUsed: 2500.0,
      );
      expect(account.isOverdrawn, true);
      expect(account.balance, -2500.0);
      expect(account.availableBalance, 2500.0);
    });

    test('Account copyWith updates fields correctly', () {
      final acc = Account(
        id: '1',
        name: 'Old Name',
        type: AccountType.cash,
        balance: 100.0,
      );
      final updated = acc.copyWith(name: 'New Name', balance: 500.0);
      expect(updated.name, 'New Name');
      expect(updated.balance, 500.0);
      expect(updated.id, '1');
    });

    test('AccountType enum display names and icon names', () {
      expect(AccountType.mpesa.displayName, 'M-Pesa');
      expect(AccountType.bank.displayName, 'Bank Account');
      expect(AccountType.cash.displayName, 'Cash');
      expect(AccountType.sacco.displayName, 'Sacco Account');
      expect(AccountType.chama.displayName, 'Chama / Group');
      expect(AccountType.mmf.displayName, 'Money Market Fund');

      expect(AccountType.fromString('mpesa'), AccountType.mpesa);
      expect(AccountType.fromString('unknown'), AccountType.cash);
    });
  });

  group('Transaction Model Tests', () {
    test('toMap and fromMap serializes tags and dates cleanly', () {
      final now = DateTime.utc(2026, 11, 2, 10, 30);
      final tx = Transaction(
        id: 'tx_1',
        accountId: 'acc_1',
        toAccountId: 'acc_2',
        type: TransactionType.transfer,
        amount: 2500.0,
        categoryId: 'cat_1',
        date: now,
        note: 'Transfer note',
        tags: const ['transfer', 'monthly'],
      );

      final map = tx.toMap();
      final restored = Transaction.fromMap(map);

      expect(restored.id, 'tx_1');
      expect(restored.accountId, 'acc_1');
      expect(restored.toAccountId, 'acc_2');
      expect(restored.type, TransactionType.transfer);
      expect(restored.amount, 2500.0);
      expect(restored.isTransfer, isTrue);
      expect(restored.isIncome, isFalse);
      expect(restored.isExpense, isFalse);
      expect(restored.tags, ['transfer', 'monthly']);
      expect(restored.note, 'Transfer note');
    });

    test('Transaction copyWith and tags parsing fallback', () {
      final tx = Transaction(
        id: 'tx_2',
        accountId: 'acc_1',
        type: TransactionType.income,
        amount: 1000.0,
        categoryId: 'cat_salary',
        date: DateTime.now(),
      );
      expect(tx.isIncome, isTrue);

      final fromCommaTags = Transaction.fromMap({
        'id': 'tx_3',
        'account_id': 'acc_1',
        'type': 'expense',
        'amount': 200,
        'category_id': 'cat_rent',
        'date': DateTime.now().toIso8601String(),
        'tags': 'work, rent, priority',
      });
      expect(fromCommaTags.tags, ['work', 'rent', 'priority']);
      expect(fromCommaTags.isExpense, isTrue);
    });
  });

  group('Category Model Tests', () {
    test('toMap and fromMap handles isKenyanDefault correctly', () {
      final cat = Category(
        id: 'cat_custom',
        name: 'Crypto Staking',
        type: CategoryType.income,
        iconName: 'currency-bitcoin',
        colorHex: '#F59E0B',
        isKenyanDefault: false,
        subcategories: const ['ETH Yield', 'BTC Lending'],
      );

      final map = cat.toMap();
      final restored = Category.fromMap(map);

      expect(restored.id, 'cat_custom');
      expect(restored.name, 'Crypto Staking');
      expect(restored.type, CategoryType.income);
      expect(restored.isKenyanDefault, isFalse);
      expect(restored.isCustom, isTrue);
      expect(restored.subcategories, ['ETH Yield', 'BTC Lending']);
    });
  });

  group('Budget Model Tests', () {
    test('toMap, fromMap, and calculation helper methods', () {
      final budget = Budget(
        id: 'b_1',
        categoryId: 'cat_dining',
        monthlyLimit: 10000.0,
        periodMonthYear: '2026-11',
        notes: 'Monthly dining cap',
      );

      final map = budget.toMap();
      final restored = Budget.fromMap(map);

      expect(restored.id, 'b_1');
      expect(restored.categoryId, 'cat_dining');
      expect(restored.monthlyLimit, 10000.0);
      expect(restored.periodMonthYear, '2026-11');
      expect(restored.notes, 'Monthly dining cap');

      // Helper calculations
      expect(budget.remaining(6000.0), 4000.0);
      expect(budget.remaining(12000.0), 0.0);
      expect(budget.progress(5000.0), 0.5);
      expect(budget.isWarning(8500.0), isTrue);
      expect(budget.isWarning(7000.0), isFalse);
      expect(budget.isOverspent(10500.0), isTrue);
    });
  });

  group('Goal Model Tests', () {
    test('toMap, fromMap, and progress calculation helpers', () {
      final deadline = DateTime.utc(2027, 12, 31);
      final goal = Goal(
        id: 'g_1',
        name: 'Land Purchase',
        targetAmount: 1000000.0,
        currentAmount: 400000.0,
        deadline: deadline,
        accountId: 'acc_sacco',
      );

      final map = goal.toMap();
      final restored = Goal.fromMap(map);

      expect(restored.id, 'g_1');
      expect(restored.name, 'Land Purchase');
      expect(restored.targetAmount, 1000000.0);
      expect(restored.currentAmount, 400000.0);
      expect(restored.accountId, 'acc_sacco');
      expect(restored.progressRatio, 0.4);
      expect(restored.remainingAmount, 600000.0);
      expect(restored.isCompleted, isFalse);

      final completedGoal = goal.copyWith(currentAmount: 1000000.0);
      expect(completedGoal.isCompleted, isTrue);
    });
  });

  group('MonetizationState Model Tests', () {
    test('toMap and fromMap preserves Pro status and simulation toggle', () {
      final futureDate = DateTime.now().add(const Duration(days: 30));
      const state = MonetizationState(
        isPro: true,
        billingCycle: 'monthly',
        simulationModeEnabled: true,
      );

      final map = state.copyWith(proExpiresAt: futureDate).toMap();
      final restored = MonetizationState.fromMap(map);

      expect(restored.isPro, isTrue);
      expect(restored.isActivePro, isTrue);
      expect(restored.billingCycle, 'monthly');
      expect(restored.simulationModeEnabled, isTrue);
    });

    test('Lifetime pro is active without expiration', () {
      const state = MonetizationState(
        isPro: true,
        billingCycle: 'lifetime',
      );
      expect(state.isActivePro, isTrue);
      expect(state.isLifetime, isTrue);
    });

    test('Expired pro returns isActivePro == false', () {
      final state = MonetizationState(
        isPro: true,
        billingCycle: 'monthly',
        proExpiresAt: DateTime.now().subtract(const Duration(days: 1)),
      );
      expect(state.isActivePro, isFalse);
    });
  });
}
