import 'package:flutter/foundation.dart';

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

  Account({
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
  })  : createdAt = createdAt ?? DateTime.now(),
        updatedAt = updatedAt ?? DateTime.now();

  // Business Logic Getters
  bool get isOverdrawn => balance < 0 || fulizaUsed > 0;

  double get availableBalance {
    if (type == AccountType.mpesa && fulizaOverdraftLimit > 0) {
      final remainingOverdraft =
          (fulizaOverdraftLimit - fulizaUsed).clamp(0.0, fulizaOverdraftLimit);
      if (balance < 0) {
        return remainingOverdraft;
      }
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
      accountNumberMask:
          (map['account_number_mask'] ?? map['accountNumberMask']) as String?,
      fulizaOverdraftLimit: ((map['fuliza_overdraft_limit'] ??
                  map['fulizaOverdraftLimit']) as num?)
              ?.toDouble() ??
          0.0,
      fulizaUsed:
          ((map['fuliza_used'] ?? map['fulizaUsed']) as num?)?.toDouble() ??
              0.0,
      colorHex: (map['color_hex'] ?? map['colorHex']) as String?,
      iconName: (map['icon_name'] ?? map['iconName']) as String?,
      createdAt: map['created_at'] != null
          ? DateTime.parse(map['created_at'] as String)
          : (map['createdAt'] != null
              ? DateTime.parse(map['createdAt'] as String)
              : DateTime.now()),
      updatedAt: map['updated_at'] != null
          ? DateTime.parse(map['updated_at'] as String)
          : (map['updatedAt'] != null
              ? DateTime.parse(map['updatedAt'] as String)
              : DateTime.now()),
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
