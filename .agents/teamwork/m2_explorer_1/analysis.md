# Milestone 2 Analysis: Domain Models & SQLite Database Architecture

**Agent**: M2 Explorer 1 (`teamwork_explorer`)  
**Scope**: Domain Models (`Account`, `Transaction`, `Category`, `Budget`, `Goal`, `MonetizationState`), JSON/SQLite Serialization (`toMap`/`fromMap`), SQLite Persistence (`DatabaseHelper`), and `sqflite_common_ffi` Unit Test Architecture  
**Date**: 2026-11-02  
**Status**: Authoritative Architectural Design  

---

## 1. Executive Summary & Architecture Overview

Milestone 2 establishes the core financial engine and data persistence layer for Memobill. As specified in `PROJECT.md` and `kenya_monetization_spec.md`, the data layer must:
1. Support distinct Kenyan financial account structures (M-Pesa with Fuliza overdraft, Commercial Banks, Cash, Saccos, Chamas, and Money Market Funds).
2. Model transactions with strict categorization, origin and destination account tracking for self-transfers, receipt attachments, and tags.
3. Model monthly category budgets with velocity thresholds (normal, warning at $\ge 80\%$, overspent at $> 100\%$).
4. Model savings goals with progress tracking and linked accounts.
5. Provide bidirectional serialization (`toMap()` / `fromMap()`) compatible with SQLite data types (`TEXT`, `REAL`, `INTEGER`) and standard JSON.
6. Provide a cross-platform SQLite database helper (`DatabaseHelper`) supporting seamless desktop and CI unit testing via `sqflite_common_ffi` and in-memory execution (`inMemoryDatabasePath`), with ACID atomic balance updates.

---

## 2. Domain Models Specification

### 2.1 `Account` Model (`lib/data/models/account_model.dart`)

The `Account` model represents liquid wallets, bank accounts, mobile money accounts, credit facilities, and cooperative shares.

#### AccountType Enum
```dart
enum AccountType {
  mpesa,
  bank,
  cash,
  sacco,
  chama,
  mmf;

  String get displayName {
    switch (this) {
      case AccountType.mpesa:
        return 'M-Pesa';
      case AccountType.bank:
        return 'Bank Account';
      case AccountType.cash:
        return 'Cash';
      case AccountType.sacco:
        return 'Sacco Account';
      case AccountType.chama:
        return 'Chama / Group';
      case AccountType.mmf:
        return 'Money Market Fund';
    }
  }

  String get defaultIconName {
    switch (this) {
      case AccountType.mpesa:
        return 'phone';
      case AccountType.bank:
        return 'credit-card';
      case AccountType.cash:
        return 'wallet';
      case AccountType.sacco:
        return 'building';
      case AccountType.chama:
        return 'users';
      case AccountType.mmf:
        return 'trending-up';
    }
  }

  static AccountType fromString(String value) {
    return AccountType.values.firstWhere(
      (e) => e.name.toLowerCase() == value.toLowerCase(),
      orElse: () => AccountType.cash,
    );
  }
}
```

#### Complete Model Definition
```dart
import 'package:flutter/foundation.dart';

@immutable
class Account {
  final String id;
  final String name;
  final AccountType type;
  final double balance; // Positive for asset, negative for overdraft/credit
  final String currency; // Default "KES"
  final String? institution; // e.g. "Safaricom", "KCB Bank", "Stima Sacco"
  final String? accountNumberMask; // e.g. "•••• 4521" or "+254 712 ••• 789"
  final double fulizaOverdraftLimit; // Max overdraft permitted (M-Pesa)
  final double fulizaUsed; // Overdraft amount currently drawn
  final String? colorHex; // e.g. "#10B981"
  final String? iconName; // e.g. "phone", "credit-card"
  final DateTime createdAt;
  final DateTime updatedAt;

  const Account({
    required this.id,
    required this.name,
    required this.type,
    this.balance = 0.0,
    this.currency = 'KES',
    this.institution,
    this.accountNumberMask,
    this.fulizaOverdraftLimit = 0.0,
    this.fulizaUsed = 0.0,
    this.colorHex,
    this.iconName,
    DateTime? createdAt,
    DateTime? updatedAt,
  })  : createdAt = createdAt ?? (DateTime.timestamp()),
        updatedAt = updatedAt ?? (DateTime.timestamp());

  // Business Logic Getters
  bool get isOverdrawn => balance < 0 || fulizaUsed > 0;

  double get availableBalance {
    if (type == AccountType.mpesa && fulizaOverdraftLimit > 0) {
      final remainingOverdraft = (fulizaOverdraftLimit - fulizaUsed).clamp(0.0, fulizaOverdraftLimit);
      return balance + remainingOverdraft;
    }
    return balance;
  }

  double get effectiveBalance => balance;

  Account copyWith({
    String? id,
    String? name,
    AccountType? type,
    double? balance,
    String? currency,
    String? institution,
    String? accountNumberMask,
    double? fulizaOverdraftLimit,
    double? fulizaUsed,
    String? colorHex,
    String? iconName,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Account(
      id: id ?? this.id,
      name: name ?? this.name,
      type: type ?? this.type,
      balance: balance ?? this.balance,
      currency: currency ?? this.currency,
      institution: institution ?? this.institution,
      accountNumberMask: accountNumberMask ?? this.accountNumberMask,
      fulizaOverdraftLimit: fulizaOverdraftLimit ?? this.fulizaOverdraftLimit,
      fulizaUsed: fulizaUsed ?? this.fulizaUsed,
      colorHex: colorHex ?? this.colorHex,
      iconName: iconName ?? this.iconName,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'type': type.name,
      'balance': balance,
      'currency': currency,
      'institution': institution,
      'account_number_mask': accountNumberMask,
      'fuliza_overdraft_limit': fulizaOverdraftLimit,
      'fuliza_used': fulizaUsed,
      'color_hex': colorHex,
      'icon_name': iconName,
      'created_at': createdAt.toUtc().toIso8601String(),
      'updated_at': updatedAt.toUtc().toIso8601String(),
    };
  }

  factory Account.fromMap(Map<String, dynamic> map) {
    return Account(
      id: map['id'] as String,
      name: map['name'] as String,
      type: AccountType.fromString(map['type'] as String),
      balance: (map['balance'] as num?)?.toDouble() ?? 0.0,
      currency: (map['currency'] as String?) ?? 'KES',
      institution: map['institution'] as String?,
      accountNumberMask: (map['account_number_mask'] ?? map['accountNumberMask']) as String?,
      fulizaOverdraftLimit: (map['fuliza_overdraft_limit'] ?? map['fulizaOverdraftLimit'] as num?)?.toDouble() ?? 0.0,
      fulizaUsed: (map['fuliza_used'] ?? map['fulizaUsed'] as num?)?.toDouble() ?? 0.0,
      colorHex: (map['color_hex'] ?? map['colorHex']) as String?,
      iconName: (map['icon_name'] ?? map['iconName']) as String?,
      createdAt: map['created_at'] != null
          ? DateTime.parse(map['created_at'] as String)
          : (map['createdAt'] != null ? DateTime.parse(map['createdAt'] as String) : DateTime.now()),
      updatedAt: map['updated_at'] != null
          ? DateTime.parse(map['updated_at'] as String)
          : (map['updatedAt'] != null ? DateTime.parse(map['updatedAt'] as String) : DateTime.now()),
    );
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is Account &&
          runtimeType == other.runtimeType &&
          id == other.id &&
          name == other.name &&
          type == other.type &&
          balance == other.balance &&
          currency == other.currency &&
          fulizaOverdraftLimit == other.fulizaOverdraftLimit &&
          fulizaUsed == other.fulizaUsed;

  @override
  int get hashCode =>
      id.hashCode ^
      name.hashCode ^
      type.hashCode ^
      balance.hashCode ^
      currency.hashCode ^
      fulizaOverdraftLimit.hashCode ^
      fulizaUsed.hashCode;
}
```

---

### 2.2 `Transaction` Model (`lib/data/models/transaction_model.dart`)

Represents a monetary movement: an inflow (income), an outflow (expense), or an internal transfer between two owned accounts.

#### TransactionType Enum
```dart
enum TransactionType {
  income,
  expense,
  transfer;

  static TransactionType fromString(String value) {
    return TransactionType.values.firstWhere(
      (e) => e.name.toLowerCase() == value.toLowerCase(),
      orElse: () => TransactionType.expense,
    );
  }
}
```

#### Complete Model Definition
```dart
import 'dart:convert';
import 'package:flutter/foundation.dart';

@immutable
class Transaction {
  final String id;
  final String accountId; // Origin account ID
  final String? toAccountId; // Destination account ID (for transfers)
  final TransactionType type;
  final double amount; // Strictly positive (> 0.0)
  final String categoryId; // Foreign key to Category
  final DateTime date; // Date & time
  final String? note; // Note / Merchant / Paybill / Till Number
  final String? receiptPath; // Local path to attached receipt photo
  final List<String> tags; // e.g. ["work", "tax", "groceries"]
  final DateTime createdAt;
  final DateTime updatedAt;

  const Transaction({
    required this.id,
    required this.accountId,
    this.toAccountId,
    required this.type,
    required this.amount,
    required this.categoryId,
    required this.date,
    this.note,
    this.receiptPath,
    this.tags = const [],
    DateTime? createdAt,
    DateTime? updatedAt,
  })  : createdAt = createdAt ?? (DateTime.timestamp()),
        updatedAt = updatedAt ?? (DateTime.timestamp());

  // Business Logic Getters
  bool get isIncome => type == TransactionType.income;
  bool get isExpense => type == TransactionType.expense;
  bool get isTransfer => type == TransactionType.transfer;

  Transaction copyWith({
    String? id,
    String? accountId,
    String? toAccountId,
    TransactionType? type,
    double? amount,
    String? categoryId,
    DateTime? date,
    String? note,
    String? receiptPath,
    List<String>? tags,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Transaction(
      id: id ?? this.id,
      accountId: accountId ?? this.accountId,
      toAccountId: toAccountId ?? this.toAccountId,
      type: type ?? this.type,
      amount: amount ?? this.amount,
      categoryId: categoryId ?? this.categoryId,
      date: date ?? this.date,
      note: note ?? this.note,
      receiptPath: receiptPath ?? this.receiptPath,
      tags: tags ?? this.tags,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'account_id': accountId,
      'to_account_id': toAccountId,
      'type': type.name,
      'amount': amount,
      'category_id': categoryId,
      'date': date.toUtc().toIso8601String(),
      'note': note,
      'receipt_path': receiptPath,
      'tags': jsonEncode(tags),
      'created_at': createdAt.toUtc().toIso8601String(),
      'updated_at': updatedAt.toUtc().toIso8601String(),
    };
  }

  factory Transaction.fromMap(Map<String, dynamic> map) {
    List<String> parsedTags = [];
    final rawTags = map['tags'];
    if (rawTags != null) {
      if (rawTags is List) {
        parsedTags = rawTags.map((e) => e.toString()).toList();
      } else if (rawTags is String) {
        final str = rawTags.trim();
        if (str.startsWith('[')) {
          try {
            final decoded = jsonDecode(str) as List;
            parsedTags = decoded.map((e) => e.toString()).toList();
          } catch (_) {
            parsedTags = str.split(',').map((e) => e.trim()).where((e) => e.isNotEmpty).toList();
          }
        } else if (str.isNotEmpty) {
          parsedTags = str.split(',').map((e) => e.trim()).where((e) => e.isNotEmpty).toList();
        }
      }
    }

    return Transaction(
      id: map['id'] as String,
      accountId: (map['account_id'] ?? map['accountId']) as String,
      toAccountId: (map['to_account_id'] ?? map['toAccountId']) as String?,
      type: TransactionType.fromString(map['type'] as String),
      amount: (map['amount'] as num).toDouble(),
      categoryId: (map['category_id'] ?? map['categoryId']) as String,
      date: DateTime.parse(map['date'] as String),
      note: map['note'] as String?,
      receiptPath: (map['receipt_path'] ?? map['receiptPath']) as String?,
      tags: parsedTags,
      createdAt: map['created_at'] != null
          ? DateTime.parse(map['created_at'] as String)
          : (map['createdAt'] != null ? DateTime.parse(map['createdAt'] as String) : DateTime.now()),
      updatedAt: map['updated_at'] != null
          ? DateTime.parse(map['updated_at'] as String)
          : (map['updatedAt'] != null ? DateTime.parse(map['updatedAt'] as String) : DateTime.now()),
    );
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is Transaction &&
          runtimeType == other.runtimeType &&
          id == other.id &&
          accountId == other.accountId &&
          toAccountId == other.toAccountId &&
          type == other.type &&
          amount == other.amount &&
          categoryId == other.categoryId &&
          date.isAtSameMomentAs(other.date);

  @override
  int get hashCode =>
      id.hashCode ^
      accountId.hashCode ^
      toAccountId.hashCode ^
      type.hashCode ^
      amount.hashCode ^
      categoryId.hashCode ^
      date.hashCode;
}
```

---

### 2.3 `Category` Model (`lib/data/models/category_model.dart`)

Represents pre-seeded Kenyan categories (17 expense, 9 income) and custom user categories.

#### CategoryType Enum
```dart
enum CategoryType {
  income,
  expense;

  static CategoryType fromString(String value) {
    return CategoryType.values.firstWhere(
      (e) => e.name.toLowerCase() == value.toLowerCase(),
      orElse: () => CategoryType.expense,
    );
  }
}
```

#### Complete Model Definition
```dart
import 'package:flutter/foundation.dart';

@immutable
class Category {
  final String id;
  final String name; // e.g. "Mama Mboga & Groceries"
  final CategoryType type;
  final String iconName; // e.g. "shopping-bag", "zap"
  final String colorHex; // e.g. "#10B981"
  final bool isKenyanDefault;
  final DateTime createdAt;
  final DateTime updatedAt;

  const Category({
    required this.id,
    required this.name,
    required this.type,
    required this.iconName,
    required this.colorHex,
    this.isKenyanDefault = true,
    DateTime? createdAt,
    DateTime? updatedAt,
  })  : createdAt = createdAt ?? (DateTime.timestamp()),
        updatedAt = updatedAt ?? (DateTime.timestamp());

  bool get isCustom => !isKenyanDefault;

  Category copyWith({
    String? id,
    String? name,
    CategoryType? type,
    String? iconName,
    String? colorHex,
    bool? isKenyanDefault,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Category(
      id: id ?? this.id,
      name: name ?? this.name,
      type: type ?? this.type,
      iconName: iconName ?? this.iconName,
      colorHex: colorHex ?? this.colorHex,
      isKenyanDefault: isKenyanDefault ?? this.isKenyanDefault,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'type': type.name,
      'icon_name': iconName,
      'color_hex': colorHex,
      'is_kenyan_default': isKenyanDefault ? 1 : 0,
      'created_at': createdAt.toUtc().toIso8601String(),
      'updated_at': updatedAt.toUtc().toIso8601String(),
    };
  }

  factory Category.fromMap(Map<String, dynamic> map) {
    final rawDefault = map['is_kenyan_default'] ?? map['isKenyanDefault'];
    final bool isDefault = rawDefault is int
        ? rawDefault == 1
        : (rawDefault is bool ? rawDefault : true);

    return Category(
      id: map['id'] as String,
      name: map['name'] as String,
      type: CategoryType.fromString(map['type'] as String),
      iconName: (map['icon_name'] ?? map['iconName']) as String,
      colorHex: (map['color_hex'] ?? map['colorHex']) as String,
      isKenyanDefault: isDefault,
      createdAt: map['created_at'] != null
          ? DateTime.parse(map['created_at'] as String)
          : (map['createdAt'] != null ? DateTime.parse(map['createdAt'] as String) : DateTime.now()),
      updatedAt: map['updated_at'] != null
          ? DateTime.parse(map['updated_at'] as String)
          : (map['updatedAt'] != null ? DateTime.parse(map['updatedAt'] as String) : DateTime.now()),
    );
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is Category &&
          runtimeType == other.runtimeType &&
          id == other.id &&
          name == other.name &&
          type == other.type;

  @override
  int get hashCode => id.hashCode ^ name.hashCode ^ type.hashCode;
}
```

---

### 2.4 `Budget` Model (`lib/data/models/budget_model.dart`)

Represents a spending limit placed on a specific expense category for a given month/period.

#### Complete Model Definition
```dart
import 'package:flutter/foundation.dart';

@immutable
class Budget {
  final String id;
  final String categoryId;
  final double monthlyLimit; // Cap in KES (> 0)
  final String periodMonthYear; // Format: "YYYY-MM" (e.g. "2026-11")
  final String? notes;
  final DateTime createdAt;
  final DateTime updatedAt;

  const Budget({
    required this.id,
    required this.categoryId,
    required this.monthlyLimit,
    required this.periodMonthYear,
    this.notes,
    DateTime? createdAt,
    DateTime? updatedAt,
  })  : createdAt = createdAt ?? (DateTime.timestamp()),
        updatedAt = updatedAt ?? (DateTime.timestamp());

  // Business Calculation Helpers
  double remaining(double spent) => (monthlyLimit - spent).clamp(0.0, double.infinity);
  double progress(double spent) => monthlyLimit > 0 ? (spent / monthlyLimit) : 0.0;
  bool isWarning(double spent) {
    final p = progress(spent);
    return p >= 0.8 && p <= 1.0;
  }
  bool isOverspent(double spent) => spent > monthlyLimit;

  Budget copyWith({
    String? id,
    String? categoryId,
    double? monthlyLimit,
    String? periodMonthYear,
    String? notes,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Budget(
      id: id ?? this.id,
      categoryId: categoryId ?? this.categoryId,
      monthlyLimit: monthlyLimit ?? this.monthlyLimit,
      periodMonthYear: periodMonthYear ?? this.periodMonthYear,
      notes: notes ?? this.notes,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'category_id': categoryId,
      'monthly_limit': monthlyLimit,
      'period_month_year': periodMonthYear,
      'notes': notes,
      'created_at': createdAt.toUtc().toIso8601String(),
      'updated_at': updatedAt.toUtc().toIso8601String(),
    };
  }

  factory Budget.fromMap(Map<String, dynamic> map) {
    return Budget(
      id: map['id'] as String,
      categoryId: (map['category_id'] ?? map['categoryId']) as String,
      monthlyLimit: ((map['monthly_limit'] ?? map['monthlyLimit']) as num).toDouble(),
      periodMonthYear: (map['period_month_year'] ?? map['periodMonthYear']) as String,
      notes: map['notes'] as String?,
      createdAt: map['created_at'] != null
          ? DateTime.parse(map['created_at'] as String)
          : (map['createdAt'] != null ? DateTime.parse(map['createdAt'] as String) : DateTime.now()),
      updatedAt: map['updated_at'] != null
          ? DateTime.parse(map['updated_at'] as String)
          : (map['updatedAt'] != null ? DateTime.parse(map['updatedAt'] as String) : DateTime.now()),
    );
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is Budget &&
          runtimeType == other.runtimeType &&
          id == other.id &&
          categoryId == other.categoryId &&
          monthlyLimit == other.monthlyLimit &&
          periodMonthYear == other.periodMonthYear;

  @override
  int get hashCode =>
      id.hashCode ^
      categoryId.hashCode ^
      monthlyLimit.hashCode ^
      periodMonthYear.hashCode;
}
```

---

### 2.5 `Goal` Model (`lib/data/models/goal_model.dart`)

Represents a medium-to-long term savings target (Emergency Fund, Chama share pool, Land Plot).

#### Complete Model Definition
```dart
import 'package:flutter/foundation.dart';

@immutable
class Goal {
  final String id;
  final String name;
  final double targetAmount;
  final double currentAmount;
  final DateTime? deadline;
  final String? accountId; // Linked asset/savings account
  final DateTime createdAt;
  final DateTime updatedAt;

  const Goal({
    required this.id,
    required this.name,
    required this.targetAmount,
    this.currentAmount = 0.0,
    this.deadline,
    this.accountId,
    DateTime? createdAt,
    DateTime? updatedAt,
  })  : createdAt = createdAt ?? (DateTime.timestamp()),
        updatedAt = updatedAt ?? (DateTime.timestamp());

  // Business Logic Helpers
  double get progressRatio => targetAmount > 0 ? (currentAmount / targetAmount).clamp(0.0, 1.0) : 0.0;
  double get remainingAmount => (targetAmount - currentAmount).clamp(0.0, double.infinity);
  bool get isCompleted => currentAmount >= targetAmount;

  Goal copyWith({
    String? id,
    String? name,
    double? targetAmount,
    double? currentAmount,
    DateTime? deadline,
    String? accountId,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return Goal(
      id: id ?? this.id,
      name: name ?? this.name,
      targetAmount: targetAmount ?? this.targetAmount,
      currentAmount: currentAmount ?? this.currentAmount,
      deadline: deadline ?? this.deadline,
      accountId: accountId ?? this.accountId,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'target_amount': targetAmount,
      'current_amount': currentAmount,
      'deadline': deadline?.toUtc().toIso8601String(),
      'account_id': accountId,
      'created_at': createdAt.toUtc().toIso8601String(),
      'updated_at': updatedAt.toUtc().toIso8601String(),
    };
  }

  factory Goal.fromMap(Map<String, dynamic> map) {
    return Goal(
      id: map['id'] as String,
      name: map['name'] as String,
      targetAmount: ((map['target_amount'] ?? map['targetAmount']) as num).toDouble(),
      currentAmount: ((map['current_amount'] ?? map['currentAmount']) as num?)?.toDouble() ?? 0.0,
      deadline: map['deadline'] != null ? DateTime.parse(map['deadline'] as String) : null,
      accountId: (map['account_id'] ?? map['accountId']) as String?,
      createdAt: map['created_at'] != null
          ? DateTime.parse(map['created_at'] as String)
          : (map['createdAt'] != null ? DateTime.parse(map['createdAt'] as String) : DateTime.now()),
      updatedAt: map['updated_at'] != null
          ? DateTime.parse(map['updated_at'] as String)
          : (map['updatedAt'] != null ? DateTime.parse(map['updatedAt'] as String) : DateTime.now()),
    );
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is Goal &&
          runtimeType == other.runtimeType &&
          id == other.id &&
          name == other.name &&
          targetAmount == other.targetAmount &&
          currentAmount == other.currentAmount;

  @override
  int get hashCode =>
      id.hashCode ^
      name.hashCode ^
      targetAmount.hashCode ^
      currentAmount.hashCode;
}
```

---

### 2.6 `MonetizationState` Model (`lib/data/models/monetization_state.dart`)

Tracks Pro subscription entitlements, trials, and developer simulation mode.

#### Complete Model Definition
```dart
import 'package:flutter/foundation.dart';

@immutable
class MonetizationState {
  final bool isPro;
  final DateTime? proExpiresAt;
  final String billingCycle; // "none", "monthly", "yearly", "lifetime"
  final bool simulationModeEnabled;

  const MonetizationState({
    this.isPro = false,
    this.proExpiresAt,
    this.billingCycle = 'none',
    this.simulationModeEnabled = false,
  });

  bool get isActivePro {
    if (!isPro) return false;
    if (billingCycle == 'lifetime') return true;
    if (proExpiresAt == null) return isPro;
    return proExpiresAt!.isAfter(DateTime.now());
  }

  bool get isLifetime => isPro && billingCycle == 'lifetime';

  MonetizationState copyWith({
    bool? isPro,
    DateTime? proExpiresAt,
    String? billingCycle,
    bool? simulationModeEnabled,
  }) {
    return MonetizationState(
      isPro: isPro ?? this.isPro,
      proExpiresAt: proExpiresAt ?? this.proExpiresAt,
      billingCycle: billingCycle ?? this.billingCycle,
      simulationModeEnabled: simulationModeEnabled ?? this.simulationModeEnabled,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'is_pro': isPro ? 1 : 0,
      'pro_expires_at': proExpiresAt?.toUtc().toIso8601String(),
      'billing_cycle': billingCycle,
      'simulation_mode_enabled': simulationModeEnabled ? 1 : 0,
    };
  }

  factory MonetizationState.fromMap(Map<String, dynamic> map) {
    final rawPro = map['is_pro'] ?? map['isPro'];
    final bool pro = rawPro is int ? rawPro == 1 : (rawPro is bool ? rawPro : false);

    final rawSim = map['simulation_mode_enabled'] ?? map['simulationModeEnabled'];
    final bool sim = rawSim is int ? rawSim == 1 : (rawSim is bool ? rawSim : false);

    final expStr = (map['pro_expires_at'] ?? map['proExpiresAt']) as String?;

    return MonetizationState(
      isPro: pro,
      proExpiresAt: expStr != null ? DateTime.parse(expStr) : null,
      billingCycle: (map['billing_cycle'] ?? map['billingCycle'] ?? 'none') as String,
      simulationModeEnabled: sim,
    );
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is MonetizationState &&
          runtimeType == other.runtimeType &&
          isPro == other.isPro &&
          billingCycle == other.billingCycle &&
          simulationModeEnabled == other.simulationModeEnabled;

  @override
  int get hashCode =>
      isPro.hashCode ^
      billingCycle.hashCode ^
      simulationModeEnabled.hashCode;
}
```

---

## 3. SQLite Database Architecture & Schema Specification

### 3.1 SQLite Tables & DDL

```sql
-- 1. Enable Foreign Key Constraints
PRAGMA foreign_keys = ON;

-- 2. Accounts Table
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  balance REAL NOT NULL DEFAULT 0.0,
  currency TEXT NOT NULL DEFAULT 'KES',
  institution TEXT,
  account_number_mask TEXT,
  fuliza_overdraft_limit REAL NOT NULL DEFAULT 0.0,
  fuliza_used REAL NOT NULL DEFAULT 0.0,
  color_hex TEXT,
  icon_name TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 3. Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  icon_name TEXT NOT NULL,
  color_hex TEXT NOT NULL,
  is_kenyan_default INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 4. Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  to_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  amount REAL NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  date TEXT NOT NULL,
  note TEXT,
  receipt_path TEXT,
  tags TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 5. Budgets Table
CREATE TABLE IF NOT EXISTS budgets (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  monthly_limit REAL NOT NULL,
  period_month_year TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(category_id, period_month_year)
);

-- 6. Goals Table
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  target_amount REAL NOT NULL,
  current_amount REAL NOT NULL DEFAULT 0.0,
  deadline TEXT,
  account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 7. App Settings & Monetization State Table
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 8. High-Performance Query Indexes
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_budgets_period ON budgets(period_month_year);
CREATE INDEX IF NOT EXISTS idx_goals_account ON goals(account_id);
```

---

### 3.2 Atomic Account Balance Adjustments

A major vulnerability in financial applications is balance desynchronization caused by uncoordinated transaction writes. `DatabaseHelper` must perform all balance adjustments atomically inside SQLite transactions (`db.transaction(...)`).

The required balance impact rules are:

| Action | Transaction Type | Origin Account (`account_id`) | Destination Account (`to_account_id`) |
|---|---|---|---|
| **Add Transaction** | `income` | `balance += amount` | N/A |
| **Add Transaction** | `expense` | `balance -= amount` | N/A |
| **Add Transaction** | `transfer` | `balance -= amount` | `balance += amount` |
| **Delete Transaction** | `income` | `balance -= amount` | N/A |
| **Delete Transaction** | `expense` | `balance += amount` | N/A |
| **Delete Transaction** | `transfer` | `balance += amount` | `balance -= amount` |
| **Update Transaction** | any | Revert old impact | Apply new impact |

#### Fuliza Overdraft Tracking on Balance Updates
For M-Pesa accounts, if `balance < 0`, `fulizaUsed` reflects the drawn overdraft:
`fulizaUsed = (-newBalance).clamp(0.0, fulizaOverdraftLimit)`.
If `newBalance >= 0`, `fulizaUsed = 0.0`.

---

## 4. `DatabaseHelper` Implementation Blueprint

File: `lib/data/datasources/database_helper.dart`

```dart
import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

import '../models/account_model.dart';
import '../models/transaction_model.dart';
import '../models/category_model.dart';
import '../models/budget_model.dart';
import '../models/goal_model.dart';
import '../models/monetization_state.dart';

class DatabaseHelper {
  static const String dbName = 'memobill.db';
  static const int dbVersion = 1;

  static DatabaseHelper? _instance;
  static Database? _database;

  final DatabaseFactory? _customFactory;
  final String? _customPath;

  DatabaseHelper._internal({
    DatabaseFactory? customFactory,
    String? customPath,
  })  : _customFactory = customFactory,
        _customPath = customPath;

  factory DatabaseHelper({
    DatabaseFactory? customFactory,
    String? customPath,
  }) {
    if (customFactory != null || customPath != null) {
      return DatabaseHelper._internal(
        customFactory: customFactory,
        customPath: customPath,
      );
    }
    return _instance ??= DatabaseHelper._internal();
  }

  /// Factory for in-memory unit tests using sqflite_common_ffi
  factory DatabaseHelper.inMemory({DatabaseFactory? factory}) {
    return DatabaseHelper._internal(
      customFactory: factory ?? databaseFactoryFfi,
      customPath: inMemoryDatabasePath,
    );
  }

  Future<Database> get database async {
    if (_database != null && _database!.isOpen) {
      return _database!;
    }
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    final factory = _customFactory ?? databaseFactory;
    final String path = _customPath ?? join(await factory.getDatabasesPath(), dbName);

    return await factory.openDatabase(
      path,
      options: OpenDatabaseOptions(
        version: dbVersion,
        onConfigure: (db) async {
          await db.execute('PRAGMA foreign_keys = ON;');
        },
        onCreate: (db, version) async {
          await _createTables(db);
        },
      ),
    );
  }

  Future<void> _createTables(DatabaseExecutor db) async {
    await db.execute('''
      CREATE TABLE accounts (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        balance REAL NOT NULL DEFAULT 0.0,
        currency TEXT NOT NULL DEFAULT 'KES',
        institution TEXT,
        account_number_mask TEXT,
        fuliza_overdraft_limit REAL NOT NULL DEFAULT 0.0,
        fuliza_used REAL NOT NULL DEFAULT 0.0,
        color_hex TEXT,
        icon_name TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('''
      CREATE TABLE categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        icon_name TEXT NOT NULL,
        color_hex TEXT NOT NULL,
        is_kenyan_default INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('''
      CREATE TABLE transactions (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        to_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
        type TEXT NOT NULL,
        amount REAL NOT NULL,
        category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
        date TEXT NOT NULL,
        note TEXT,
        receipt_path TEXT,
        tags TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('''
      CREATE TABLE budgets (
        id TEXT PRIMARY KEY,
        category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        monthly_limit REAL NOT NULL,
        period_month_year TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(category_id, period_month_year)
      );
    ''');

    await db.execute('''
      CREATE TABLE goals (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        target_amount REAL NOT NULL,
        current_amount REAL NOT NULL DEFAULT 0.0,
        deadline TEXT,
        account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('''
      CREATE TABLE settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    ''');

    await db.execute('CREATE INDEX idx_transactions_date ON transactions(date DESC);');
    await db.execute('CREATE INDEX idx_transactions_account ON transactions(account_id);');
    await db.execute('CREATE INDEX idx_transactions_category ON transactions(category_id);');
    await db.execute('CREATE INDEX idx_budgets_period ON budgets(period_month_year);');
    await db.execute('CREATE INDEX idx_goals_account ON goals(account_id);');
  }

  // --- Account CRUD ---
  Future<List<Account>> getAccounts() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('accounts', orderBy: 'name ASC');
    return maps.map((m) => Account.fromMap(m)).toList();
  }

  Future<Account?> getAccount(String id) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'accounts',
      where: 'id = ?',
      whereArgs: [id],
      limit: 1,
    );
    if (maps.isEmpty) return null;
    return Account.fromMap(maps.first);
  }

  Future<void> insertAccount(Account account) async {
    final db = await database;
    await db.insert('accounts', account.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> updateAccount(Account account) async {
    final db = await database;
    await db.update(
      'accounts',
      account.toMap(),
      where: 'id = ?',
      whereArgs: [account.id],
    );
  }

  Future<void> deleteAccount(String id) async {
    final db = await database;
    await db.delete('accounts', where: 'id = ?', whereArgs: [id]);
  }

  // --- Category CRUD ---
  Future<List<Category>> getCategories() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('categories', orderBy: 'name ASC');
    return maps.map((m) => Category.fromMap(m)).toList();
  }

  Future<void> insertCategory(Category category) async {
    final db = await database;
    await db.insert('categories', category.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> deleteCategory(String id) async {
    final db = await database;
    await db.delete('categories', where: 'id = ?', whereArgs: [id]);
  }

  // --- Transaction CRUD with Atomic Balance Updates ---
  Future<List<Transaction>> getTransactions() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('transactions', orderBy: 'date DESC');
    return maps.map((m) => Transaction.fromMap(m)).toList();
  }

  Future<void> addTransaction(Transaction transaction) async {
    final db = await database;
    await db.transaction((txn) async {
      await txn.insert('transactions', transaction.toMap());
      await _applyBalanceAdjustment(txn, transaction, isReversal: false);
    });
  }

  Future<void> updateTransaction(Transaction newTxn) async {
    final db = await database;
    await db.transaction((txn) async {
      final oldRows = await txn.query('transactions', where: 'id = ?', whereArgs: [newTxn.id]);
      if (oldRows.isNotEmpty) {
        final oldTxn = Transaction.fromMap(oldRows.first);
        await _applyBalanceAdjustment(txn, oldTxn, isReversal: true);
      }
      await txn.update('transactions', newTxn.toMap(), where: 'id = ?', whereArgs: [newTxn.id]);
      await _applyBalanceAdjustment(txn, newTxn, isReversal: false);
    });
  }

  Future<void> deleteTransaction(String id) async {
    final db = await database;
    await db.transaction((txn) async {
      final rows = await txn.query('transactions', where: 'id = ?', whereArgs: [id]);
      if (rows.isNotEmpty) {
        final oldTxn = Transaction.fromMap(rows.first);
        await _applyBalanceAdjustment(txn, oldTxn, isReversal: true);
      }
      await txn.delete('transactions', where: 'id = ?', whereArgs: [id]);
    });
  }

  Future<void> _applyBalanceAdjustment(
    TransactionExecutor txn,
    Transaction txnItem, {
    required bool isReversal,
  }) async {
    final factor = isReversal ? -1.0 : 1.0;

    switch (txnItem.type) {
      case TransactionType.income:
        await _adjustAccountBalance(txn, txnItem.accountId, txnItem.amount * factor);
        break;

      case TransactionType.expense:
        await _adjustAccountBalance(txn, txnItem.accountId, -txnItem.amount * factor);
        break;

      case TransactionType.transfer:
        await _adjustAccountBalance(txn, txnItem.accountId, -txnItem.amount * factor);
        if (txnItem.toAccountId != null) {
          await _adjustAccountBalance(txn, txnItem.toAccountId!, txnItem.amount * factor);
        }
        break;
    }
  }

  Future<void> _adjustAccountBalance(TransactionExecutor txn, String accountId, double delta) async {
    final rows = await txn.query('accounts', where: 'id = ?', whereArgs: [accountId]);
    if (rows.isEmpty) return;

    final account = Account.fromMap(rows.first);
    final newBalance = account.balance + delta;

    double newFulizaUsed = account.fulizaUsed;
    if (account.type == AccountType.mpesa && account.fulizaOverdraftLimit > 0) {
      if (newBalance < 0) {
        newFulizaUsed = (-newBalance).clamp(0.0, account.fulizaOverdraftLimit);
      } else {
        newFulizaUsed = 0.0;
      }
    }

    await txn.update(
      'accounts',
      {
        'balance': newBalance,
        'fuliza_used': newFulizaUsed,
        'updated_at': DateTime.now().toUtc().toIso8601String(),
      },
      where: 'id = ?',
      whereArgs: [accountId],
    );
  }

  // --- Budgets CRUD ---
  Future<List<Budget>> getBudgets({String? periodMonthYear}) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = periodMonthYear != null
        ? await db.query('budgets', where: 'period_month_year = ?', whereArgs: [periodMonthYear])
        : await db.query('budgets');
    return maps.map((m) => Budget.fromMap(m)).toList();
  }

  Future<void> insertBudget(Budget budget) async {
    final db = await database;
    await db.insert('budgets', budget.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> deleteBudget(String id) async {
    final db = await database;
    await db.delete('budgets', where: 'id = ?', whereArgs: [id]);
  }

  // --- Goals CRUD ---
  Future<List<Goal>> getGoals() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('goals');
    return maps.map((m) => Goal.fromMap(m)).toList();
  }

  Future<void> insertGoal(Goal goal) async {
    final db = await database;
    await db.insert('goals', goal.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> deleteGoal(String id) async {
    final db = await database;
    await db.delete('goals', where: 'id = ?', whereArgs: [id]);
  }

  // --- Settings & Monetization State ---
  Future<MonetizationState> getMonetizationState() async {
    final db = await database;
    final rows = await db.query('settings', where: 'key = ?', whereArgs: ['monetization_state']);
    if (rows.isEmpty) return const MonetizationState();
    return MonetizationState.fromMap({'is_pro': int.tryParse(rows.first['value'] as String) ?? 0});
  }

  Future<void> saveMonetizationState(MonetizationState state) async {
    final db = await database;
    await db.insert(
      'settings',
      {
        'key': 'monetization_state',
        'value': state.isPro ? '1' : '0',
        'updated_at': DateTime.now().toUtc().toIso8601String(),
      },
      conflictAlgorithm: ConflictAlgorithm.replace,
    );
  }

  // Close & Clean
  Future<void> close() async {
    if (_database != null && _database!.isOpen) {
      await _database!.close();
      _database = null;
    }
  }
}
```

---

## 5. Unit Testing Architecture with `sqflite_common_ffi`

### 5.1 FFI Test Initialization Standard
Unit tests running via `flutter test` execute on the host development OS (macOS, Linux, Windows), where standard mobile channel SQLite (`sqflite`) is unavailable. The project must use `sqflite_common_ffi` with `sqfliteFfiInit()` and `databaseFactory = databaseFactoryFfi;` in `setUpAll()`.

### 5.2 Unit Test Blueprint 1: Model Serialization (`test/unit/models_serialization_test.dart`)

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/transaction_model.dart';
import 'package:memobill/data/models/category_model.dart';
import 'package:memobill/data/models/budget_model.dart';
import 'package:memobill/data/models/goal_model.dart';
import 'package:memobill/data/models/monetization_state.dart';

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
      expect(restored.fulizaOverdraftLimit, 10000.0);
      expect(restored.fulizaUsed, 1500.0);
      expect(restored.isOverdrawn, true);
      expect(restored.availableBalance, 4500.50 + (10000.0 - 1500.0));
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
    });
  });

  group('Transaction Model Tests', () {
    test('toMap and fromMap roundtrips tags and date timestamps', () {
      final date = DateTime.utc(2026, 11, 2, 14, 30);
      final txn = Transaction(
        id: 'txn_101',
        accountId: 'acc_mpesa_1',
        toAccountId: 'acc_bank_1',
        type: TransactionType.transfer,
        amount: 2500.0,
        categoryId: 'transfer',
        date: date,
        note: 'PesaLink transfer to KCB',
        tags: ['transfer', 'bank'],
      );

      final map = txn.toMap();
      final restored = Transaction.fromMap(map);

      expect(restored.id, 'txn_101');
      expect(restored.isTransfer, true);
      expect(restored.toAccountId, 'acc_bank_1');
      expect(restored.amount, 2500.0);
      expect(restored.tags, ['transfer', 'bank']);
      expect(restored.date.isAtSameMomentAs(date), true);
    });
  });

  group('Budget Model Tests', () {
    test('Calculates remaining, progress, and warnings accurately', () {
      const budget = Budget(
        id: 'b_groceries',
        categoryId: 'groceries_food',
        monthlyLimit: 10000.0,
        periodMonthYear: '2026-11',
      );

      expect(budget.remaining(5000.0), 5000.0);
      expect(budget.progress(5000.0), 0.5);
      expect(budget.isWarning(5000.0), false);
      expect(budget.isOverspent(5000.0), false);

      // 80% threshold warning
      expect(budget.isWarning(8000.0), true);
      expect(budget.isWarning(10000.0), true);

      // Overspent
      expect(budget.isOverspent(10500.0), true);
      expect(budget.remaining(10500.0), 0.0);
    });
  });

  group('MonetizationState Model Tests', () {
    test('Evaluates active Pro status and lifetime access', () {
      const freeState = MonetizationState();
      expect(freeState.isActivePro, false);

      final activeTrial = MonetizationState(
        isPro: true,
        proExpiresAt: DateTime.now().add(const Duration(days: 14)),
        billingCycle: 'yearly',
      );
      expect(activeTrial.isActivePro, true);
      expect(activeTrial.isLifetime, false);

      const lifetime = MonetizationState(
        isPro: true,
        billingCycle: 'lifetime',
      );
      expect(lifetime.isActivePro, true);
      expect(lifetime.isLifetime, true);
    });
  });
}
```

### 5.3 Unit Test Blueprint 2: Database Persistence & Atomic Balances (`test/unit/database_helper_test.dart`)

```dart
import 'package:flutter_test/flutter_test.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';
import 'package:memobill/data/datasources/database_helper.dart';
import 'package:memobill/data/models/account_model.dart';
import 'package:memobill/data/models/category_model.dart';
import 'package:memobill/data/models/transaction_model.dart';
import 'package:memobill/data/models/budget_model.dart';
import 'package:memobill/data/models/goal_model.dart';

void main() {
  setUpAll(() {
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
  });

  late DatabaseHelper dbHelper;

  setUp(() async {
    dbHelper = DatabaseHelper.inMemory();
  });

  tearDown(() async {
    await dbHelper.close();
  });

  group('DatabaseHelper In-Memory SQLite CRUD Tests', () {
    test('Initializes tables and performs Account CRUD', () async {
      final account = Account(
        id: 'acc_1',
        name: 'KCB Checking',
        type: AccountType.bank,
        balance: 15000.0,
      );

      await dbHelper.insertAccount(account);
      final accounts = await dbHelper.getAccounts();
      expect(accounts.length, 1);
      expect(accounts.first.name, 'KCB Checking');
      expect(accounts.first.balance, 15000.0);

      // Update
      final updated = account.copyWith(balance: 18000.0);
      await dbHelper.updateAccount(updated);
      final fetched = await dbHelper.getAccount('acc_1');
      expect(fetched?.balance, 18000.0);

      // Delete
      await dbHelper.deleteAccount('acc_1');
      final remaining = await dbHelper.getAccounts();
      expect(remaining.isEmpty, true);
    });

    test('Atomically updates account balance on transaction add, edit, and delete', () async {
      // 1. Setup Account and Category
      final account = Account(
        id: 'acc_mpesa',
        name: 'M-Pesa',
        type: AccountType.mpesa,
        balance: 5000.0,
        fulizaOverdraftLimit: 2000.0,
      );
      await dbHelper.insertAccount(account);

      const category = Category(
        id: 'cat_groceries',
        name: 'Mama Mboga',
        type: CategoryType.expense,
        iconName: 'shopping-bag',
        colorHex: '#10B981',
      );
      await dbHelper.insertCategory(category);

      // 2. Add Expense Transaction: 1,500 KES
      final txn = Transaction(
        id: 'txn_1',
        accountId: 'acc_mpesa',
        type: TransactionType.expense,
        amount: 1500.0,
        categoryId: 'cat_groceries',
        date: DateTime.now(),
      );
      await dbHelper.addTransaction(txn);

      var updatedAcc = await dbHelper.getAccount('acc_mpesa');
      expect(updatedAcc?.balance, 3500.0); // 5000 - 1500 = 3500

      // 3. Edit Expense Transaction from 1,500 to 2,000 KES
      final editedTxn = txn.copyWith(amount: 2000.0);
      await dbHelper.updateTransaction(editedTxn);

      updatedAcc = await dbHelper.getAccount('acc_mpesa');
      expect(updatedAcc?.balance, 3000.0); // 5000 - 2000 = 3000

      // 4. Delete Expense Transaction (Rollback)
      await dbHelper.deleteTransaction('txn_1');

      updatedAcc = await dbHelper.getAccount('acc_mpesa');
      expect(updatedAcc?.balance, 5000.0); // Reverted back to 5000
    });

    test('Atomically adjusts balances for internal transfer between accounts', () async {
      final acc1 = Account(id: 'a1', name: 'M-Pesa', type: AccountType.mpesa, balance: 10000.0);
      final acc2 = Account(id: 'a2', name: 'Bank', type: AccountType.bank, balance: 5000.0);
      await dbHelper.insertAccount(acc1);
      await dbHelper.insertAccount(acc2);

      const cat = Category(
        id: 'cat_transfer',
        name: 'Transfer',
        type: CategoryType.expense,
        iconName: 'arrows-horizontal',
        colorHex: '#2563EB',
      );
      await dbHelper.insertCategory(cat);

      final transfer = Transaction(
        id: 't_transfer',
        accountId: 'a1',
        toAccountId: 'a2',
        type: TransactionType.transfer,
        amount: 3000.0,
        categoryId: 'cat_transfer',
        date: DateTime.now(),
      );
      await dbHelper.addTransaction(transfer);

      final r1 = await dbHelper.getAccount('a1');
      final r2 = await dbHelper.getAccount('a2');
      expect(r1?.balance, 7000.0); // 10000 - 3000
      expect(r2?.balance, 8000.0); // 5000 + 3000
    });
  });
}
```

---

## 6. Synthesis with Milestone 2 Collaborators

| Collaborator | Interface Contract | Dependency Alignment |
|---|---|---|
| **M2 Explorer 2** (Localization & Defaults) | `KenyanDefaults` creates initial instances of `Account` and `Category`. | M2 Explorer 2 references `Account`, `AccountType`, `Category`, `CategoryType` models as defined above. |
| **M2 Explorer 3** (Calculator & Repository) | `FinanceRepository` abstracts `DatabaseHelper` calls and feeds `FinancialCalculator`. | M2 Explorer 3 repository implementation invokes `DatabaseHelper` CRUD operations and relies on atomic balance adjustments. |
| **Monetization Service** (M4 preparation) | `MonetizationState` model persists Pro status and simulation toggle. | Model provides `isActivePro` evaluation and SQLite `settings` table persistence. |

---

*End of Milestone 2 Domain Models & SQLite Database Architecture Analysis.*
