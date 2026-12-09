import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/data/datasources/kenyan_defaults.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/category_model.dart';

void main() {
  group('Kenyan Defaults & Taxonomy Tests', () {
    test('Contains exactly 17 expense and 9 income categories', () {
      expect(KenyanDefaults.expenseCategories.length, 17);
      expect(KenyanDefaults.incomeCategories.length, 9);
      expect(KenyanDefaults.allCategories.length, 26);

      for (final cat in KenyanDefaults.expenseCategories) {
        expect(cat.type, CategoryType.expense);
        expect(cat.isKenyanDefault, isTrue);
      }

      for (final cat in KenyanDefaults.incomeCategories) {
        expect(cat.type, CategoryType.income);
        expect(cat.isKenyanDefault, isTrue);
      }
    });

    test('All category IDs are unique', () {
      final ids = KenyanDefaults.allCategories.map((c) => c.id).toSet();
      expect(ids.length, 26);
    });

    test('Key Kenyan economic expense categories are represented', () {
      final ids = KenyanDefaults.expenseCategories.map((c) => c.id).toSet();
      expect(ids, contains('rent_housing'));
      expect(ids, contains('kplc_tokens'));
      expect(ids, contains('water_sewerage'));
      expect(ids, contains('mama_mboga_groceries'));
      expect(ids, contains('nyama_choma_dining'));
      expect(ids, contains('matatu_transport_fuel'));
      expect(ids, contains('school_fees_education'));
      expect(ids, contains('chama_table_banking'));
      expect(ids, contains('airtime_internet'));
      expect(ids, contains('health_sha_medical'));
      expect(ids, contains('family_remittances'));
      expect(ids, contains('tithe_harambee_sadaka'));
      expect(ids, contains('loan_fuliza_repayment'));
    });

    test('Key Kenyan economic income categories are represented', () {
      final ids = KenyanDefaults.incomeCategories.map((c) => c.id).toSet();
      expect(ids, contains('salary_net_pay'));
      expect(ids, contains('business_hustle'));
      expect(ids, contains('sacco_dividends'));
      expect(ids, contains('chama_payout'));
      expect(ids, contains('mmf_investment_yield'));
      expect(ids, contains('remittances_family_gift'));
    });

    test('Pre-seeded default accounts match Kenyan financial pillars', () {
      final accounts = KenyanDefaults.defaultAccounts;
      expect(accounts.length, 4);

      final mpesa = accounts.firstWhere((a) => a.type == AccountType.mpesa);
      expect(mpesa.name, 'M-Pesa');
      expect(mpesa.fulizaOverdraftLimit, 10000.0);
      expect(mpesa.institution, 'Safaricom M-Pesa');

      final bank = accounts.firstWhere((a) => a.type == AccountType.bank);
      expect(bank.name, 'Equity Bank');

      final cash = accounts.firstWhere((a) => a.type == AccountType.cash);
      expect(cash.name, 'Cash in Wallet');

      final sacco = accounts.firstWhere((a) => a.type == AccountType.sacco);
      expect(sacco.name, 'Stima Sacco');

      // Free tier initial accounts
      expect(KenyanDefaults.initialFreeAccounts.length, 3);
    });

    test('Category keyword resolver successfully maps common transactions', () {
      final groceryMatch =
          KenyanDefaults.findCategoryByKeyword('Naivas Supermarket Greens');
      expect(groceryMatch?.id, 'mama_mboga_groceries');

      final kplcMatch =
          KenyanDefaults.findCategoryByKeyword('Paid 888880 for tokens');
      expect(kplcMatch?.id, 'kplc_tokens');

      final matatuMatch =
          KenyanDefaults.findCategoryByKeyword('Matatu fare to town');
      expect(matatuMatch?.id, 'matatu_transport_fuel');

      final saccoDividend =
          KenyanDefaults.findCategoryByKeyword('Stima Sacco Dividend deposit');
      expect(saccoDividend?.id, 'sacco_dividends');

      final unknown =
          KenyanDefaults.findCategoryByKeyword('Random Unmatched String');
      expect(unknown, isNull);
    });

    test('Category lookup fallback returns miscellaneous on unknown id', () {
      final cat = KenyanDefaults.getCategoryById('non_existent_category_id');
      expect(cat.id, 'miscellaneous');
    });
  });
}
