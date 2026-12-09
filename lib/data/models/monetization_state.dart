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
      simulationModeEnabled:
          simulationModeEnabled ?? this.simulationModeEnabled,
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
    final bool pro =
        rawPro is int ? rawPro == 1 : (rawPro is bool ? rawPro : false);

    final rawSim =
        map['simulation_mode_enabled'] ?? map['simulationModeEnabled'];
    final bool sim =
        rawSim is int ? rawSim == 1 : (rawSim is bool ? rawSim : false);

    final expStr = (map['pro_expires_at'] ?? map['proExpiresAt']) as String?;

    return MonetizationState(
      isPro: pro,
      proExpiresAt: expStr != null ? DateTime.parse(expStr) : null,
      billingCycle:
          (map['billing_cycle'] ?? map['billingCycle'] ?? 'none') as String,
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
          simulationModeEnabled == other.simulationModeEnabled &&
          proExpiresAt == other.proExpiresAt;

  @override
  int get hashCode =>
      isPro.hashCode ^
      billingCycle.hashCode ^
      simulationModeEnabled.hashCode ^
      proExpiresAt.hashCode;
}
