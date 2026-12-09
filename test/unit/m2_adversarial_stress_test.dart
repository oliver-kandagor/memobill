import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/core/utils/currency_formatter.dart';
import 'package:memobill/data/datasources/kenyan_defaults.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/transaction_model.dart';
import 'package:memobill/domain/services/financial_calculator.dart';

void main() {
  group('M2 Adversarial Stress Suite: CurrencyFormatter Extreme Doubles', () {
    test('Zero variants normalize to non-negative zero', () {
      expect(CurrencyFormatter.formatKES(0.0), 'KES 0.00');
      expect(CurrencyFormatter.formatKES(-0.0), 'KES 0.00');
      expect(CurrencyFormatter.formatKES(-0.0, isSigned: true), 'KES 0.00');
      expect(CurrencyFormatter.formatRetail(0.0), 'Ksh 0');
      expect(CurrencyFormatter.formatRetail(-0.0), 'Ksh 0');
      expect(CurrencyFormatter.formatCompact(0.0), 'Ksh 0');
      expect(CurrencyFormatter.formatCompact(-0.0), 'Ksh 0');
      expect(CurrencyFormatter.formatFlow(0.0, isIncome: true), 'KES 0.00');
      expect(CurrencyFormatter.formatFlow(-0.0, isIncome: false), 'KES 0.00');
    });

    test('Micro-cent and fractional values', () {
      expect(CurrencyFormatter.formatKES(0.001), 'KES 0.00');
      expect(CurrencyFormatter.formatKES(0.009), 'KES 0.01');
      expect(CurrencyFormatter.formatKES(0.99), 'KES 0.99');
      expect(CurrencyFormatter.formatKES(0.99, showDecimals: false), 'KES 1');
      expect(CurrencyFormatter.formatRetail(0.99), 'Ksh 0.99');
      expect(CurrencyFormatter.formatCompact(0.99), 'Ksh 0.99');
      expect(CurrencyFormatter.formatCompact(0.001), 'Ksh 0');
    });

    test('Boundary values around 1000', () {
      expect(CurrencyFormatter.formatKES(999.99), 'KES 999.99');
      expect(CurrencyFormatter.formatCompact(999.0), 'Ksh 999');
      expect(CurrencyFormatter.formatCompact(999.4), 'Ksh 999.40');
      expect(CurrencyFormatter.formatCompact(999.99), 'Ksh 999.99');
      expect(CurrencyFormatter.formatCompact(1000.0), 'Ksh 1K');
      expect(CurrencyFormatter.formatCompact(1049.0), 'Ksh 1K');
      expect(CurrencyFormatter.formatCompact(1050.0), 'Ksh 1.1K');
    });

    test('Boundary values around 1,000,000 (M) and 1,000,000,000 (B)', () {
      // Near 1M threshold: observe 1000K output instead of 1M
      final near1M = CurrencyFormatter.formatCompact(999950.0);
      expect(near1M, 'Ksh 1000K');
      expect(CurrencyFormatter.formatCompact(1000000.0), 'Ksh 1M');
      expect(CurrencyFormatter.formatCompact(1049999.0), 'Ksh 1M');
      expect(CurrencyFormatter.formatCompact(1050000.0), 'Ksh 1.1M');

      // Near 1B threshold: observe 1000M output instead of 1B
      final near1B = CurrencyFormatter.formatCompact(999950000.0);
      expect(near1B, 'Ksh 1000M');
      expect(CurrencyFormatter.formatCompact(1000000000.0), 'Ksh 1B');
    });

    test('Extreme magnitudes: 1e12 (Trillion) and -1e12', () {
      expect(CurrencyFormatter.formatCompact(1e12), 'Ksh 1000B');
      expect(CurrencyFormatter.formatCompact(-1e12), '−Ksh 1000B');
      expect(CurrencyFormatter.formatKES(1e12), 'KES 1,000,000,000,000.00');
      expect(CurrencyFormatter.formatKES(-1e12), '−KES 1,000,000,000,000.00');
    });

    test('formatCompact handles double.nan gracefully without throwing', () {
      expect(CurrencyFormatter.formatCompact(double.nan), 'Ksh NaN');
      expect(CurrencyFormatter.formatKES(double.nan, compact: true), 'Ksh NaN');
      expect(CurrencyFormatter.formatRetail(double.nan), 'Ksh NaN');
    });

    test('formatCompact handles double.infinity gracefully without throwing', () {
      expect(CurrencyFormatter.formatCompact(double.infinity), 'Ksh ∞');
      expect(CurrencyFormatter.formatCompact(-double.infinity), '−Ksh ∞');
      expect(CurrencyFormatter.formatKES(double.infinity, compact: true), 'Ksh ∞');
      expect(CurrencyFormatter.formatKES(-double.infinity, compact: true), '−Ksh ∞');
      expect(CurrencyFormatter.formatRetail(double.infinity), 'Ksh ∞');
      expect(CurrencyFormatter.formatRetail(-double.infinity), '−Ksh ∞');
    });

    test('Non-compact formatKES on NaN and Infinity succeeds gracefully', () {
      expect(CurrencyFormatter.formatKES(double.nan), 'KES NaN');
      expect(CurrencyFormatter.formatKES(double.infinity), 'KES ∞');
      expect(CurrencyFormatter.formatKES(-double.infinity), '−KES ∞');
    });

    test('Extreme double values double.maxFinite and double.minPositive', () {
      expect(() => CurrencyFormatter.formatKES(double.maxFinite), returnsNormally);
      expect(() => CurrencyFormatter.formatCompact(double.maxFinite), returnsNormally);
      expect(() => CurrencyFormatter.formatKES(double.minPositive), returnsNormally);
      expect(() => CurrencyFormatter.formatCompact(double.minPositive), returnsNormally);
    });
  });

  group('M2 Adversarial Stress Suite: parseKES Adversarial Strings', () {
    test('Empty, whitespace, and Unicode whitespace strings', () {
      expect(CurrencyFormatter.tryParseKES(''), isNull);
      expect(CurrencyFormatter.tryParseKES('   '), isNull);
      expect(CurrencyFormatter.tryParseKES('\t\n\r'), isNull);
      expect(CurrencyFormatter.tryParseKES('\u00A0'), isNull); // Non-breaking space
      expect(CurrencyFormatter.tryParseKES('\u00A0 1250 \u00A0'), 1250.0);
      expect(CurrencyFormatter.parseKES(''), 0.0);
      expect(CurrencyFormatter.parseKES('', defaultValue: 42.0), 42.0);
    });

    test('All Kenyan currency prefixes (case-insensitive and with/without dot)', () {
      expect(CurrencyFormatter.parseKES('KES 1500'), 1500.0);
      expect(CurrencyFormatter.parseKES('kes 1500'), 1500.0);
      expect(CurrencyFormatter.parseKES('Ksh 1500'), 1500.0);
      expect(CurrencyFormatter.parseKES('KSH 1500'), 1500.0);
      expect(CurrencyFormatter.parseKES('sh 1500'), 1500.0);
      expect(CurrencyFormatter.parseKES('SH 1500'), 1500.0);
      expect(CurrencyFormatter.parseKES('KES. 1500'), 1500.0);
      expect(CurrencyFormatter.parseKES('Ksh. 1500'), 1500.0);
      expect(CurrencyFormatter.parseKES('Sh. 1500'), 1500.0);
    });

    test('Sign positioning variations: before prefix, after prefix, with spaces', () {
      expect(CurrencyFormatter.parseKES('-KES 1250'), -1250.0);
      expect(CurrencyFormatter.parseKES('−KES 1250'), -1250.0); // Unicode minus
      expect(CurrencyFormatter.parseKES('KES -1250'), -1250.0);
      expect(CurrencyFormatter.parseKES('KES −1250'), -1250.0);
      expect(CurrencyFormatter.parseKES(' - KES 1250 '), -1250.0);
      expect(CurrencyFormatter.parseKES(' KES - 1250 '), -1250.0);
      expect(CurrencyFormatter.parseKES('+KES 1250'), 1250.0);
      expect(CurrencyFormatter.parseKES('KES +1250'), 1250.0);
      expect(CurrencyFormatter.parseKES(' + KES 1250 '), 1250.0);
    });

    test('Accounting parentheses parsing and prefix ordering limitation', () {
      expect(CurrencyFormatter.parseKES('(1250.00)'), -1250.0);
      expect(CurrencyFormatter.parseKES('( 1,250.50 )'), -1250.50);
      expect(CurrencyFormatter.parseKES('(0)'), 0.0);
      expect(CurrencyFormatter.parseKES('(0.00)'), 0.0);
      expect(CurrencyFormatter.parseKES('(KES 1,250.00)'), -1250.0);

      // Verified fix: prefix before parentheses now parses cleanly
      expect(CurrencyFormatter.tryParseKES('KES (1,250.00)'), -1250.0);
      expect(CurrencyFormatter.parseKES('KES (1,250.00)'), -1250.0);
      expect(CurrencyFormatter.parseKES('Ksh ( 1,250.50 )'), -1250.50);
    });

    test('parseKES rejects NaN and Infinity strings and sanitizes domain models', () {
      // Rejection of toxic non-finite strings
      expect(CurrencyFormatter.tryParseKES('NaN'), isNull);
      expect(CurrencyFormatter.tryParseKES('Infinity'), isNull);
      expect(CurrencyFormatter.tryParseKES('-Infinity'), isNull);
      expect(CurrencyFormatter.tryParseKES('+Infinity'), isNull);
      expect(CurrencyFormatter.tryParseKES('nan'), isNull);
      expect(CurrencyFormatter.tryParseKES('infinity'), isNull);

      // Safe fallback to default value
      expect(CurrencyFormatter.parseKES('NaN'), 0.0);
      expect(CurrencyFormatter.parseKES('Infinity'), 0.0);
      expect(CurrencyFormatter.parseKES('-Infinity'), 0.0);
      expect(CurrencyFormatter.parseKES('NaN', defaultValue: 100.0), 100.0);

      // Transaction created via parseKES receives safe finite double
      final tx = Transaction(
        id: 'tx_sanitized',
        accountId: 'acc1',
        amount: CurrencyFormatter.parseKES('NaN'),
        type: TransactionType.expense,
        categoryId: 'rent_housing',
        date: DateTime.now(),
      );
      expect(tx.amount, 0.0);
      final cashFlow = FinancialCalculator.calculateCashFlow([tx]);
      expect(cashFlow.cashOut, 0.0);
      expect(cashFlow.cashOut.isFinite, isTrue);

      // Defensive check: calculateSafeToSpend defends against non-finite values safely without crashing
      expect(
        () => FinancialCalculator.calculateSafeToSpend(
          monthlyDiscretionaryBudget: 10000.0,
          spentToday: double.nan,
          daysRemainingInMonth: 10,
        ),
        returnsNormally,
      );
      final safeToSpend = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 10000.0,
        spentToday: double.nan,
        daysRemainingInMonth: 10,
      );
      expect(safeToSpend, SafeToSpend.zero);
    });

    test('Malformed, foreign currency, and garbage strings', () {
      expect(CurrencyFormatter.tryParseKES('KES 1.2.3'), isNull);
      expect(CurrencyFormatter.tryParseKES('USD 1250'), isNull);
      expect(CurrencyFormatter.tryParseKES('\$ 1250'), isNull);
      expect(CurrencyFormatter.tryParseKES('€ 1250'), isNull);
      expect(CurrencyFormatter.tryParseKES('£ 1250'), isNull);
      expect(CurrencyFormatter.tryParseKES('null'), isNull);
      expect(CurrencyFormatter.tryParseKES('undefined'), isNull);
      expect(CurrencyFormatter.tryParseKES('1250; DROP TABLE accounts;--'), isNull);
      expect(CurrencyFormatter.tryParseKES('\u00001250'), isNull);
      expect(CurrencyFormatter.tryParseKES('1250 \ud83d\ude00'), isNull);
      expect(CurrencyFormatter.tryParseKES('-'), isNull);
      expect(CurrencyFormatter.tryParseKES('+'), isNull);
      expect(CurrencyFormatter.tryParseKES('−'), isNull);
      expect(CurrencyFormatter.tryParseKES('()'), isNull);
      expect(CurrencyFormatter.tryParseKES('(abc)'), isNull);
    });

    test('Kenyan suffix limitations (1250 KES, 1250/=)', () {
      // In current implementation, trailing currency suffixes are not parsed
      expect(CurrencyFormatter.tryParseKES('1250 KES'), isNull);
      expect(CurrencyFormatter.tryParseKES('1250/='), isNull);
      expect(CurrencyFormatter.tryParseKES('KES 1250/='), isNull);
    });

    test('Scientific notation parsing', () {
      expect(CurrencyFormatter.tryParseKES('1e5'), 100000.0);
      expect(CurrencyFormatter.tryParseKES('1.5e3'), 1500.0);
      expect(CurrencyFormatter.tryParseKES('KES 1e4'), 10000.0);
    });
  });

  group('M2 Adversarial Stress Suite: Unicode Minus & Privacy Masking', () {
    test('Unicode minus is exactly U+2212 and NOT ASCII hyphen U+002D', () {
      expect(CurrencyFormatter.unicodeMinus, '\u2212');
      expect(CurrencyFormatter.unicodeMinus.codeUnitAt(0), 0x2212);
      expect(CurrencyFormatter.unicodeMinus != '-', isTrue);

      final formattedNegKES = CurrencyFormatter.formatKES(-1250.0);
      expect(formattedNegKES.startsWith('\u2212'), isTrue);
      expect(formattedNegKES.startsWith('-'), isFalse);

      final formattedNegRetail = CurrencyFormatter.formatRetail(-1250.0);
      expect(formattedNegRetail.startsWith('\u2212'), isTrue);

      final formattedNegCompact = CurrencyFormatter.formatCompact(-1250.0);
      expect(formattedNegCompact.startsWith('\u2212'), isTrue);

      final formattedNegFlow = CurrencyFormatter.formatFlow(-1250.0, isIncome: false);
      expect(formattedNegFlow.startsWith('\u2212'), isTrue);

      // Expense flow with positive amount should also format with Unicode minus
      final expenseFlowPos = CurrencyFormatter.formatFlow(1250.0, isIncome: false);
      expect(expenseFlowPos.startsWith('\u2212'), isTrue);
    });

    test('Privacy mask is consistent across all formatting entrypoints', () {
      const expectedMask = '••••••• KES';
      expect(CurrencyFormatter.privacyMask, expectedMask);

      final testAmounts = [-1e12, -1250.0, -0.0, 0.0, 0.99, 1250.0, 1e12, double.nan, double.infinity];
      for (final amt in testAmounts) {
        expect(CurrencyFormatter.formatKES(amt, privacyMode: true), expectedMask);
        expect(CurrencyFormatter.formatRetail(amt, privacyMode: true), expectedMask);
        expect(CurrencyFormatter.formatCompact(amt, privacyMode: true), expectedMask);
        expect(CurrencyFormatter.formatFlow(amt, isIncome: true, privacyMode: true), expectedMask);
        expect(CurrencyFormatter.formatFlow(amt, isIncome: false, privacyMode: true), expectedMask);
      }

      // tryParseKES on privacyMask returns null
      expect(CurrencyFormatter.tryParseKES(expectedMask), isNull);
      expect(CurrencyFormatter.parseKES(expectedMask), 0.0);
    });
  });

  group('M2 Adversarial Stress Suite: KenyanDefaults Integrity & Collisions', () {
    test('Category IDs and names have zero collisions', () {
      final allCats = KenyanDefaults.allCategories;
      expect(allCats.length, 26);

      final idSet = <String>{};
      final nameSet = <String>{};
      for (final cat in allCats) {
        expect(idSet.add(cat.id), isTrue, reason: 'Duplicate category ID: ${cat.id}');
        expect(nameSet.add(cat.name), isTrue, reason: 'Duplicate category name: ${cat.name}');
      }
    });

    test('Subcategories have no intra-category duplicates and are non-empty', () {
      for (final cat in KenyanDefaults.allCategories) {
        expect(cat.subcategories.isNotEmpty, isTrue, reason: 'Empty subcategories in ${cat.id}');
        final subSet = <String>{};
        for (final sub in cat.subcategories) {
          expect(subSet.add(sub.toLowerCase()), isTrue,
              reason: 'Duplicate subcategory in ${cat.id}: $sub');
        }
      }
    });

    test('Category keywords map to valid category IDs without orphaned keys', () {
      final validCatIds = KenyanDefaults.allCategories.map((c) => c.id).toSet();
      for (final entry in KenyanDefaults.categoryKeywords.entries) {
        expect(validCatIds, contains(entry.key),
            reason: 'Keyword index has orphaned category ID: ${entry.key}');
        expect(entry.value.isNotEmpty, isTrue,
            reason: 'Category ${entry.key} has empty keyword list');
      }
    });

    test('Keyword resolver: longest match resolution resistance', () {
      // "Stima Sacco Dividend deposit" should resolve to sacco_dividends (longest match) rather than kplc_tokens ('stima')
      final saccoMatch = KenyanDefaults.findCategoryByKeyword('Stima Sacco Dividend deposit');
      expect(saccoMatch?.id, 'sacco_dividends');

      // "KPLC Stima tokens" should resolve to kplc_tokens
      final kplcMatch = KenyanDefaults.findCategoryByKeyword('KPLC Stima tokens');
      expect(kplcMatch?.id, 'kplc_tokens');

      // "Chama payout pool" vs "Monthly Chama contribution"
      final chamaPayout = KenyanDefaults.findCategoryByKeyword('Chama payout pool');
      expect(chamaPayout?.id, 'chama_payout');

      final chamaDues = KenyanDefaults.findCategoryByKeyword('Monthly Chama contribution');
      expect(chamaDues?.id, 'chama_table_banking');

      // "Rental income from tenant" vs "Paying house rent to landlord"
      final rentalInc = KenyanDefaults.findCategoryByKeyword('Rental income from tenant');
      expect(rentalInc?.id, 'rental_income');

      final rentExp = KenyanDefaults.findCategoryByKeyword('Paying house rent to landlord');
      expect(rentExp?.id, 'rent_housing');
    });

    test('Keyword resolver handles adversarial and boundary strings', () {
      expect(KenyanDefaults.findCategoryByKeyword(''), isNull);
      expect(KenyanDefaults.findCategoryByKeyword('   '), isNull);
      expect(KenyanDefaults.findCategoryByKeyword('!@#\$%^&*()'), isNull);
      expect(KenyanDefaults.findCategoryByKeyword('a' * 1000), isNull);
    });

    test('Default account IDs and properties verification', () {
      final accounts = KenyanDefaults.defaultAccounts;
      expect(accounts.length, 4);

      final accountIds = accounts.map((a) => a.id).toSet();
      expect(accountIds.length, 4, reason: 'Duplicate account IDs found');

      for (final acc in accounts) {
        expect(acc.currency, 'KES');
        expect(acc.balance, 0.0);
      }

      // M-Pesa overdraft limit verification
      final mpesa = accounts.firstWhere((a) => a.type == AccountType.mpesa);
      expect(mpesa.fulizaOverdraftLimit, 10000.0);
      expect(mpesa.availableBalance, 10000.0); // 0 balance + 10,000 limit

      // Bank, Cash, Sacco should have 0 overdraft limit
      final others = accounts.where((a) => a.type != AccountType.mpesa);
      for (final acc in others) {
        expect(acc.fulizaOverdraftLimit, 0.0);
        expect(acc.availableBalance, 0.0);
      }
    });
  });

  group('M2 Adversarial Stress Suite: Iteration 2 Hardening & Alignment', () {
    test('calculateNetWorth does not double-count M-Pesa Fuliza overdraft debts', () {
      final accounts = [
        Account(
          id: 'acc_mpesa',
          name: 'M-Pesa Primary',
          type: AccountType.mpesa,
          balance: -3000.0,
          fulizaOverdraftLimit: 10000.0,
          fulizaUsed: 3000.0,
        ),
        Account(
          id: 'acc_bank',
          name: 'Equity Bank',
          type: AccountType.bank,
          balance: 25000.0,
        ),
      ];

      final nw = FinancialCalculator.calculateNetWorth(accounts);
      expect(nw.totalAssets, 25000.0);
      // Debt must be exactly 3,000 KES (NOT 6,000 KES)
      expect(nw.totalDebts, 3000.0);
      expect(nw.netWorth, 22000.0);
    });

    test('Account.availableBalance correctly reports remaining borrowing headroom across negative and positive balances', () {
      // Overdrawn M-Pesa: balance -2,500, limit 5,000, used 2,500 -> remaining borrowing power = 2,500
      final overdrawnMpesa = Account(
        id: 'acc_mpesa_overdrawn',
        name: 'M-Pesa Overdrawn',
        type: AccountType.mpesa,
        balance: -2500.0,
        fulizaOverdraftLimit: 5000.0,
        fulizaUsed: 2500.0,
      );
      expect(overdrawnMpesa.availableBalance, 2500.0);

      // Deeply overdrawn M-Pesa: balance -6,000, limit 10,000, used 6,000 -> remaining borrowing power = 4,000
      final deeplyOverdrawn = Account(
        id: 'acc_mpesa_deep',
        name: 'M-Pesa Deep',
        type: AccountType.mpesa,
        balance: -6000.0,
        fulizaOverdraftLimit: 10000.0,
        fulizaUsed: 6000.0,
      );
      expect(deeplyOverdrawn.availableBalance, 4000.0);

      // Positive M-Pesa: balance 3,000, limit 10,000, used 0 -> available balance = 3,000 + 10,000 = 13,000
      final positiveMpesa = Account(
        id: 'acc_mpesa_pos',
        name: 'M-Pesa Positive',
        type: AccountType.mpesa,
        balance: 3000.0,
        fulizaOverdraftLimit: 10000.0,
        fulizaUsed: 0.0,
      );
      expect(positiveMpesa.availableBalance, 13000.0);

      // Non-M-Pesa Cash Account: balance 5,000 -> available balance = 5,000
      final cashAccount = Account(
        id: 'acc_cash',
        name: 'Cash',
        type: AccountType.cash,
        balance: 5000.0,
      );
      expect(cashAccount.availableBalance, 5000.0);
    });

    test('CurrencyFormatter.formatRetail handles non-finite inputs gracefully without throwing', () {
      expect(CurrencyFormatter.formatRetail(double.nan), 'Ksh NaN');
      expect(CurrencyFormatter.formatRetail(double.infinity), 'Ksh ∞');
      expect(CurrencyFormatter.formatRetail(-double.infinity), '−Ksh ∞');
      expect(CurrencyFormatter.formatRetail(double.infinity, isSigned: true), '+Ksh ∞');
    });

    test('FinancialCalculator.calculateCashFlow filters out non-finite transaction amounts', () {
      final txs = [
        Transaction(
          id: 'tx_normal_inc',
          accountId: 'acc1',
          type: TransactionType.income,
          amount: 50000.0,
          categoryId: 'salary_net_pay',
          date: DateTime.now(),
        ),
        Transaction(
          id: 'tx_toxic_nan',
          accountId: 'acc1',
          type: TransactionType.expense,
          amount: double.nan,
          categoryId: 'rent_housing',
          date: DateTime.now(),
        ),
        Transaction(
          id: 'tx_toxic_inf',
          accountId: 'acc1',
          type: TransactionType.income,
          amount: double.infinity,
          categoryId: 'business_hustle',
          date: DateTime.now(),
        ),
        Transaction(
          id: 'tx_normal_exp',
          accountId: 'acc1',
          type: TransactionType.expense,
          amount: 20000.0,
          categoryId: 'mama_mboga_groceries',
          date: DateTime.now(),
        ),
      ];

      final summary = FinancialCalculator.calculateCashFlow(txs);
      expect(summary.cashIn, 50000.0);
      expect(summary.cashOut, 20000.0);
      expect(summary.net, 30000.0);
      expect(summary.savingsRate, closeTo(0.60, 0.001));
    });

    test('FinancialCalculator.calculateSafeToSpend returns safe fallback on non-finite parameters', () {
      final safe1 = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: double.nan,
        spentToday: 500.0,
        daysRemainingInMonth: 10,
      );
      expect(safe1, SafeToSpend.zero);

      final safe2 = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 15000.0,
        spentToDate: double.infinity,
        spentToday: 500.0,
        daysRemainingInMonth: 10,
      );
      expect(safe2, SafeToSpend.zero);

      final safe3 = FinancialCalculator.calculateSafeToSpend(
        monthlyDiscretionaryBudget: 15000.0,
        spentToday: double.infinity,
        daysRemainingInMonth: 10,
      );
      expect(safe3, SafeToSpend.zero);
    });
  });
}
