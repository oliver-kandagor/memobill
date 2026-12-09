import 'package:flutter/material.dart';
import '../constants/app_colors.dart';

/// ThemeExtension providing type-safe, theme-aware access to the 4 semantic signals:
/// Positive (Income), Negative (Expense/Overdraft), Warning (Thresholds), and Accent (Transfers/Info).
class SemanticColors extends ThemeExtension<SemanticColors> {
  final Color positive;
  final Color positiveText;
  final Color positiveTint;

  final Color negative;
  final Color negativeText;
  final Color negativeTint;

  final Color warning;
  final Color warningText;
  final Color warningTint;

  final Color accent;
  final Color accentText;
  final Color accentTint;

  const SemanticColors({
    required this.positive,
    required this.positiveText,
    required this.positiveTint,
    required this.negative,
    required this.negativeText,
    required this.negativeTint,
    required this.warning,
    required this.warningText,
    required this.warningTint,
    required this.accent,
    required this.accentText,
    required this.accentTint,
  });

  static const light = SemanticColors(
    positive: AppColors.positive,
    positiveText: AppColors.positiveLightText,
    positiveTint: AppColors.positiveTint,
    negative: AppColors.negative,
    negativeText: AppColors.negativeLightText,
    negativeTint: AppColors.negativeTint,
    warning: AppColors.warning,
    warningText: AppColors.warningLightText,
    warningTint: AppColors.warningTint,
    accent: AppColors.accent,
    accentText: AppColors.accentLightText,
    accentTint: AppColors.accentTint,
  );

  static const dark = SemanticColors(
    positive: AppColors.positive,
    positiveText: AppColors.positiveDarkText,
    positiveTint: AppColors.positiveTint,
    negative: AppColors.negative,
    negativeText: AppColors.negativeDarkText,
    negativeTint: AppColors.negativeTint,
    warning: AppColors.warning,
    warningText: AppColors.warningDarkText,
    warningTint: AppColors.warningTint,
    accent: AppColors.accent,
    accentText: AppColors.accentDarkText,
    accentTint: AppColors.accentTint,
  );

  @override
  SemanticColors copyWith({
    Color? positive,
    Color? positiveText,
    Color? positiveTint,
    Color? negative,
    Color? negativeText,
    Color? negativeTint,
    Color? warning,
    Color? warningText,
    Color? warningTint,
    Color? accent,
    Color? accentText,
    Color? accentTint,
  }) {
    return SemanticColors(
      positive: positive ?? this.positive,
      positiveText: positiveText ?? this.positiveText,
      positiveTint: positiveTint ?? this.positiveTint,
      negative: negative ?? this.negative,
      negativeText: negativeText ?? this.negativeText,
      negativeTint: negativeTint ?? this.negativeTint,
      warning: warning ?? this.warning,
      warningText: warningText ?? this.warningText,
      warningTint: warningTint ?? this.warningTint,
      accent: accent ?? this.accent,
      accentText: accentText ?? this.accentText,
      accentTint: accentTint ?? this.accentTint,
    );
  }

  @override
  SemanticColors lerp(ThemeExtension<SemanticColors>? other, double t) {
    if (other is! SemanticColors) return this;
    return SemanticColors(
      positive: Color.lerp(positive, other.positive, t)!,
      positiveText: Color.lerp(positiveText, other.positiveText, t)!,
      positiveTint: Color.lerp(positiveTint, other.positiveTint, t)!,
      negative: Color.lerp(negative, other.negative, t)!,
      negativeText: Color.lerp(negativeText, other.negativeText, t)!,
      negativeTint: Color.lerp(negativeTint, other.negativeTint, t)!,
      warning: Color.lerp(warning, other.warning, t)!,
      warningText: Color.lerp(warningText, other.warningText, t)!,
      warningTint: Color.lerp(warningTint, other.warningTint, t)!,
      accent: Color.lerp(accent, other.accent, t)!,
      accentText: Color.lerp(accentText, other.accentText, t)!,
      accentTint: Color.lerp(accentTint, other.accentTint, t)!,
    );
  }
}

extension SemanticThemeContext on BuildContext {
  SemanticColors get semantic =>
      Theme.of(this).extension<SemanticColors>() ?? SemanticColors.light;
}
