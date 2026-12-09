import 'dart:math' as math;
import '../../data/models/account_model.dart';
import '../../data/models/budget_model.dart';
import '../../data/models/transaction_model.dart';

/// Immutable summary of cash inflows, outflows, and net retention.
class CashFlowSummary {
  final double cashIn;
  final double cashOut;
  final double net;
  final double savingsRate; // e.g. 0.25 for 25%

  const CashFlowSummary({
    required this.cashIn,
    required this.cashOut,
    required this.net,
    required this.savingsRate,
  });

  static const zero = CashFlowSummary(
    cashIn: 0.0,
    cashOut: 0.0,
    net: 0.0,
    savingsRate: 0.0,
  );

  bool get isPositive => net >= 0;
  double get savingsPercentage => savingsRate * 100;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is CashFlowSummary &&
          runtimeType == other.runtimeType &&
          cashIn == other.cashIn &&
          cashOut == other.cashOut &&
          net == other.net &&
          savingsRate == other.savingsRate;

  @override
  int get hashCode => Object.hash(cashIn, cashOut, net, savingsRate);

  @override
  String toString() =>
      'CashFlowSummary(cashIn: $cashIn, cashOut: $cashOut, net: $net, savingsRate: ${(savingsRate * 100).toStringAsFixed(1)}%)';
}

/// Digital 20-block pacing state for daily discretionary spending.
class SafeToSpend {
  final double dailyAllowance; // Target allowance for today
  final double spentToday; // Discretionary expenses logged today
  final double
      remainingToday; // dailyAllowance - spentToday (can be negative if overspent)
  final double discretionaryPool; // Remaining monthly pool
  final int daysRemaining; // Days left in current cycle
  final int illuminatedBlocks; // 0 to 20 blocks
  final bool isOverspent; // True if remainingToday < 0

  const SafeToSpend({
    required this.dailyAllowance,
    required this.spentToday,
    required this.remainingToday,
    required this.discretionaryPool,
    required this.daysRemaining,
    required this.illuminatedBlocks,
    required this.isOverspent,
  });

  static const zero = SafeToSpend(
    dailyAllowance: 0.0,
    spentToday: 0.0,
    remainingToday: 0.0,
    discretionaryPool: 0.0,
    daysRemaining: 1,
    illuminatedBlocks: 0,
    isOverspent: false,
  );

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is SafeToSpend &&
          runtimeType == other.runtimeType &&
          dailyAllowance == other.dailyAllowance &&
          spentToday == other.spentToday &&
          remainingToday == other.remainingToday &&
          discretionaryPool == other.discretionaryPool &&
          daysRemaining == other.daysRemaining &&
          illuminatedBlocks == other.illuminatedBlocks &&
          isOverspent == other.isOverspent;

  @override
  int get hashCode => Object.hash(
        dailyAllowance,
        spentToday,
        remainingToday,
        discretionaryPool,
        daysRemaining,
        illuminatedBlocks,
        isOverspent,
      );

  @override
  String toString() =>
      'SafeToSpend(remainingToday: $remainingToday, dailyAllowance: $dailyAllowance, blocks: $illuminatedBlocks/20, over: $isOverspent)';
}

/// Budget status health categories.
enum BudgetStatusTier {
  normal, // < 80% spent
  warning, // >= 80% and <= 100% spent
  overspent, // > 100% spent
}

/// Comprehensive health evaluation of a category budget.
class BudgetStatus {
  final Budget budget;
  final double spent;
  final double remaining;
  final double percentage; // 0.0 to 1.0+
  final BudgetStatusTier tier;
  final double? projectedSpend;

  const BudgetStatus({
    required this.budget,
    required this.spent,
    required this.remaining,
    required this.percentage,
    required this.tier,
    this.projectedSpend,
  });

  bool get isNormal => tier == BudgetStatusTier.normal;
  bool get isWarning => tier == BudgetStatusTier.warning;
  bool get isOverspent => tier == BudgetStatusTier.overspent;
}

/// Kenyan Net Worth breakdown.
class NetWorthSummary {
  final double totalAssets;
  final double totalDebts;
  final double netWorth;

  const NetWorthSummary({
    required this.totalAssets,
    required this.totalDebts,
    required this.netWorth,
  });

  static const zero = NetWorthSummary(
    totalAssets: 0.0,
    totalDebts: 0.0,
    netWorth: 0.0,
  );

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is NetWorthSummary &&
          runtimeType == other.runtimeType &&
          totalAssets == other.totalAssets &&
          totalDebts == other.totalDebts &&
          netWorth == other.netWorth;

  @override
  int get hashCode => Object.hash(totalAssets, totalDebts, netWorth);

  @override
  String toString() =>
      'NetWorthSummary(assets: $totalAssets, debts: $totalDebts, netWorth: $netWorth)';
}

/// Pure static calculation functions for Memobill.
abstract final class FinancialCalculator {
  FinancialCalculator._();

  /// Calculates Cash In, Cash Out, Net Cash Flow, and Savings Rate.
  ///
  /// CRITICAL INVARIANT: Transactions with [TransactionType.transfer]
  /// are strictly excluded from both [cashIn] and [cashOut].
  static CashFlowSummary calculateCashFlow(List<Transaction> transactions) {
    if (transactions.isEmpty) return CashFlowSummary.zero;

    double cashIn = 0.0;
    double cashOut = 0.0;

    for (final tx in transactions) {
      if (!tx.amount.isFinite) {
        continue;
      }
      if (tx.type == TransactionType.transfer) {
        // Strictly exclude internal transfers between user accounts
        continue;
      } else if (tx.type == TransactionType.income) {
        cashIn += tx.amount;
      } else if (tx.type == TransactionType.expense) {
        cashOut += tx.amount;
      }
    }

    final net = cashIn - cashOut;
    final savingsRate = cashIn > 0.0 ? (net / cashIn) : 0.0;

    return CashFlowSummary(
      cashIn: cashIn,
      cashOut: cashOut,
      net: net,
      savingsRate: savingsRate,
    );
  }

  /// Calculates the 20-block Safe-to-Spend pacing metric.
  ///
  /// [monthlyDiscretionaryBudget]: Total budget allocated for discretionary spend.
  /// [spentToDate]: Discretionary spend logged in current cycle before today (defaults to 0.0).
  /// [spentToday]: Discretionary spend logged today.
  /// [daysRemainingInMonth]: Calendar days remaining in cycle (including today).
  static SafeToSpend calculateSafeToSpend({
    required double monthlyDiscretionaryBudget,
    double spentToDate = 0.0,
    required double spentToday,
    required int daysRemainingInMonth,
  }) {
    if (!monthlyDiscretionaryBudget.isFinite ||
        !spentToDate.isFinite ||
        !spentToday.isFinite) {
      return SafeToSpend.zero;
    }

    final effectiveDays = math.max(1, daysRemainingInMonth);
    // Discretionary pool available starting today:
    final pool = monthlyDiscretionaryBudget - spentToDate;

    // Daily budget allowance for each remaining day:
    final dailyAllowance = pool > 0.0 ? (pool / effectiveDays) : 0.0;

    // Remaining allowance for today:
    final remainingToday = dailyAllowance - spentToday;
    final isOver = remainingToday < 0 || (pool <= 0 && spentToday > 0);

    // 20-block digital indicator calculation:
    int blocks = 0;
    if (isOver) {
      blocks = 20; // Full warning bar
    } else if (dailyAllowance > 0.0) {
      final ratio = spentToday / dailyAllowance;
      blocks = ratio.isFinite ? (ratio * 20).round().clamp(0, 20) : 0;
    } else {
      blocks = spentToday > 0 ? 20 : 0;
    }

    return SafeToSpend(
      dailyAllowance: dailyAllowance,
      spentToday: spentToday,
      remainingToday: remainingToday,
      discretionaryPool: pool,
      daysRemaining: effectiveDays,
      illuminatedBlocks: blocks,
      isOverspent: isOver,
    );
  }

  /// Evaluates health, status tier, and spend projection of a budget.
  static BudgetStatus evaluateBudget(
    Budget budget,
    double currentSpent, {
    int? daysPassedInMonth,
    int? totalDaysInMonth,
  }) {
    final limit = budget.monthlyLimit;
    final percentage =
        limit > 0.0 ? (currentSpent / limit) : (currentSpent > 0.0 ? 1.0 : 0.0);
    final remaining = math.max(0.0, limit - currentSpent);

    BudgetStatusTier tier;
    if (currentSpent > limit) {
      tier = BudgetStatusTier.overspent;
    } else if (percentage >= 0.8) {
      tier = BudgetStatusTier.warning;
    } else {
      tier = BudgetStatusTier.normal;
    }

    double? projected;
    if (daysPassedInMonth != null &&
        totalDaysInMonth != null &&
        daysPassedInMonth > 0 &&
        totalDaysInMonth >= daysPassedInMonth) {
      projected = (currentSpent / daysPassedInMonth) * totalDaysInMonth;
    }

    return BudgetStatus(
      budget: budget,
      spent: currentSpent,
      remaining: remaining,
      percentage: percentage,
      tier: tier,
      projectedSpend: projected,
    );
  }

  /// Computes Kenyan Net Worth across all user accounts.
  ///
  /// Assets: Positive account balances.
  /// Debts: Negative balances (credit cards/overdrafts) + Fuliza overdraft utilized.
  static NetWorthSummary calculateNetWorth(List<Account> accounts) {
    if (accounts.isEmpty) return NetWorthSummary.zero;

    double assets = 0.0;
    double debts = 0.0;

    for (final acc in accounts) {
      if (acc.balance > 0.0) {
        assets += acc.balance;
      } else if (acc.balance < 0.0) {
        // When balance is negative, avoid double-counting Fuliza overdraft liability
        debts += math.max(acc.balance.abs(), acc.fulizaUsed);
      }

      // Standalone utilized overdraft without negative balance
      if (acc.balance >= 0.0 && acc.fulizaUsed > 0.0) {
        debts += acc.fulizaUsed;
      }
    }

    return NetWorthSummary(
      totalAssets: assets,
      totalDebts: debts,
      netWorth: assets - debts,
    );
  }
}
