import 'package:intl/intl.dart';

/// Comprehensive Kenyan Shilling (KES) currency formatting and parsing utility.
abstract final class CurrencyFormatter {
  CurrencyFormatter._();

  /// Standard ISO 4217 Currency Code for Kenya.
  static const String formalPrefix = 'KES';

  /// Retail and colloquial prefix used in Kenyan commerce.
  static const String retailPrefix = 'Ksh';

  /// Mathematical Unicode minus glyph (U+2212).
  static const String unicodeMinus = '\u2212';

  /// Obfuscation mask for Matatu public transit privacy mode.
  static const String privacyMask = '••••••• KES';

  static final NumberFormat _twoDecimalFormat =
      NumberFormat('#,##0.00', 'en_US');
  static final NumberFormat _noDecimalFormat = NumberFormat('#,##0', 'en_US');

  /// Primary formatting method adhering to PROJECT.md interface contract.
  ///
  /// Examples:
  /// - `formatKES(1250.0)` -> `"KES 1,250.00"`
  /// - `formatKES(1250.0, showDecimals: false)` -> `"KES 1,250"`
  /// - `formatKES(45000.0, compact: true)` -> `"Ksh 45K"`
  /// - `formatKES(1250.0, isSigned: true)` -> `"+KES 1,250.00"`
  /// - `formatKES(-650.0)` -> `"−KES 650.00"`
  /// - `formatKES(1250.0, privacyMode: true)` -> `"••••••• KES"`
  static String formatKES(
    double amount, {
    bool showDecimals = true,
    bool compact = false,
    bool isSigned = false,
    bool privacyMode = false,
    String prefix = formalPrefix,
  }) {
    if (privacyMode) return privacyMask;

    if (compact) {
      return formatCompact(
        amount,
        prefix: prefix == formalPrefix ? retailPrefix : prefix,
        isSigned: isSigned,
      );
    }

    final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
    final bool isNegative = cleanAmount < 0.0;
    final double absVal = cleanAmount.abs();

    final String numberStr = showDecimals
        ? _twoDecimalFormat.format(absVal)
        : _noDecimalFormat.format(absVal);

    if (cleanAmount == 0.0) {
      return '$prefix $numberStr';
    }

    if (isNegative) {
      return '$unicodeMinus$prefix $numberStr';
    }

    if (isSigned) {
      return '+$prefix $numberStr';
    }

    return '$prefix $numberStr';
  }

  /// Formats in everyday Kenyan retail style (e.g. `Ksh 1,250` or `Ksh 1,250.50`).
  static String formatRetail(
    double amount, {
    bool showDecimals = false,
    bool isSigned = false,
    bool privacyMode = false,
  }) {
    if (privacyMode) return privacyMask;

    if (amount.isNaN) return '$retailPrefix NaN';
    if (amount.isInfinite) {
      final String sign = amount.isNegative
          ? unicodeMinus
          : (isSigned ? '+' : '');
      return '$sign$retailPrefix ∞';
    }

    final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
    final bool hasCents = (cleanAmount * 100).round() % 100 != 0;
    final bool shouldShowDecimals = showDecimals || hasCents;

    return formatKES(
      cleanAmount,
      showDecimals: shouldShowDecimals,
      compact: false,
      isSigned: isSigned,
      prefix: retailPrefix,
    );
  }

  /// Compact abbreviated formatting for charts and dashboard cards.
  ///
  /// Examples:
  /// - `850` -> `"Ksh 850"`
  /// - `4500` -> `"Ksh 4.5K"`
  /// - `45000` -> `"Ksh 45K"`
  /// - `850000` -> `"Ksh 850K"`
  /// - `1200000` -> `"Ksh 1.2M"`
  /// - `1500000000` -> `"Ksh 1.5B"`
  /// - `-45000` -> `"−Ksh 45K"`
  static String formatCompact(
    double amount, {
    String prefix = retailPrefix,
    bool isSigned = false,
    bool privacyMode = false,
  }) {
    if (privacyMode) return privacyMask;

    if (amount.isNaN) return '$prefix NaN';
    if (amount.isInfinite) {
      final String sign = amount.isNegative
          ? unicodeMinus
          : (isSigned ? '+' : '');
      return '$sign$prefix ∞';
    }

    final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
    final bool isNegative = cleanAmount < 0.0;
    final double absVal = cleanAmount.abs();

    String formattedNumber;

    if (absVal < 1000.0) {
      final bool hasCents = (absVal * 100).round() % 100 != 0;
      formattedNumber = hasCents
          ? _twoDecimalFormat.format(absVal)
          : _noDecimalFormat.format(absVal);
    } else if (absVal < 1000000.0) {
      final double inK = absVal / 1000.0;
      formattedNumber = _formatCompactUnit(inK, 'K');
    } else if (absVal < 1000000000.0) {
      final double inM = absVal / 1000000.0;
      formattedNumber = _formatCompactUnit(inM, 'M');
    } else {
      final double inB = absVal / 1000000000.0;
      formattedNumber = _formatCompactUnit(inB, 'B');
    }

    if (cleanAmount == 0.0) {
      return '$prefix $formattedNumber';
    }

    if (isNegative) {
      return '$unicodeMinus$prefix $formattedNumber';
    }

    if (isSigned) {
      return '+$prefix $formattedNumber';
    }

    return '$prefix $formattedNumber';
  }

  static String _formatCompactUnit(double val, String unit) {
    if (val >= 100.0) {
      return '${val.round()}$unit';
    }
    // For values < 100, show 1 decimal place if non-zero
    final double roundedOneDec = (val * 10).round() / 10.0;
    if (roundedOneDec == roundedOneDec.roundToDouble()) {
      return '${roundedOneDec.toInt()}$unit';
    }
    return '${roundedOneDec.toStringAsFixed(1)}$unit';
  }

  /// Explicit signed flow formatter for cash-in and cash-out ledgers.
  static String formatFlow(
    double amount, {
    required bool isIncome,
    bool showDecimals = true,
    bool privacyMode = false,
    String prefix = formalPrefix,
  }) {
    if (privacyMode) return privacyMask;
    final double absAmount = amount.abs();
    if (absAmount == 0.0) {
      return formatKES(0.0, showDecimals: showDecimals, prefix: prefix);
    }
    final double directedAmount = isIncome ? absAmount : -absAmount;
    return formatKES(
      directedAmount,
      showDecimals: showDecimals,
      isSigned: true,
      prefix: prefix,
    );
  }

  /// Safely parses arbitrary user input into a [double]. Returns `null` on failure.
  static double? tryParseKES(String? input) {
    if (input == null) return null;
    var sanitized = input.trim();
    if (sanitized.isEmpty || sanitized == privacyMask) return null;

    // Check for accounting parentheses before prefix: e.g. (1250.00) or (KES 1,250.00)
    bool isNegative = false;
    if (sanitized.startsWith('(') && sanitized.endsWith(')')) {
      isNegative = true;
      sanitized = sanitized.substring(1, sanitized.length - 1).trim();
    }

    // Check for unicode minus, ascii minus, or plus before prefix
    if (sanitized.startsWith(unicodeMinus) || sanitized.startsWith('-')) {
      isNegative = true;
      sanitized = sanitized.substring(1).trim();
    } else if (sanitized.startsWith('+')) {
      sanitized = sanitized.substring(1).trim();
    }

    // Remove any currency symbol variations and whitespace
    sanitized = sanitized
        .replaceAll(
          RegExp(r'^(KES|KSH|Ksh|kes|sh|SH)[\.\s]*', caseSensitive: false),
          '',
        )
        .trim();

    // Check for accounting parentheses after prefix: e.g. KES (1,250.00)
    if (sanitized.startsWith('(') && sanitized.endsWith(')')) {
      isNegative = true;
      sanitized = sanitized.substring(1, sanitized.length - 1).trim();
    }

    // In case the sign was after prefix or inside parentheses: e.g. "KES -1250" or "KES −1250"
    if (!isNegative &&
        (sanitized.startsWith(unicodeMinus) || sanitized.startsWith('-'))) {
      isNegative = true;
      sanitized = sanitized.substring(1).trim();
    } else if (sanitized.startsWith('+')) {
      sanitized = sanitized.substring(1).trim();
    }

    // Strip internal whitespace, non-breaking spaces, and commas
    sanitized = sanitized.replaceAll(RegExp(r'[\s\u00A0,]', multiLine: true), '');
    if (sanitized.isEmpty) return null;

    // Check if remaining characters form a valid, finite double
    final double? parsed = double.tryParse(sanitized);
    if (parsed == null || !parsed.isFinite) return null;

    final double result = isNegative ? -parsed.abs() : parsed;
    return result.abs() == 0.0 ? 0.0 : result;
  }

  /// Parses user input into a [double], falling back to [defaultValue] (0.0).
  static double parseKES(String input, {double defaultValue = 0.0}) {
    return tryParseKES(input) ?? defaultValue;
  }
}
