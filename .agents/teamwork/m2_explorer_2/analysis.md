# Milestone 2 Analysis: Kenyan Localization Engine & Pre-seeded Defaults

**Author**: M2 Explorer 2  
**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models  
**Status**: Completed & Ready for Implementation  
**Target File Outputs**:  
- `lib/core/utils/currency_formatter.dart`  
- `lib/data/datasources/kenyan_defaults.dart`  
- `test/unit/currency_formatter_test.dart`  
- `test/unit/kenyan_categories_test.dart`

---

## 1. Executive Summary

Milestone 2 establishes the core financial domain and localization mechanisms of Memobill. While generic expense tracking applications rely on arbitrary currency symbols and North American budgeting taxonomies, Memobill is architected specifically for the Kenyan economic reality:
1. **Kenyan Shilling Representation**: Formal CBK ISO standards (`KES 1,250.00`), everyday retail formats (`Ksh 1,250`), signed cash flow semantics (`+KES 45,000.00` / `−KES 650.00` with Unicode minus `\u2212`), high-density compact notation (`Ksh 1.2M`, `Ksh 45K`), and Matatu commuter privacy mode (`••••••• KES`).
2. **Resilient Parsing**: A fault-tolerant `parseKES` utility that parses human and formatted input across varying Kenyan currency prefixes, thousand commas, Unicode minuses, and trailing spaces into sanitized `double` values.
3. **Tailored Taxonomy**: Pre-seeded catalog of **17 expense categories** (Rent, KPLC Electricity Tokens, Mama Mboga & Groceries, Nyama Choma, Matatu Fare/Fuel, Chama & Table Banking Dues, etc.) and **9 income categories** (Salary, Hustle/Side Gig, Sacco Dividends, Chama Payout, MMF Yield, etc.) with subcategories and keyword search indexing.
4. **Kenyan Account Primitives**: Pre-seeded default accounts for Kenya's primary financial channels: **M-Pesa** (featuring continuous Fuliza overdraft limit tracking), **Equity/KCB Bank**, **Cash in Wallet**, and **Stima Sacco**.

---

## 2. Kenyan Currency Formatting Engine (`CurrencyFormatter`)

### 2.1 Currency Formatting Rules & Standards

| Mode | Format Pattern | Example | Usage Context |
|------|----------------|---------|---------------|
| **Formal KES (Default)** | `KES #,##0.00` | `KES 1,250.00` | Bank statements, transaction details, account balances, formal audit sheets |
| **Formal No-Decimals** | `KES #,##0` | `KES 1,250` | Integer summary cards, whole-number balance headers |
| **Retail / Everyday** | `Ksh #,##0[.00]` | `Ksh 1,250` or `Ksh 1,250.50` | In-store receipts, daily expense chips, list tiles |
| **Signed Flow (Income)** | `+KES #,##0.00` | `+KES 45,000.00` | Cash inflow lists, salary/dividend receipts |
| **Signed Flow (Expense)**| `−KES #,##0.00` | `−KES 650.00` | Cash outflow lists, bill payments (Unicode `\u2212`, never hyphen `-`) |
| **Compact Metric** | `Ksh #.#K / M / B` | `Ksh 45K`, `Ksh 1.2M`, `Ksh 1.5B`| Analytics bar charts, pie legends, summary dashboard chips |
| **Matatu Privacy Mode** | `••••••• KES` | `••••••• KES` | Public transit (Matatu) view; masks balances against shoulder-surfing |

### 2.2 Critical Invariants & Edge Cases

1. **Zero Handling**: Zero is strictly unsigned: `0.0` formats as `KES 0.00` or `Ksh 0`. Never output `−KES 0.00` or `+KES 0.00`.
2. **Negative Zero Prevention**: Floating-point `-0.0` is normalized to positive `0.0` before any sign evaluation.
3. **Unicode Minus Glyphs**: All negative numbers use standard mathematical Unicode minus `\u2212` (`−`), which aligns with uppercase numeral x-height, rather than the short typewriter hyphen-minus `\u002D` (`-`).
4. **Sign Placement**: The sign directly precedes the currency code without intervening whitespace: `+KES 1,250.00` and `−KES 1,250.00`.
5. **Compact Threshold Boundaries**:
   - `|amount| < 1,000`: Format as regular retail (`Ksh 850` or `Ksh 850.50`).
   - Boundary `999.99`: Stays within `< 1,000` tier (`Ksh 999.99` or rounded `Ksh 1,000`); never produces `Ksh 0.9K` or `Ksh 1K`.
   - `1,000 <= |amount| < 1,000,000`: Append `K`. Format as integer if whole (`Ksh 45K`), or 1 decimal if fractional (`Ksh 4.5K`). If `>= 100K`, round to integer (`Ksh 850K`).
   - `1,000,000 <= |amount| < 1,000,000,000`: Append `M` (`Ksh 1.2M`, `Ksh 15.8M`, `Ksh 250M`).
   - `|amount| >= 1,000,000,000`: Append `B` (`Ksh 1.5B`, `Ksh 12.4B`).
6. **Privacy Masking**: When `privacyMode == true`, immediately return `••••••• KES` regardless of amount, sign, or compact flags.
7. **Robust Input Parsing**:
   - Handles prefixes `KES`, `Ksh`, `KSH`, `kes`, `sh`.
   - Strips thousands commas `,`, spaces, and non-breaking spaces `\u00A0`.
   - Recognizes both Unicode minus `\u2212`, ASCII `-`, and accounting parentheses `(1,250.00)`.
   - Safely returns `null` on empty or invalid input in `tryParseKES` and fallback `defaultValue` (0.0) in `parseKES`.

---

### 2.3 Proposed Implementation: `CurrencyFormatter`

```dart
// lib/core/utils/currency_formatter.dart

import 'dart:math';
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

  static final NumberFormat _twoDecimalFormat = NumberFormat('#,##0.00', 'en_US');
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

    final double cleanAmount = amount.abs() == 0.0 ? 0.0 : amount;
    final bool isNegative = cleanAmount < 0.0;
    final double absVal = cleanAmount.abs();

    String formattedNumber;

    if (absVal < 1000.0) {
      final bool hasCents = (absVal * 100).round() % 100 != 0;
      formattedNumber = hasCents ? _twoDecimalFormat.format(absVal) : _noDecimalFormat.format(absVal);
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

    // Check for accounting parentheses: (1250.00) -> -1250.00
    bool isNegative = false;
    if (sanitized.startsWith('(') && sanitized.endsWith(')')) {
      isNegative = true;
      sanitized = sanitized.substring(1, sanitized.length - 1).trim();
    }

    // Check for unicode minus or ascii minus
    if (sanitized.startsWith(unicodeMinus) || sanitized.startsWith('-')) {
      isNegative = true;
      sanitized = sanitized.substring(1).trim();
    } else if (sanitized.startsWith('+')) {
      sanitized = sanitized.substring(1).trim();
    }

    // Remove any currency symbol variations and whitespace
    sanitized = sanitized
        .replaceAll(RegExp(r'^(KES|KSH|Ksh|kes|sh|SH)[\.\s]*', caseSensitive: false), '')
        .replaceAll(RegExp(r'[\s\u00A0,]', multiLine: true), '');

    // Check if remaining characters form a valid double
    final double? parsed = double.tryParse(sanitized);
    if (parsed == null) return null;

    final double result = isNegative ? -parsed.abs() : parsed;
    return result.abs() == 0.0 ? 0.0 : result;
  }

  /// Parses user input into a [double], falling back to [defaultValue] (0.0).
  static double parseKES(String input, {double defaultValue = 0.0}) {
    return tryParseKES(input) ?? defaultValue;
  }
}
```

---

## 3. Kenyan Defaults Engine (`KenyanDefaults`)

### 3.1 17 Pre-seeded Kenyan Expense Categories

Every expense category is specifically adapted to urban and rural Kenyan households:

| # | Category ID | Display Name | Icon | Hex Color | Core Subcategories | Auto-Categorization Keywords |
|---|-------------|--------------|------|-----------|--------------------|------------------------------|
| 1 | `rent_housing` | **Rent / Housing** | `home` | `#1E293B` | House Rent, Mortgage Payment, Service Charge, Home Repairs | `rent, landlord, caretaker, mortgage, service charge, house, plumber` |
| 2 | `kplc_tokens` | **KPLC Electricity Tokens** | `bolt` | `#F59E0B` | Prepaid Tokens, Postpaid Meter Bill, Solar Maintenance | `kplc, tokens, electricity, stima, power, 888880, 888888` |
| 3 | `water_sewerage` | **Water & Sewerage** | `water_drop` | `#0284C7` | Nairobi Water/County Bill, Water Bowser, Drinking Water, Sewage | `water, maji, nairobi water, bowser, refill, sewerage, meter` |
| 4 | `mama_mboga_groceries` | **Mama Mboga & Groceries** | `shopping_basket` | `#10B981` | Mama Mboga Greens, Butchery/Meat, Supermarkets (Naivas/Carrefour/Quickmart), Wholesale Produce | `mama mboga, groceries, naivas, quickmart, carrefour, sukuma, meat, butchery, supermarket, vegetables` |
| 5 | `nyama_choma_dining` | **Nyama Choma & Dining** | `restaurant` | `#EA580C` | Nyama Choma Grill, Restaurants, Cafes (Java/Artcaffe), Kibanda Lunch, Social Drinks | `nyama choma, choma, java, artcaffe, kibanda, kfc, restaurant, lunch, dinner, drinks, bar` |
| 6 | `matatu_transport_fuel` | **Matatu & Transport / Fuel**| `directions_bus`| `#6366F1` | Matatu Fare, Petrol/Diesel Fuel, Uber/Bolt/Little, Boda Boda Fare, Expressway Toll | `matatu, fare, uber, bolt, little, fuel, petrol, diesel, total, shell, expressway, toll, boda, bus` |
| 7 | `school_fees_education` | **School Fees & Education** | `school` | `#8B5CF6` | Term School Fees, Uniforms/Shoes, Textbooks/Stationery, School Bus, College/HELB | `school fees, tuition, term, uniform, textbooks, exam, college, university, helb` |
| 8 | `chama_table_banking` | **Chama & Table Banking Dues**| `groups` | `#0D9488` | Monthly Chama Contribution, Merry-go-round Pool, Table Banking Loan Repayment, Welfare Fund | `chama, table banking, merry-go-round, welfare, contribution, dues, group savings` |
| 9 | `airtime_internet` | **Airtime & Internet** | `wifi` | `#06B6D4` | Safaricom Airtime, Airtel Airtime, Mobile Data Bundles, Home Fiber (Safaricom/Zuku/Faiba) | `airtime, bundles, safaricom, airtel, wifi, home fiber, zuku, faiba, internet, data` |
| 10| `health_sha_medical` | **Health / SHA / Medical** | `health_and_safety` | `#EF4444` | SHA/NHIF Monthly Premium, Chemist/Pharmacy, Doctor Consult, Dental/Optical, Insurance | `sha, nhif, hospital, clinic, pharmacy, chemist, medicine, doctor, consultation, teeth` |
| 11| `family_remittances` | **Family Support & Remittances**| `volunteer_activism`| `#F43F5E` | Parents Upcountry (Ushago), Sibling Upkeep/Schooling, Emergency Support, Care Packages | `send money, family, parents, upcountry, ushago, remittance, support, sister, brother, mum, dad` |
| 12| `tithe_harambee_sadaka`| **Tithe & Harambee / Sadaka** | `church` | `#D97706` | Church Tithe, Sadaka/Offering, Medical Harambee, Funeral/Bereavement Support, Wedding Dues | `tithe, offering, sadaka, church, mosque, harambee, fundraiser, contribution, condolence` |
| 13| `shopping_apparel` | **Shopping & Apparel** | `checkroom` | `#EC4899` | Clothes & Mitumba, Shoes & Footwear, Bags/Accessories, Electronics, Home Decor | `shopping, clothes, mitumba, shoes, apparel, outfit, boutique, accessories` |
| 14| `entertainment` | **Entertainment** | `sports_esports` | `#A855F7` | Netflix/Showmax/Spotify, DStv/GOtv Subscriptions, Cinema, Concerts & Events, Gaming | `entertainment, netflix, showmax, spotify, dstv, gotv, movies, concert, event, gaming` |
| 15| `personal_care` | **Personal Care** | `spa` | `#14B8A6` | Salon & Hairdressing, Kinyozi/Barber, Cosmetics & Skincare, Toiletries, Gym/Fitness | `salon, kinyozi, barber, haircut, cosmetics, toiletries, gym, spa, grooming` |
| 16| `loan_fuliza_repayment` | **Loan / Fuliza Repayment** | `receipt_long` | `#DC2626` | Fuliza Payoff, Hustler Fund Repayment, M-Shwari/Tala/Branch, Bank Loan EMI | `fuliza, hustler fund, loan, tala, branch, m-shwari, repayment, debt, interest, emi` |
| 17| `miscellaneous` | **Miscellaneous** | `category` | `#94A3B8` | Unplanned Expenses, Tips & Gratitude, Government/Registry Fees, General Miscellaneous | `misc, other, miscellaneous, tip, general, emergency` |

---

### 3.2 9 Pre-seeded Kenyan Income Categories

| # | Category ID | Display Name | Icon | Hex Color | Core Subcategories | Auto-Categorization Keywords |
|---|-------------|--------------|------|-----------|--------------------|------------------------------|
| 1 | `salary_net_pay` | **Salary / Net Pay** | `payments` | `#16A34A` | Net Monthly Salary, Performance Bonus, Overtime Pay, Commuter/Per Diem Allowance | `salary, net pay, payroll, wages, bonus, allowance, employment` |
| 2 | `business_hustle` | **Business / Hustle / Side Gig** | `storefront` | `#059669` | Retail/Shop Sales, Agribusiness/Produce, Boda/Fleet Revenue, Wholesale, E-commerce | `business, hustle, side gig, biashara, shop, sales, farming, produce, trade` |
| 3 | `sacco_dividends` | **Sacco Dividends / Interest** | `trending_up` | `#0D9488` | Sacco Interest on Deposits, Sacco Share Dividends, NSE Dividends, Cooperative Rebates | `sacco dividend, dividends, rebates, interest on deposits, shares, stima, harambee` |
| 4 | `chama_payout` | **Chama Payout** | `group_work` | `#7C3AED` | Merry-go-round Lump Sum Pool, Chama Annual Dividend, Table Banking Interest | `chama payout, merry-go-round, pool payout, chama dividend, merry go round` |
| 5 | `remittances_family_gift`| **Remittances / Family Gift** | `redeem` | `#2563EB` | Diaspora Remittance (Wave/WorldRemit/Western Union), Family Gift, Pocket Money Upkeep | `remittance, diaspora, wave, worldremit, western union, gift, family support, upkeep` |
| 6 | `mmf_investment_yield` | **MMF & Investment Yield** | `savings` | `#0891B2` | Money Market Fund (MMF) Monthly Yield, Treasury Bills, Treasury Bond Coupons, Fixed Deposit | `mmf, yield, money market, treasury bills, t-bills, bonds, coupon, interest, cic, sanlam, britam` |
| 7 | `rental_income` | **Rental Income** | `apartment` | `#4F46E5` | Residential Units, Bedsitter/Apartments, Commercial Stalls, Land Lease Payments | `rental income, rent received, tenant, apartment, bedsitter, stall, lease` |
| 8 | `freelance_consulting` | **Freelance / Consulting** | `laptop_mac` | `#6366F1` | Tech/Software Consulting, Design/Writing, Professional Advisory, Short-term Contracts | `freelance, consulting, contract, advisory, client payment, gig, upwork, fiverr` |
| 9 | `other_income` | **Other Income** | `add_circle_outline` | `#475569` | Travel/Per Diem Claims, Deposit Refunds, Tax Refund (KRA), One-off Grants, Cash Gifts | `other income, cash, refund, claim, grant, reimbursement, kra, deposit return` |

---

### 3.3 4 Pre-seeded Kenyan Accounts

The 4 pre-seeded accounts capture the core pillars of Kenyan financial life:

1. **M-Pesa (Mobile Money Wallet with Fuliza Overdraft Tracking)**:
   - ID: `account_mpesa_default`
   - Name: `M-Pesa`
   - Type: `AccountType.mpesa`
   - Balance: `0.0` (starts at zero, supports negative balance down to `-fulizaOverdraftLimit`)
   - Currency: `KES`
   - Institution: `Safaricom M-Pesa`
   - Account Number Mask: `+254 7•• ••• •••`
   - Fuliza Overdraft Limit: `10000.0`
   - Fuliza Used: `0.0`
   - Color: `#00A651` (Safaricom Green)
   - Icon: `phone_android`
2. **Equity Bank (Commercial Bank Account)**:
   - ID: `account_bank_default`
   - Name: `Equity Bank`
   - Type: `AccountType.bank`
   - Balance: `0.0`
   - Currency: `KES`
   - Institution: `Equity Bank Kenya`
   - Account Number Mask: `•••• 4321`
   - Fuliza Overdraft Limit: `0.0`, Fuliza Used: `0.0`
   - Color: `#A8201A` (Equity Maroon)
   - Icon: `account_balance`
3. **Cash in Wallet (Physical Kenyan Currency)**:
   - ID: `account_cash_default`
   - Name: `Cash in Wallet`
   - Type: `AccountType.cash`
   - Balance: `0.0`
   - Currency: `KES`
   - Institution: `null`
   - Account Number Mask: `null`
   - Fuliza Overdraft Limit: `0.0`, Fuliza Used: `0.0`
   - Color: `#16A34A` (Cash Green)
   - Icon: `payments`
4. **Stima Sacco (Cooperative Savings & Dividends)**:
   - ID: `account_sacco_default`
   - Name: `Stima Sacco`
   - Type: `AccountType.sacco`
   - Balance: `0.0`
   - Currency: `KES`
   - Institution: `Stima DT Sacco`
   - Account Number Mask: `•••• 8765`
   - Fuliza Overdraft Limit: `0.0`, Fuliza Used: `0.0`
   - Color: `#0D9488` (Sacco Teal)
   - Icon: `shield`

*Note on Free Tier Quota*: Free users have a quota of 3 active accounts. The initial free onboarding seeds the top 3 accounts (M-Pesa, Equity Bank, Cash in Wallet), while Stima Sacco provides immediate demonstration of the Pro account upgrade gate or is pre-seeded in the mock repository.

---

### 3.4 Proposed Implementation: `KenyanDefaults`

```dart
// lib/data/datasources/kenyan_defaults.dart

import '../models/account_model.dart';
import '../models/category_model.dart';

/// Pre-seeded Kenyan category taxonomy, default accounts, and financial institution presets.
abstract final class KenyanDefaults {
  KenyanDefaults._();

  // --- 17 Pre-seeded Expense Categories ---
  static const List<Category> expenseCategories = [
    Category(
      id: 'rent_housing',
      name: 'Rent / Housing',
      type: CategoryType.expense,
      iconName: 'home',
      colorHex: '#1E293B',
      isKenyanDefault: true,
    ),
    Category(
      id: 'kplc_tokens',
      name: 'KPLC Electricity Tokens',
      type: CategoryType.expense,
      iconName: 'bolt',
      colorHex: '#F59E0B',
      isKenyanDefault: true,
    ),
    Category(
      id: 'water_sewerage',
      name: 'Water & Sewerage',
      type: CategoryType.expense,
      iconName: 'water_drop',
      colorHex: '#0284C7',
      isKenyanDefault: true,
    ),
    Category(
      id: 'mama_mboga_groceries',
      name: 'Mama Mboga & Groceries',
      type: CategoryType.expense,
      iconName: 'shopping_basket',
      colorHex: '#10B981',
      isKenyanDefault: true,
    ),
    Category(
      id: 'nyama_choma_dining',
      name: 'Nyama Choma & Dining',
      type: CategoryType.expense,
      iconName: 'restaurant',
      colorHex: '#EA580C',
      isKenyanDefault: true,
    ),
    Category(
      id: 'matatu_transport_fuel',
      name: 'Matatu & Transport / Fuel',
      type: CategoryType.expense,
      iconName: 'directions_bus',
      colorHex: '#6366F1',
      isKenyanDefault: true,
    ),
    Category(
      id: 'school_fees_education',
      name: 'School Fees & Education',
      type: CategoryType.expense,
      iconName: 'school',
      colorHex: '#8B5CF6',
      isKenyanDefault: true,
    ),
    Category(
      id: 'chama_table_banking',
      name: 'Chama & Table Banking Dues',
      type: CategoryType.expense,
      iconName: 'groups',
      colorHex: '#0D9488',
      isKenyanDefault: true,
    ),
    Category(
      id: 'airtime_internet',
      name: 'Airtime & Internet',
      type: CategoryType.expense,
      iconName: 'wifi',
      colorHex: '#06B6D4',
      isKenyanDefault: true,
    ),
    Category(
      id: 'health_sha_medical',
      name: 'Health / SHA / Medical',
      type: CategoryType.expense,
      iconName: 'health_and_safety',
      colorHex: '#EF4444',
      isKenyanDefault: true,
    ),
    Category(
      id: 'family_remittances',
      name: 'Family Support & Remittances',
      type: CategoryType.expense,
      iconName: 'volunteer_activism',
      colorHex: '#F43F5E',
      isKenyanDefault: true,
    ),
    Category(
      id: 'tithe_harambee_sadaka',
      name: 'Tithe & Harambee / Sadaka',
      type: CategoryType.expense,
      iconName: 'church',
      colorHex: '#D97706',
      isKenyanDefault: true,
    ),
    Category(
      id: 'shopping_apparel',
      name: 'Shopping & Apparel',
      type: CategoryType.expense,
      iconName: 'checkroom',
      colorHex: '#EC4899',
      isKenyanDefault: true,
    ),
    Category(
      id: 'entertainment',
      name: 'Entertainment',
      type: CategoryType.expense,
      iconName: 'sports_esports',
      colorHex: '#A855F7',
      isKenyanDefault: true,
    ),
    Category(
      id: 'personal_care',
      name: 'Personal Care',
      type: CategoryType.expense,
      iconName: 'spa',
      colorHex: '#14B8A6',
      isKenyanDefault: true,
    ),
    Category(
      id: 'loan_fuliza_repayment',
      name: 'Loan / Fuliza Repayment',
      type: CategoryType.expense,
      iconName: 'receipt_long',
      colorHex: '#DC2626',
      isKenyanDefault: true,
    ),
    Category(
      id: 'miscellaneous',
      name: 'Miscellaneous',
      type: CategoryType.expense,
      iconName: 'category',
      colorHex: '#94A3B8',
      isKenyanDefault: true,
    ),
  ];

  // --- 9 Pre-seeded Income Categories ---
  static const List<Category> incomeCategories = [
    Category(
      id: 'salary_net_pay',
      name: 'Salary / Net Pay',
      type: CategoryType.income,
      iconName: 'payments',
      colorHex: '#16A34A',
      isKenyanDefault: true,
    ),
    Category(
      id: 'business_hustle',
      name: 'Business / Hustle / Side Gig',
      type: CategoryType.income,
      iconName: 'storefront',
      colorHex: '#059669',
      isKenyanDefault: true,
    ),
    Category(
      id: 'sacco_dividends',
      name: 'Sacco Dividends / Interest',
      type: CategoryType.income,
      iconName: 'trending_up',
      colorHex: '#0D9488',
      isKenyanDefault: true,
    ),
    Category(
      id: 'chama_payout',
      name: 'Chama Payout',
      type: CategoryType.income,
      iconName: 'group_work',
      colorHex: '#7C3AED',
      isKenyanDefault: true,
    ),
    Category(
      id: 'remittances_family_gift',
      name: 'Remittances / Family Gift',
      type: CategoryType.income,
      iconName: 'redeem',
      colorHex: '#2563EB',
      isKenyanDefault: true,
    ),
    Category(
      id: 'mmf_investment_yield',
      name: 'MMF & Investment Yield',
      type: CategoryType.income,
      iconName: 'savings',
      colorHex: '#0891B2',
      isKenyanDefault: true,
    ),
    Category(
      id: 'rental_income',
      name: 'Rental Income',
      type: CategoryType.income,
      iconName: 'apartment',
      colorHex: '#4F46E5',
      isKenyanDefault: true,
    ),
    Category(
      id: 'freelance_consulting',
      name: 'Freelance / Consulting',
      type: CategoryType.income,
      iconName: 'laptop_mac',
      colorHex: '#6366F1',
      isKenyanDefault: true,
    ),
    Category(
      id: 'other_income',
      name: 'Other Income',
      type: CategoryType.income,
      iconName: 'add_circle_outline',
      colorHex: '#475569',
      isKenyanDefault: true,
    ),
  ];

  /// Combined catalog of all 26 default categories.
  static List<Category> get allCategories => [
        ...expenseCategories,
        ...incomeCategories,
      ];

  // --- 4 Pre-seeded Default Accounts ---
  static List<Account> get defaultAccounts => [
        const Account(
          id: 'account_mpesa_default',
          name: 'M-Pesa',
          type: AccountType.mpesa,
          balance: 0.0,
          currency: 'KES',
          institution: 'Safaricom M-Pesa',
          accountNumberMask: '+254 7•• ••• •••',
          fulizaOverdraftLimit: 10000.0,
          fulizaUsed: 0.0,
          colorHex: '#00A651',
          iconName: 'phone_android',
        ),
        const Account(
          id: 'account_bank_default',
          name: 'Equity Bank',
          type: AccountType.bank,
          balance: 0.0,
          currency: 'KES',
          institution: 'Equity Bank Kenya',
          accountNumberMask: '•••• 4321',
          fulizaOverdraftLimit: 0.0,
          fulizaUsed: 0.0,
          colorHex: '#A8201A',
          iconName: 'account_balance',
        ),
        const Account(
          id: 'account_cash_default',
          name: 'Cash in Wallet',
          type: AccountType.cash,
          balance: 0.0,
          currency: 'KES',
          institution: null,
          accountNumberMask: null,
          fulizaOverdraftLimit: 0.0,
          fulizaUsed: 0.0,
          colorHex: '#16A34A',
          iconName: 'payments',
        ),
        const Account(
          id: 'account_sacco_default',
          name: 'Stima Sacco',
          type: AccountType.sacco,
          balance: 0.0,
          currency: 'KES',
          institution: 'Stima DT Sacco',
          accountNumberMask: '•••• 8765',
          fulizaOverdraftLimit: 0.0,
          fulizaUsed: 0.0,
          colorHex: '#0D9488',
          iconName: 'shield',
        ),
      ];

  /// Top 3 initial accounts seeded on Free Tier to respect the 3-account limit.
  static List<Account> get initialFreeAccounts => defaultAccounts.take(3).toList();

  // --- Subcategory Metadata Map ---
  static const Map<String, List<String>> categorySubcategories = {
    'rent_housing': ['House Rent', 'Mortgage Payment', 'Estate Service Charge', 'Home Repairs'],
    'kplc_tokens': ['Prepaid Tokens', 'Postpaid Meter Bill', 'Solar Maintenance'],
    'water_sewerage': ['Nairobi Water / County Bill', 'Water Bowser / Truck', 'Drinking Water Refill', 'Sewage Fee'],
    'mama_mboga_groceries': ['Mama Mboga Greens', 'Butchery / Meat', 'Supermarket (Naivas/Carrefour)', 'Wholesale Produce'],
    'nyama_choma_dining': ['Nyama Choma & Grill', 'Restaurants & Fast Food', 'Cafes (Java / Artcaffe)', 'Kibanda Lunch', 'Drinks & Socializing'],
    'matatu_transport_fuel': ['Matatu Fare', 'Fuel (Petrol / Diesel)', 'Uber / Bolt / Little Cab', 'Boda Boda Fare', 'Parking & Expressway Toll'],
    'school_fees_education': ['Term School Fees', 'Uniforms & Shoes', 'Textbooks & Stationery', 'School Lunch & Bus', 'College / University Tuition'],
    'chama_table_banking': ['Monthly Chama Contribution', 'Merry-go-round Pool', 'Table Banking Loan Repayment', 'Welfare Group Fund'],
    'airtime_internet': ['Safaricom Airtime', 'Airtel Airtime', 'Mobile Data Bundles', 'Home Fiber WiFi (Safaricom / Zuku / Faiba)'],
    'health_sha_medical': ['SHA / NHIF Monthly Premium', 'Chemist & Pharmacy', 'Doctor & Clinic Consultation', 'Dental & Optical Care', 'Private Medical Insurance'],
    'family_remittances': ['Parents Upcountry (Ushago)', 'Sibling Upkeep & Education', 'Emergency Family Support', 'Care Packages'],
    'tithe_harambee_sadaka': ['Church Tithe', 'Sadaka / Sunday Offering', 'Medical Harambee', 'Bereavement / Funeral Support', 'Wedding Contribution'],
    'shopping_apparel': ['Clothes & Mitumba', 'Shoes & Footwear', 'Bags & Accessories', 'Electronics & Gadgets', 'Home Furnishings'],
    'entertainment': ['Netflix / Showmax / Spotify', 'DStv / GOtv Subscription', 'Cinema & Movies', 'Concerts & Events', 'Gaming & Hobbies'],
    'personal_care': ['Salon & Hairdressing', 'Kinyozi / Barber Haircut', 'Cosmetics & Skincare', 'Toiletries & Hygiene', 'Gym & Fitness'],
    'loan_fuliza_repayment': ['Fuliza Overdraft Payoff', 'Hustler Fund Repayment', 'M-Shwari / Tala / Branch Loan', 'Bank Loan EMI'],
    'miscellaneous': ['Unplanned Expenses', 'Tips & Gratitude', 'Government & Registry Fees', 'General Miscellaneous'],
    'salary_net_pay': ['Net Monthly Salary', 'Performance Bonus', 'Overtime Pay', 'Commuter & Per Diem Allowance'],
    'business_hustle': ['Retail / Shop Sales', 'Agribusiness & Farm Produce', 'Boda / Matatu Fleet Revenue', 'Wholesale Trade', 'E-commerce Sales'],
    'sacco_dividends': ['Sacco Interest on Deposits', 'Sacco Share Dividends', 'NSE Stock Dividends', 'Cooperative Rebates'],
    'chama_payout': ['Merry-go-round Lump Sum Pool', 'Chama Annual Dividend', 'Table Banking Interest Payout'],
    'remittances_family_gift': ['Diaspora Remittance (Wave/WorldRemit)', 'Gift from Family Member', 'Pocket Money / Upkeep Support'],
    'mmf_investment_yield': ['Money Market Fund (MMF) Monthly Yield', 'Treasury Bills Interest', 'Treasury Bond Coupon', 'Fixed Deposit Interest'],
    'rental_income': ['Residential Unit Rent', 'Bedsitter / Apartment Rent', 'Commercial Stall Rent', 'Land Lease Payment'],
    'freelance_consulting': ['Software & Tech Consulting', 'Design & Creative Writing', 'Professional Advisory', 'Short-term Contract'],
    'other_income': ['Work Travel / Per Diem Claim Refund', 'Security Deposit Return', 'Tax Refund (KRA)', 'One-off Grants & Awards', 'General Miscellaneous Cash'],
  };

  // --- Keyword Search & Matching Index ---
  static const Map<String, List<String>> categoryKeywords = {
    'rent_housing': ['rent', 'landlord', 'caretaker', 'mortgage', 'service charge', 'house', 'plumber'],
    'kplc_tokens': ['kplc', 'tokens', 'electricity', 'stima', 'power', '888880', '888888'],
    'water_sewerage': ['water', 'maji', 'nairobi water', 'bowser', 'refill', 'sewerage', 'meter'],
    'mama_mboga_groceries': ['mama mboga', 'groceries', 'naivas', 'quickmart', 'carrefour', 'sukuma', 'meat', 'butchery', 'supermarket', 'vegetables'],
    'nyama_choma_dining': ['nyama choma', 'choma', 'java', 'artcaffe', 'kibanda', 'kfc', 'restaurant', 'lunch', 'dinner', 'drinks', 'bar'],
    'matatu_transport_fuel': ['matatu', 'fare', 'uber', 'bolt', 'little', 'fuel', 'petrol', 'diesel', 'total', 'shell', 'expressway', 'toll', 'boda', 'bus'],
    'school_fees_education': ['school fees', 'tuition', 'term', 'uniform', 'textbooks', 'exam', 'college', 'university', 'helb'],
    'chama_table_banking': ['chama', 'table banking', 'merry-go-round', 'welfare', 'contribution', 'dues', 'group savings'],
    'airtime_internet': ['airtime', 'bundles', 'safaricom', 'airtel', 'wifi', 'home fiber', 'zuku', 'faiba', 'internet', 'data'],
    'health_sha_medical': ['sha', 'nhif', 'hospital', 'clinic', 'pharmacy', 'chemist', 'medicine', 'doctor', 'consultation'],
    'family_remittances': ['send money', 'family', 'parents', 'upcountry', 'ushago', 'remittance', 'support', 'sister', 'brother'],
    'tithe_harambee_sadaka': ['tithe', 'offering', 'sadaka', 'church', 'mosque', 'harambee', 'fundraiser', 'contribution', 'condolence'],
    'shopping_apparel': ['shopping', 'clothes', 'mitumba', 'shoes', 'apparel', 'outfit', 'boutique', 'accessories'],
    'entertainment': ['entertainment', 'netflix', 'showmax', 'spotify', 'dstv', 'gotv', 'movies', 'concert', 'event', 'gaming'],
    'personal_care': ['salon', 'kinyozi', 'barber', 'haircut', 'cosmetics', 'toiletries', 'gym', 'spa', 'grooming'],
    'loan_fuliza_repayment': ['fuliza', 'hustler fund', 'loan', 'tala', 'branch', 'm-shwari', 'repayment', 'debt', 'interest', 'emi'],
    'miscellaneous': ['misc', 'other', 'miscellaneous', 'tip', 'general'],
    'salary_net_pay': ['salary', 'net pay', 'payroll', 'wages', 'bonus', 'allowance', 'employment'],
    'business_hustle': ['business', 'hustle', 'side gig', 'biashara', 'shop', 'sales', 'farming', 'produce', 'trade'],
    'sacco_dividends': ['sacco dividend', 'dividends', 'rebates', 'interest on deposits', 'shares', 'stima', 'harambee'],
    'chama_payout': ['chama payout', 'merry-go-round', 'pool payout', 'chama dividend'],
    'remittances_family_gift': ['remittance', 'diaspora', 'wave', 'worldremit', 'western union', 'gift', 'family support', 'upkeep'],
    'mmf_investment_yield': ['mmf', 'yield', 'money market', 'treasury bills', 't-bills', 'bonds', 'coupon', 'interest', 'cic', 'sanlam', 'britam'],
    'rental_income': ['rental income', 'rent received', 'tenant', 'apartment', 'bedsitter', 'stall', 'lease'],
    'freelance_consulting': ['freelance', 'consulting', 'contract', 'advisory', 'client payment', 'gig', 'upwork', 'fiverr'],
    'other_income': ['other income', 'cash', 'refund', 'claim', 'grant', 'reimbursement', 'kra'],
  };

  // --- Kenyan Financial Institution Presets for UI Pickers ---
  static const List<String> presetBanks = [
    'KCB Bank Kenya',
    'Equity Bank Kenya',
    'Co-operative Bank of Kenya',
    'NCBA Bank',
    'Absa Bank Kenya',
    'Stanbic Bank Kenya',
    'Standard Chartered Kenya',
    'Diamond Trust Bank (DTB)',
    'Family Bank',
    'I&M Bank',
  ];

  static const List<String> presetSaccos = [
    'Stima DT Sacco',
    'Harambee Sacco',
    'Kenya Police Sacco',
    'Safaricom Sacco',
    'Sheria Sacco',
    'Mwalimu National Sacco',
    'Hazina Sacco',
    'Bandari Sacco',
  ];

  static const List<String> presetMMFs = [
    'CIC Money Market Fund',
    'Sanlam Money Market Fund',
    'Britam Money Market Fund',
    'NCBA Money Market Fund',
    'Stanbic Money Market Fund',
    'Cytonn MMF',
    'Genghis Capital Hela MMF',
  ];

  /// Resolves a category by [id], falling back gracefully to 'miscellaneous' (for expenses)
  /// or 'other_income' (for income) to prevent foreign key or lookup exceptions.
  static Category getCategoryById(String id) {
    for (final cat in allCategories) {
      if (cat.id == id) return cat;
    }
    return expenseCategories.last; // Fallback to miscellaneous
  }

  /// Automatically matches a vendor or transaction query string to a default Category.
  static Category? findCategoryByKeyword(String query) {
    final lower = query.toLowerCase().trim();
    for (final entry in categoryKeywords.entries) {
      for (final keyword in entry.value) {
        if (lower.contains(keyword.toLowerCase())) {
          return getCategoryById(entry.key);
        }
      }
    }
    return null;
  }
}
```

---

## 4. Comprehensive Unit Test Specifications

### 4.1 `test/unit/currency_formatter_test.dart`

```dart
// test/unit/currency_formatter_test.dart

import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/core/utils/currency_formatter.dart';

void main() {
  group('CurrencyFormatter — Formal KES Formatting', () {
    test('formats zero as KES 0.00', () {
      expect(CurrencyFormatter.formatKES(0.0), 'KES 0.00');
      expect(CurrencyFormatter.formatKES(-0.0), 'KES 0.00');
    });

    test('formats integer amounts with two decimal places and commas', () {
      expect(CurrencyFormatter.formatKES(1250.0), 'KES 1,250.00');
      expect(CurrencyFormatter.formatKES(5.0), 'KES 5.00');
      expect(CurrencyFormatter.formatKES(45000.0), 'KES 45,000.00');
      expect(CurrencyFormatter.formatKES(1000000.0), 'KES 1,000,000.00');
    });

    test('formats fractional amounts accurately', () {
      expect(CurrencyFormatter.formatKES(1250.50), 'KES 1,250.50');
      expect(CurrencyFormatter.formatKES(1250.05), 'KES 1,250.05');
      expect(CurrencyFormatter.formatKES(1250.999), 'KES 1,251.00');
    });

    test('formats without decimals when showDecimals is false', () {
      expect(CurrencyFormatter.formatKES(1250.0, showDecimals: false), 'KES 1,250');
      expect(CurrencyFormatter.formatKES(1250.75, showDecimals: false), 'KES 1,251');
    });

    test('formats negative amounts with unicode minus', () {
      expect(CurrencyFormatter.formatKES(-650.0), '−KES 650.00');
      expect(CurrencyFormatter.formatKES(-0.05), '−KES 0.05');
      expect(CurrencyFormatter.formatKES(-1250.0, showDecimals: false), '−KES 1,250');
    });

    test('formats signed positive amounts with plus sign', () {
      expect(CurrencyFormatter.formatKES(45000.0, isSigned: true), '+KES 45,000.00');
      expect(CurrencyFormatter.formatKES(-650.0, isSigned: true), '−KES 650.00');
      expect(CurrencyFormatter.formatKES(0.0, isSigned: true), 'KES 0.00');
    });
  });

  group('CurrencyFormatter — Retail Formatting', () {
    test('formats whole numbers without cents by default', () {
      expect(CurrencyFormatter.formatRetail(1250.0), 'Ksh 1,250');
      expect(CurrencyFormatter.formatRetail(0.0), 'Ksh 0');
      expect(CurrencyFormatter.formatRetail(45000.0), 'Ksh 45,000');
    });

    test('preserves cents automatically when fractional amounts exist', () {
      expect(CurrencyFormatter.formatRetail(1250.50), 'Ksh 1,250.50');
      expect(CurrencyFormatter.formatRetail(99.95), 'Ksh 99.95');
    });

    test('formats negative retail amounts with unicode minus', () {
      expect(CurrencyFormatter.formatRetail(-650.0), '−Ksh 650');
      expect(CurrencyFormatter.formatRetail(-650.50), '−Ksh 650.50');
    });
  });

  group('CurrencyFormatter — Compact Formatting', () {
    test('formats amounts below 1000 in full retail style', () {
      expect(CurrencyFormatter.formatCompact(850.0), 'Ksh 850');
      expect(CurrencyFormatter.formatCompact(999.99), 'Ksh 999.99');
    });

    test('formats thousand values with K suffix', () {
      expect(CurrencyFormatter.formatCompact(1000.0), 'Ksh 1K');
      expect(CurrencyFormatter.formatCompact(4500.0), 'Ksh 4.5K');
      expect(CurrencyFormatter.formatCompact(45000.0), 'Ksh 45K');
      expect(CurrencyFormatter.formatCompact(45800.0), 'Ksh 45.8K');
      expect(CurrencyFormatter.formatCompact(850000.0), 'Ksh 850K');
    });

    test('formats million values with M suffix', () {
      expect(CurrencyFormatter.formatCompact(1000000.0), 'Ksh 1M');
      expect(CurrencyFormatter.formatCompact(1200000.0), 'Ksh 1.2M');
      expect(CurrencyFormatter.formatCompact(15800000.0), 'Ksh 15.8M');
      expect(CurrencyFormatter.formatCompact(250000000.0), 'Ksh 250M');
    });

    test('formats billion values with B suffix', () {
      expect(CurrencyFormatter.formatCompact(1500000000.0), 'Ksh 1.5B');
      expect(CurrencyFormatter.formatCompact(12400000000.0), 'Ksh 12.4B');
    });

    test('formats negative compact values with unicode minus', () {
      expect(CurrencyFormatter.formatCompact(-45000.0), '−Ksh 45K');
      expect(CurrencyFormatter.formatCompact(-1200000.0), '−Ksh 1.2M');
    });
  });

  group('CurrencyFormatter — Matatu Privacy Mode', () {
    test('obfuscates any amount to bullet mask', () {
      expect(CurrencyFormatter.formatKES(1250.0, privacyMode: true), '••••••• KES');
      expect(CurrencyFormatter.formatRetail(1250.0, privacyMode: true), '••••••• KES');
      expect(CurrencyFormatter.formatCompact(1250000.0, privacyMode: true), '••••••• KES');
      expect(CurrencyFormatter.formatFlow(1250.0, isIncome: true, privacyMode: true), '••••••• KES');
    });
  });

  group('CurrencyFormatter — Cash Flow Direction', () {
    test('formats positive income with plus prefix', () {
      expect(CurrencyFormatter.formatFlow(45000.0, isIncome: true), '+KES 45,000.00');
    });

    test('formats expense with unicode minus prefix', () {
      expect(CurrencyFormatter.formatFlow(650.0, isIncome: false), '−KES 650.00');
    });

    test('formats zero flow without sign', () {
      expect(CurrencyFormatter.formatFlow(0.0, isIncome: true), 'KES 0.00');
      expect(CurrencyFormatter.formatFlow(0.0, isIncome: false), 'KES 0.00');
    });
  });

  group('CurrencyFormatter — Text Parsing Utility (parseKES & tryParseKES)', () {
    test('parses clean integers and decimals', () {
      expect(CurrencyFormatter.tryParseKES('1250'), 1250.0);
      expect(CurrencyFormatter.tryParseKES('1250.50'), 1250.5);
      expect(CurrencyFormatter.tryParseKES('0'), 0.0);
    });

    test('parses comma-separated values', () {
      expect(CurrencyFormatter.tryParseKES('1,250.00'), 1250.0);
      expect(CurrencyFormatter.tryParseKES('1,500,000.50'), 1500000.5);
    });

    test('parses strings with KES or Ksh prefixes', () {
      expect(CurrencyFormatter.tryParseKES('KES 1,250.00'), 1250.0);
      expect(CurrencyFormatter.tryParseKES('Ksh 1,250'), 1250.0);
      expect(CurrencyFormatter.tryParseKES('KSH 45,000'), 45000.0);
      expect(CurrencyFormatter.tryParseKES('kes 850.25'), 850.25);
    });

    test('parses signed strings and accounting parentheses', () {
      expect(CurrencyFormatter.tryParseKES('+KES 45,000.00'), 45000.0);
      expect(CurrencyFormatter.tryParseKES('-KES 650.00'), -650.0);
      expect(CurrencyFormatter.tryParseKES('−KES 650.00'), -650.0);
      expect(CurrencyFormatter.tryParseKES('(1,250.00)'), -1250.0);
    });

    test('parses strings with whitespace and non-breaking spaces', () {
      expect(CurrencyFormatter.tryParseKES('  KES  1,250.00  '), 1250.0);
      expect(CurrencyFormatter.tryParseKES('KES\u00A01,250.00'), 1250.0);
    });

    test('returns null on invalid or privacy mask input for tryParseKES', () {
      expect(CurrencyFormatter.tryParseKES(''), isNull);
      expect(CurrencyFormatter.tryParseKES('   '), isNull);
      expect(CurrencyFormatter.tryParseKES('invalid'), isNull);
      expect(CurrencyFormatter.tryParseKES('••••••• KES'), isNull);
      expect(CurrencyFormatter.tryParseKES(null), isNull);
    });

    test('parseKES returns fallback defaultValue on invalid input', () {
      expect(CurrencyFormatter.parseKES('invalid'), 0.0);
      expect(CurrencyFormatter.parseKES('invalid', defaultValue: 100.0), 100.0);
      expect(CurrencyFormatter.parseKES('KES 1,250.00'), 1250.0);
    });
  });
}
```

---

### 4.2 `test/unit/kenyan_categories_test.dart`

```dart
// test/unit/kenyan_categories_test.dart

import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/data/datasources/kenyan_defaults.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/category_model.dart';

void main() {
  group('KenyanDefaults — Category Taxonomy Counts & Integrity', () {
    test('contains exactly 17 pre-seeded expense categories', () {
      expect(KenyanDefaults.expenseCategories.length, 17);
      for (final cat in KenyanDefaults.expenseCategories) {
        expect(cat.type, CategoryType.expense);
        expect(cat.isKenyanDefault, isTrue);
        expect(cat.id.isNotEmpty, isTrue);
        expect(cat.name.isNotEmpty, isTrue);
        expect(cat.iconName.isNotEmpty, isTrue);
        expect(cat.colorHex.startsWith('#'), isTrue);
      }
    });

    test('contains exactly 9 pre-seeded income categories', () {
      expect(KenyanDefaults.incomeCategories.length, 9);
      for (final cat in KenyanDefaults.incomeCategories) {
        expect(cat.type, CategoryType.income);
        expect(cat.isKenyanDefault, isTrue);
        expect(cat.id.isNotEmpty, isTrue);
        expect(cat.name.isNotEmpty, isTrue);
        expect(cat.iconName.isNotEmpty, isTrue);
        expect(cat.colorHex.startsWith('#'), isTrue);
      }
    });

    test('contains 26 total unique categories without ID collisions', () {
      expect(KenyanDefaults.allCategories.length, 26);
      final Set<String> ids = KenyanDefaults.allCategories.map((c) => c.id).toSet();
      expect(ids.length, 26, reason: 'Every category ID must be unique');
    });

    test('all category hex colors are valid 6-char hex codes', () {
      final hexRegex = RegExp(r'^#[0-9A-Fa-f]{6}$');
      for (final cat in KenyanDefaults.allCategories) {
        expect(hexRegex.hasMatch(cat.colorHex), isTrue,
            reason: 'Color ${cat.colorHex} for ${cat.name} must be valid hex');
      }
    });
  });

  group('KenyanDefaults — Specific Kenyan Categories Verification', () {
    test('includes critical Kenyan expense categories', () {
      final Map<String, String> requiredExpenses = {
        'rent_housing': 'Rent / Housing',
        'kplc_tokens': 'KPLC Electricity Tokens',
        'water_sewerage': 'Water & Sewerage',
        'mama_mboga_groceries': 'Mama Mboga & Groceries',
        'nyama_choma_dining': 'Nyama Choma & Dining',
        'matatu_transport_fuel': 'Matatu & Transport / Fuel',
        'school_fees_education': 'School Fees & Education',
        'chama_table_banking': 'Chama & Table Banking Dues',
        'airtime_internet': 'Airtime & Internet',
        'health_sha_medical': 'Health / SHA / Medical',
        'family_remittances': 'Family Support & Remittances',
        'tithe_harambee_sadaka': 'Tithe & Harambee / Sadaka',
        'shopping_apparel': 'Shopping & Apparel',
        'entertainment': 'Entertainment',
        'personal_care': 'Personal Care',
        'loan_fuliza_repayment': 'Loan / Fuliza Repayment',
        'miscellaneous': 'Miscellaneous',
      };

      for (final entry in requiredExpenses.entries) {
        final category = KenyanDefaults.expenseCategories.firstWhere(
          (c) => c.id == entry.key,
          orElse: () => throw Exception('Missing category: ${entry.key}'),
        );
        expect(category.name, entry.value);
      }
    });

    test('includes critical Kenyan income categories', () {
      final Map<String, String> requiredIncome = {
        'salary_net_pay': 'Salary / Net Pay',
        'business_hustle': 'Business / Hustle / Side Gig',
        'sacco_dividends': 'Sacco Dividends / Interest',
        'chama_payout': 'Chama Payout',
        'remittances_family_gift': 'Remittances / Family Gift',
        'mmf_investment_yield': 'MMF & Investment Yield',
        'rental_income': 'Rental Income',
        'freelance_consulting': 'Freelance / Consulting',
        'other_income': 'Other Income',
      };

      for (final entry in requiredIncome.entries) {
        final category = KenyanDefaults.incomeCategories.firstWhere(
          (c) => c.id == entry.key,
          orElse: () => throw Exception('Missing income category: ${entry.key}'),
        );
        expect(category.name, entry.value);
      }
    });
  });

  group('KenyanDefaults — Default Accounts Verification', () {
    test('provides 4 pre-seeded default accounts with KES currency', () {
      final accounts = KenyanDefaults.defaultAccounts;
      expect(accounts.length, 4);

      for (final account in accounts) {
        expect(account.currency, 'KES');
        expect(account.balance, 0.0);
        expect(account.id.isNotEmpty, isTrue);
      }
    });

    test('pre-seeds M-Pesa account with continuous Fuliza overdraft limit', () {
      final mpesa = KenyanDefaults.defaultAccounts.firstWhere(
        (a) => a.type == AccountType.mpesa,
      );
      expect(mpesa.name, 'M-Pesa');
      expect(mpesa.institution, 'Safaricom M-Pesa');
      expect(mpesa.fulizaOverdraftLimit, greaterThan(0.0));
      expect(mpesa.fulizaUsed, 0.0);
    });

    test('pre-seeds Equity/KCB Bank commercial bank account', () {
      final bank = KenyanDefaults.defaultAccounts.firstWhere(
        (a) => a.type == AccountType.bank,
      );
      expect(bank.institution, contains('Bank'));
      expect(bank.accountNumberMask, isNotNull);
    });

    test('pre-seeds Cash in Wallet account', () {
      final cash = KenyanDefaults.defaultAccounts.firstWhere(
        (a) => a.type == AccountType.cash,
      );
      expect(cash.name, 'Cash in Wallet');
      expect(cash.institution, isNull);
    });

    test('pre-seeds Stima Sacco cooperative account', () {
      final sacco = KenyanDefaults.defaultAccounts.firstWhere(
        (a) => a.type == AccountType.sacco,
      );
      expect(sacco.name, 'Stima Sacco');
      expect(sacco.institution, 'Stima DT Sacco');
    });

    test('initialFreeAccounts returns 3 accounts respecting Free tier limit', () {
      expect(KenyanDefaults.initialFreeAccounts.length, 3);
    });
  });

  group('KenyanDefaults — Keyword Lookup & Fallbacks', () {
    test('matches vendor names and local terms to expected categories', () {
      expect(KenyanDefaults.findCategoryByKeyword('KPLC Token')?.id, 'kplc_tokens');
      expect(KenyanDefaults.findCategoryByKeyword('Naivas Supermarket')?.id, 'mama_mboga_groceries');
      expect(KenyanDefaults.findCategoryByKeyword('Choma base dinner')?.id, 'nyama_choma_dining');
      expect(KenyanDefaults.findCategoryByKeyword('Uber ride to CBD')?.id, 'matatu_transport_fuel');
      expect(KenyanDefaults.findCategoryByKeyword('Fuliza repayment')?.id, 'loan_fuliza_repayment');
      expect(KenyanDefaults.findCategoryByKeyword('Stima Sacco dividend')?.id, 'sacco_dividends');
    });

    test('returns null for unindexed query', () {
      expect(KenyanDefaults.findCategoryByKeyword('xyz unknown 999'), isNull);
    });

    test('getCategoryById returns category or falls back to miscellaneous safely', () {
      expect(KenyanDefaults.getCategoryById('rent_housing').name, 'Rent / Housing');
      expect(KenyanDefaults.getCategoryById('unknown_xyz').id, 'miscellaneous');
    });
  });
}
```

---

## 5. Architectural Alignment & Downstream Collaboration

1. **Alignment with `m2_explorer_1` (Domain Models & SQLite Schema)**:
   - `Category` model requires fields: `id`, `name`, `type`, `iconName`, `colorHex`, `isKenyanDefault`.
   - `Account` model requires fields: `id`, `name`, `type`, `balance`, `currency`, `institution`, `accountNumberMask`, `fulizaOverdraftLimit`, `fulizaUsed`, `colorHex`, `iconName`.
   - The proposed `KenyanDefaults` pre-seeded models map 1:1 with these exact fields and types.
2. **Alignment with `m2_explorer_3` (Financial Calculator & Repository)**:
   - `CurrencyFormatter.formatFlow(amount, isIncome: true/false)` directly consumes cash flow results from `FinancialCalculator.calculateCashFlow(...)`.
   - `FinancialCalculator` uses the 4 account balances to compute `Net Worth = Assets - Debts`, properly recognizing `fulizaUsed` and negative balances.
   - `FinanceRepository.resetToDefaults()` seeds `KenyanDefaults.allCategories` into SQLite `categories` table and `KenyanDefaults.defaultAccounts` into `accounts` table.
3. **Alignment with Milestone 3 (UI Presentation)**:
   - Keypad and transaction forms leverage `CurrencyFormatter.tryParseKES` and `CurrencyFormatter.parseKES`.
   - Dashboard summary cards leverage `CurrencyFormatter.formatCompact` (`Ksh 45K`, `Ksh 1.2M`).
   - App shell top bar uses `CurrencyFormatter.formatKES(..., privacyMode: isPrivacyActive)` when toggling the Matatu view icon.

---
*End of Analysis Report.*
