import 'dart:convert';
import 'package:flutter/foundation.dart';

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

@immutable
class Category {
  final String id;
  final String name; // e.g. "Mama Mboga & Groceries"
  final CategoryType type;
  final String iconName; // e.g. "shopping-bag", "zap"
  final String colorHex; // e.g. "#10B981"
  final bool isKenyanDefault;
  final List<String> subcategories;
  final DateTime createdAt;
  final DateTime updatedAt;

  Category({
    required this.id,
    required this.name,
    required this.type,
    required this.iconName,
    required this.colorHex,
    this.isKenyanDefault = true,
    this.subcategories = const [],
    DateTime? createdAt,
    DateTime? updatedAt,
  })  : createdAt = createdAt ?? DateTime.now(),
        updatedAt = updatedAt ?? DateTime.now();

  bool get isCustom => !isKenyanDefault;

  Category copyWith({
    String? id,
    String? name,
    CategoryType? type,
    String? iconName,
    String? colorHex,
    bool? isKenyanDefault,
    List<String>? subcategories,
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
      subcategories: subcategories ?? this.subcategories,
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
      'subcategories': jsonEncode(subcategories),
      'created_at': createdAt.toUtc().toIso8601String(),
      'updated_at': updatedAt.toUtc().toIso8601String(),
    };
  }

  factory Category.fromMap(Map<String, dynamic> map) {
    final rawDefault = map['is_kenyan_default'] ?? map['isKenyanDefault'];
    final bool isDefault = rawDefault is int
        ? rawDefault == 1
        : (rawDefault is bool ? rawDefault : true);

    List<String> parsedSubcategories = [];
    final rawSub = map['subcategories'];
    if (rawSub != null) {
      if (rawSub is List) {
        parsedSubcategories = rawSub.map((e) => e.toString()).toList();
      } else if (rawSub is String) {
        final str = rawSub.trim();
        if (str.startsWith('[')) {
          try {
            final decoded = jsonDecode(str) as List;
            parsedSubcategories = decoded.map((e) => e.toString()).toList();
          } catch (_) {}
        }
      }
    }

    return Category(
      id: map['id'] as String,
      name: map['name'] as String,
      type: CategoryType.fromString(map['type'] as String),
      iconName: (map['icon_name'] ?? map['iconName']) as String,
      colorHex: (map['color_hex'] ?? map['colorHex']) as String,
      isKenyanDefault: isDefault,
      subcategories: parsedSubcategories,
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
      other is Category &&
          runtimeType == other.runtimeType &&
          id == other.id &&
          name == other.name &&
          type == other.type &&
          isKenyanDefault == other.isKenyanDefault;

  @override
  int get hashCode =>
      id.hashCode ^ name.hashCode ^ type.hashCode ^ isKenyanDefault.hashCode;
}
