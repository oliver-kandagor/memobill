import 'dart:convert';
import 'package:flutter/foundation.dart';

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

@immutable
class Transaction {
  final String id;
  final String accountId; // Origin account ID
  final String? toAccountId; // Destination account ID (for transfers)
  final TransactionType type;
  final double amount; // Strictly positive (> 0.0)
  final String categoryId; // Foreign key to Category
  final DateTime date; // Date & time of transaction
  final String? note; // Note / Merchant / Paybill / Till Number
  final String? receiptPath; // Local path to attached receipt photo
  final List<String> tags; // e.g. ["work", "tax", "groceries"]
  final DateTime createdAt;
  final DateTime updatedAt;

  Transaction({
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
  })  : createdAt = createdAt ?? DateTime.now(),
        updatedAt = updatedAt ?? DateTime.now();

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
            parsedTags = str
                .split(',')
                .map((e) => e.trim())
                .where((e) => e.isNotEmpty)
                .toList();
          }
        } else if (str.isNotEmpty) {
          parsedTags = str
              .split(',')
              .map((e) => e.trim())
              .where((e) => e.isNotEmpty)
              .toList();
        }
      }
    }

    return Transaction(
      id: map['id'] as String,
      accountId: (map['account_id'] ?? map['accountId']) as String,
      toAccountId: (map['to_account_id'] ?? map['toAccountId']) as String?,
      type: TransactionType.fromString(map['type'] as String),
      amount: ((map['amount'] as num?)?.toDouble()) ?? 0.0,
      categoryId: (map['category_id'] ?? map['categoryId']) as String,
      date: map['date'] != null
          ? DateTime.parse(map['date'] as String)
          : DateTime.now(),
      note: map['note'] as String?,
      receiptPath: (map['receipt_path'] ?? map['receiptPath']) as String?,
      tags: parsedTags,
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
