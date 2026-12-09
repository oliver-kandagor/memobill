import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/core/utils/currency_formatter.dart';

void main() {
  group('CurrencyFormatter Tests', () {
    test('Standard KES formatting adheres to CBK ISO style', () {
      expect(CurrencyFormatter.formatKES(1250.0), 'KES 1,250.00');
      expect(CurrencyFormatter.formatKES(0.0), 'KES 0.00');
      expect(CurrencyFormatter.formatKES(-0.0), 'KES 0.00');
      expect(
          CurrencyFormatter.formatKES(1250.0, showDecimals: false), 'KES 1,250');
      expect(
          CurrencyFormatter.formatKES(0.0, showDecimals: false), 'KES 0');
    });

    test('Retail Ksh formatting formats without unnecessary trailing decimals',
        () {
      expect(CurrencyFormatter.formatRetail(1250.0), 'Ksh 1,250');
      expect(CurrencyFormatter.formatRetail(1250.50), 'Ksh 1,250.50');
      expect(CurrencyFormatter.formatRetail(0.0), 'Ksh 0');
    });

    test('Signed flow outputs Unicode minus and plus markers correctly', () {
      expect(CurrencyFormatter.formatKES(45000.0, isSigned: true),
          '+KES 45,000.00');
      expect(CurrencyFormatter.formatKES(-650.0), '−KES 650.00');
      expect(CurrencyFormatter.formatKES(-650.0, showDecimals: false),
          '−KES 650');
      expect(CurrencyFormatter.formatKES(0.0, isSigned: true), 'KES 0.00');

      expect(CurrencyFormatter.formatFlow(45000.0, isIncome: true),
          '+KES 45,000.00');
      expect(
          CurrencyFormatter.formatFlow(650.0, isIncome: false), '−KES 650.00');
      expect(CurrencyFormatter.formatFlow(0.0, isIncome: false), 'KES 0.00');
    });

    test('Compact notation scales accurately across K, M, B tiers', () {
      expect(CurrencyFormatter.formatCompact(850.0), 'Ksh 850');
      expect(CurrencyFormatter.formatCompact(4500.0), 'Ksh 4.5K');
      expect(CurrencyFormatter.formatCompact(45000.0), 'Ksh 45K');
      expect(CurrencyFormatter.formatCompact(850000.0), 'Ksh 850K');
      expect(CurrencyFormatter.formatCompact(1200000.0), 'Ksh 1.2M');
      expect(CurrencyFormatter.formatCompact(15800000.0), 'Ksh 15.8M');
      expect(CurrencyFormatter.formatCompact(1500000000.0), 'Ksh 1.5B');
      expect(CurrencyFormatter.formatCompact(-45000.0), '−Ksh 45K');
    });

    test('Privacy mode masks all output with privacy mask', () {
      expect(
          CurrencyFormatter.formatKES(1250.0, privacyMode: true), '••••••• KES');
      expect(CurrencyFormatter.formatRetail(1250.0, privacyMode: true),
          '••••••• KES');
      expect(CurrencyFormatter.formatCompact(45000.0, privacyMode: true),
          '••••••• KES');
      expect(
          CurrencyFormatter.formatFlow(500.0,
              isIncome: true, privacyMode: true),
          '••••••• KES');
    });

    test('Resilient parsing handles diverse Kenyan formats safely', () {
      expect(CurrencyFormatter.parseKES('1250.50'), 1250.50);
      expect(CurrencyFormatter.parseKES('1,250.50'), 1250.50);
      expect(CurrencyFormatter.parseKES('KES 1,250.00'), 1250.0);
      expect(CurrencyFormatter.parseKES('Ksh 1,250'), 1250.0);
      expect(CurrencyFormatter.parseKES('+KES 45,000.00'), 45000.0);
      expect(CurrencyFormatter.parseKES('−KES 650.00'), -650.0);
      expect(CurrencyFormatter.parseKES('-650.00'), -650.0);
      expect(CurrencyFormatter.parseKES('(1,250.00)'), -1250.0);
      expect(CurrencyFormatter.parseKES('invalid'), 0.0);
      expect(CurrencyFormatter.parseKES('••••••• KES'), 0.0);
      expect(CurrencyFormatter.tryParseKES('invalid'), isNull);
      expect(CurrencyFormatter.tryParseKES(null), isNull);
    });
  });
}
