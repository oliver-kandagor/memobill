import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/budget_model.dart';
import 'package:memobill/data/models/transaction_model.dart';
import 'package:memobill/domain/services/financial_calculator.dart';

void main() {
  group('FinancialCalculator - Cash Flow', () {
    test('Empty transaction list yields zero summary', () {
      final summary = FinancialCalculator.calculateCashFlow([]);
      expect(summary.cashIn, 0.0);
      expect(summary.cashOut, 0.0);
      expect(summary.net, 0.0);
      expect(summary.savingsRate, 0.0);
      expect(summary.isPositive, isTrue);
    });

    test('Incomes only yields 100% savings rate', () {
      final txs = [
        Transaction(
          id: '1',
          accountId: 'acc1',
          type: TransactionType.income,
          amount: 50000.0,
          categoryId: 'salary_net_pay',
          date: DateTime.now(),
        ),
        Transaction(
          id: '2',
          accountId: 'acc1',
          type: TransactionType.income,
          amount: 25000.0,
          categoryId: 'business_hustle',
          date: DateTime.now(),
        ),
      ];
      final summary = FinancialCalculator.calculateCashFlow(txs);
      expect(summary.cashIn, 75000.0);
      expect(summary.cashOut, 0.0);
      expect(summary.net, 75000.0);
      expect(summary.savingsRate, 1.0);
      expect(summary.savingsPercentage, 100.0);
    });

    test('Expenses only yields negative net and 0% savings rate without division by zero',
        () {
      final txs = [
        Transaction(
          id: '1',
          accountId: 'acc1',
          type: TransactionType.expense,
          amount: 12000.0,
          categoryId: 'rent_housing',
          date: DateTime.now(),
        ),
        Transaction(
          id: '2',
          accountId: 'acc1',
          type: TransactionType.expense,
          amount: 8000.0,
          categoryId: 'mama_mboga_groceries',
          date: DateTime.now(),
        ),
      ];
      final summary = FinancialCalculator.calculateCashFlow(txs);
      expect(summary.cashIn, 0.0);
      expect(summary.cashOut, 20000.0);
      expect(summary.net, -20000.0);
      expect(summary.savingsRate, 0.0);
      expect(summary.isPositive, isFalse);
    });

    test('Mixed flows calculate exact net and savings rate', () {
      final txs = [
        Transaction(
          id: '1',
          accountId: 'acc1',
          type: TransactionType.income,
          amount: 100000.0,
          categoryId: 'salary_net_pay',
          date: DateTime.now(),
        ),
        Transaction(
          id: '2',
          accountId: 'acc1',
          type: TransactionType.expense,
          amount: 60000.0,
          categoryId: 'school_fees_education',
          date: DateTime.now(),
        ),
      ];
      final summary = FinancialCalculator.calculateCashFlow(txs);
      expect(summary.cashIn, 100000.0);
      expect(summary.cashOut, 60000.0);
      expect(summary.net, 40000.0);
      expect(summary.savingsRate, closeTo(0.40, 0.001));
      expect(summary.savingsPercentage, closeTo(40.0, 0.1));
    });

    test(
        'CRITICAL INVARIANT: Internal transfers between user accounts are strictly excluded from Cash In and Out',
        () {
      final txs = [
        Transaction(
          id: '1',
          accountId: 'acc1',
          type: TransactionType.income,
          amount: 50000.0,
          categoryId: 'salary_net_pay',
          date: DateTime.now(),
        ),
        Transaction(
          id: '2',
          accountId: 'acc1',
          type: TransactionType.expense,
          amount: 20000.0,
          categoryId: 'rent_housing',
          date: DateTime.now(),
        ),
        Transaction(
          id: '3',
          accountId: 'acc1',
          toAccountId: 'acc2',
          type: TransactionType.transfer,
          amount: 100000.0, // Transfer between bank and mpesa
          categoryId: 'miscellaneous',
          date: DateTime.now(),
        ),
      ];
      final summary = FinancialCalculator.calculateCashFlow(txs);
      // Transfer of 100,000 must NOT inflate cashIn or cashOut
      expect(summary.cashIn, 50000.0);
      expect(summary.cashOut, 20000.0);
      expect(summary.net, 30000.0);
      expect(summary.savingsRate, closeTo(0.60, 0.001));
    });

    test('Deficit spending calculates negative savings rate', () {
      final txs = [
        Transaction(
          id: '1',
          accountId: 'acc1',
          type: TransactionType.income,
          amount: 40000.0,
          categoryId: 'salary_net_pay',
          date: DateTime.now(),
        ),
        Transaction(
          id: '2',
          accountId: 'acc1',
          type: TransactionType.expense,
          amount: 50000.0,
          categoryId: 'rent_housing',
          date: DateTime.now(),
        ),
      ];
      final summary = FinancialCalculator.calculateCashFlow(txs);
      expect(summary.net, -10000.0);
      expect(summary.savingsRate, closeTo(-0.25, 0.001));
    });
  });

  group('FinancialCalculator - Safe to Spend (20-Block Pacing)', () {
    test('Normal pacing computes daily allowance and illuminated blocks', () {
      final s2s = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 30000.0,
        spentToDate: 0.0,
        spentToday: 500.0,
        daysRemainingInMonth: 15,
      );
      // Daily allowance = 30000 / 15 = 2000
      expect(s2s.dailyAllowance, 2000.0);
      expect(s2s.remainingToday, 1500.0);
      expect(s2s.isOverspent, isFalse);
      // Blocks: 500 / 2000 * 20 = 5
      expect(s2s.illuminatedBlocks, 5);
    });

    test('Exact daily allowance reached illuminates all 20 blocks without overspend', () {
      final s2s = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 30000.0,
        spentToDate: 0.0,
        spentToday: 2000.0,
        daysRemainingInMonth: 15,
      );
      expect(s2s.dailyAllowance, 2000.0);
      expect(s2s.remainingToday, 0.0);
      expect(s2s.isOverspent, isFalse);
      expect(s2s.illuminatedBlocks, 20);
    });

    test('Overspent today triggers isOverspent and illuminates 20 blocks', () {
      final s2s = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 30000.0,
        spentToDate: 0.0,
        spentToday: 2500.0,
        daysRemainingInMonth: 15,
      );
      expect(s2s.dailyAllowance, 2000.0);
      expect(s2s.remainingToday, -500.0);
      expect(s2s.isOverspent, isTrue);
      expect(s2s.illuminatedBlocks, 20);
    });

    test('Exhausted discretionary pool produces zero allowance and overspent flag', () {
      final s2s = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 20000.0,
        spentToDate: 25000.0, // Already exceeded pool
        spentToday: 100.0,
        daysRemainingInMonth: 5,
      );
      expect(s2s.dailyAllowance, 0.0);
      expect(s2s.isOverspent, isTrue);
      expect(s2s.illuminatedBlocks, 20);
    });

    test('Last day of month divides by 1', () {
      final s2s = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 1500.0,
        spentToDate: 0.0,
        spentToday: 0.0,
        daysRemainingInMonth: 1,
      );
      expect(s2s.dailyAllowance, 1500.0);
      expect(s2s.remainingToday, 1500.0);
      expect(s2s.illuminatedBlocks, 0);
      expect(s2s.isOverspent, isFalse);
    });

    test('Zero or negative daysRemainingInMonth is safely guarded to 1', () {
      final s2s = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 1000.0,
        spentToDate: 0.0,
        spentToday: 0.0,
        daysRemainingInMonth: 0,
      );
      expect(s2s.daysRemaining, 1);
      expect(s2s.dailyAllowance, 1000.0);
    });
  });

  group('FinancialCalculator - Budget Evaluation', () {
    final budget = Budget(
      id: 'b1',
      categoryId: 'mama_mboga_groceries',
      monthlyLimit: 10000.0,
      periodMonthYear: '2026-11',
    );

    test('Normal tier when spend is under 80%', () {
      final status = FinancialCalculator.evaluateBudget(budget, 5000.0);
      expect(status.tier, BudgetStatusTier.normal);
      expect(status.isNormal, isTrue);
      expect(status.isWarning, isFalse);
      expect(status.isOverspent, isFalse);
      expect(status.remaining, 5000.0);
      expect(status.percentage, 0.5);
    });

    test('Warning tier on 80% boundary', () {
      final status = FinancialCalculator.evaluateBudget(budget, 8000.0);
      expect(status.tier, BudgetStatusTier.warning);
      expect(status.isWarning, isTrue);
      expect(status.remaining, 2000.0);
      expect(status.percentage, 0.8);
    });

    test('Warning tier on 100% boundary', () {
      final status = FinancialCalculator.evaluateBudget(budget, 10000.0);
      expect(status.tier, BudgetStatusTier.warning);
      expect(status.isWarning, isTrue);
      expect(status.remaining, 0.0);
      expect(status.percentage, 1.0);
    });

    test('Overspent tier when spend exceeds limit', () {
      final status = FinancialCalculator.evaluateBudget(budget, 12500.0);
      expect(status.tier, BudgetStatusTier.overspent);
      expect(status.isOverspent, isTrue);
      expect(status.remaining, 0.0);
      expect(status.percentage, 1.25);
    });

    test('Velocity projection calculates expected end of month spend', () {
      final status = FinancialCalculator.evaluateBudget(
        budget,
        10000.0,
        daysPassedInMonth: 10,
        totalDaysInMonth: 30,
      );
      // (10000 / 10) * 30 = 30000
      expect(status.projectedSpend, 30000.0);
    });
  });

  group('FinancialCalculator - Kenyan Net Worth', () {
    test('Positive asset balances only', () {
      final accounts = [
        Account(
          id: '1',
          name: 'M-Pesa',
          type: AccountType.mpesa,
          balance: 5000.0,
        ),
        Account(
          id: '2',
          name: 'Equity Bank',
          type: AccountType.bank,
          balance: 100000.0,
        ),
      ];
      final nw = FinancialCalculator.calculateNetWorth(accounts);
      expect(nw.totalAssets, 105000.0);
      expect(nw.totalDebts, 0.0);
      expect(nw.netWorth, 105000.0);
    });

    test('Accounts with negative balance treated as debt', () {
      final accounts = [
        Account(
          id: '1',
          name: 'Bank',
          type: AccountType.bank,
          balance: 50000.0,
        ),
        Account(
          id: '2',
          name: 'Credit Card',
          type: AccountType.bank,
          balance: -15000.0,
        ),
      ];
      final nw = FinancialCalculator.calculateNetWorth(accounts);
      expect(nw.totalAssets, 50000.0);
      expect(nw.totalDebts, 15000.0);
      expect(nw.netWorth, 35000.0);
    });

    test('Fuliza overdraft used added to debts', () {
      final accounts = [
        Account(
          id: '1',
          name: 'M-Pesa',
          type: AccountType.mpesa,
          balance: 2000.0,
          fulizaOverdraftLimit: 10000.0,
          fulizaUsed: 3500.0,
        ),
        Account(
          id: '2',
          name: 'Bank',
          type: AccountType.bank,
          balance: 20000.0,
        ),
      ];
      final nw = FinancialCalculator.calculateNetWorth(accounts);
      expect(nw.totalAssets, 22000.0);
      expect(nw.totalDebts, 3500.0);
      expect(nw.netWorth, 18500.0);
    });

    test('Empty accounts list yields zero summary', () {
      final nw = FinancialCalculator.calculateNetWorth([]);
      expect(nw.totalAssets, 0.0);
      expect(nw.totalDebts, 0.0);
      expect(nw.netWorth, 0.0);
    });
  });
}
