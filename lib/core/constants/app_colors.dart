import 'package:flutter/material.dart';

/// Central color tokens for Memobill following the minimalist monochrome
/// design system ("soft shell, pixel core") adapted from Monsey.
class AppColors {
  AppColors._();

  // --- Strict Monochrome: Light Mode ("Paper") ---
  static const Color lightBackground = Color(0xFFFFFFFF);
  static const Color lightSurface = Color(0xFFF5F5F5);
  static const Color lightElevated = Color(0xFFEBEBEB);
  static const Color lightOverlay = Color(0xFFD9D9D9);
  static const Color lightBorder = Color(0xFFE5E5E5);
  static const Color lightBorderStrong = Color(0xFF737373);
  static const Color lightTextPrimary = Color(0xFF0A0A0A);
  static const Color lightTextSecondary = Color(0xFF525252);
  static const Color lightTextMuted = Color(0xFF737373);
  static const Color lightInverseSurface = Color(0xFF0A0A0A);
  static const Color lightInverseText = Color(0xFFFFFFFF);

  // --- Strict Monochrome: Dark Mode ("LED" / OLED) ---
  static const Color darkBackground = Color(0xFF000000);
  static const Color darkSurface = Color(0xFF0E0E0F);
  static const Color darkElevated = Color(0xFF18181A);
  static const Color darkOverlay = Color(0xFF232326);
  static const Color darkBorder = Color(0xFF262626);
  static const Color darkBorderStrong = Color(0xFF3A3A3F);
  static const Color darkTextPrimary = Color(0xFFF2F2F2);
  static const Color darkTextSecondary = Color(0xFFA1A1A6);
  static const Color darkTextMuted = Color(0xFF8E8E93);
  static const Color darkInverseSurface = Color(0xFFF2F2F2);
  static const Color darkInverseText = Color(0xFF0A0A0A);

  // --- 4 Semantic Signals (State-Only) ---
  // Positive / Income / In-flow
  static const Color positive = Color(0xFF16A34A);
  static const Color positiveLightText = Color(0xFF0A7A3D);
  static const Color positiveDarkText = Color(0xFF3DDC84);
  static const Color positiveTint = Color(0x1A16A34A); // 10%

  // Expense / Negative / Overdraft
  static const Color negative = Color(0xFFDC2626);
  static const Color negativeLightText = Color(0xFFD12C2C);
  static const Color negativeDarkText = Color(0xFFFF5A4F);
  static const Color negativeTint = Color(0x1ADC2626); // 10%

  // Warning / Budget Threshold (≥80%) / Expiry
  static const Color warning = Color(0xFFEA580C);
  static const Color warningLightText = Color(0xFF8A6100);
  static const Color warningDarkText = Color(0xFFFFD60A);
  static const Color warningTint = Color(0x1FEA580C); // 12%

  // Accent / Action / Transfers / Info
  static const Color accent = Color(0xFF2563EB);
  static const Color accentLightText = Color(0xFF1F5FE0);
  static const Color accentDarkText = Color(0xFF5B8CFF);
  static const Color accentTint = Color(0x142563EB); // 8%

  // Focus ring
  static const Color focusRing = Color(0xFF2563EB);
}
