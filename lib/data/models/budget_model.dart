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

  Budget({
    required this.id,
    required this.categoryId,
    required this.monthlyLimit,
    required this.periodMonthYear,
    this.notes,
    DateTime? createdAt,
    DateTime? updatedAt,
  })  : createdAt = createdAt ?? DateTime.now(),
        updatedAt = updatedAt ?? DateTime.now();

  // Business Calculation Helpers
  double remaining(double spent) =>
      (monthlyLimit - spent).clamp(0.0, double.infinity);

  double progress(double spent) =>
      monthlyLimit > 0 ? (spent / monthlyLimit) : 0.0;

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
      monthlyLimit:
          ((map['monthly_limit'] ?? map['monthlyLimit']) as num).toDouble(),
      periodMonthYear:
          (map['period_month_year'] ?? map['periodMonthYear']) as String,
      notes: map['notes'] as String?,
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
