# Analysis & Technical Specification: Milestone 1 Theme & Shell Navigation

**Author**: teamwork_explorer (`m1_explorer_3`)  
**Target Milestone**: Milestone 1 (App Foundation, Theme & Brand Integration)  
**Deliverable Scope**: `AppColors`, `AppTheme`, `MainShell` layout, `go_router` routing, placeholder screens, and widget test specifications.  
**Reference Authority**: `/Users/kanda/Music/memobill/monsey-claude-html/` & `/Users/kanda/Music/memobill/PROJECT.md`  

---

## 1. Executive Summary

Milestone 1 establishes the visual and structural bedrock of Memobill:
1. **Monochrome Design Philosophy ("Soft Shell, Pixel Core")**:
   - A strict monochrome palette (95% of all surfaces) featuring pure white (`#FFFFFF`) and warm grays in Light Mode ("Paper"), and true OLED black (`#000000`) with surface lightness elevation in Dark Mode ("LED").
   - 4 high-contrast semantic signals reserved exclusively for status indication:
     - **Positive / Income**: `#16A34A` (Light text: `#0A7A3D`, Dark: `#3DDC84`)
     - **Expense / Negative**: `#DC2626` (Light text: `#D12C2C`, Dark: `#FF5A4F`)
     - **Warning / Budget Alert**: `#EA580C` (Light text: `#8A6100`, Dark: `#FFD60A`)
     - **Accent / Action / Info**: `#2563EB` (Light text: `#1F5FE0`, Dark: `#5B8CFF`)
   - Clean typography with OpenType tabular digits (`FontFeature.tabularFigures()`, `FontFeature.slashedZero()`) ensuring fixed-width alignment for financial tables, ledger rows, and digital readouts.
2. **Persistent Navigation Shell (`MainShell`)**:
   - 4 primary tabs: **Home**, **Analysis**, **Plan**, **Assets** with outline/filled icon toggling.
   - Signature floating pill container (`borderRadius: 9999px`) with subtle borders and shadows.
   - High-contrast Center ⊕ Floating Action Button (black circle with white plus in Light; white circle with black plus in Dark) dedicated to rapid transaction capture.
3. **Declarative Routing via `go_router`**:
   - `StatefulShellRoute.indexedStack` preserving individual tab states, scroll positions, and user context.
   - Top-level `/splash` route transitioning seamlessly to `/home`.
   - Inset modal sheet navigation for `/entry` (quick capture) and `/upgrade` (Pro features).
4. **Comprehensive Widget Testing**:
   - Dedicated widget test suites in `test/widget/main_shell_test.dart` and `test/widget/app_theme_test.dart` validating tab switching, FAB presence, modal display, theme colors, contrast ratios, and tabular figures.

---

## 2. Design Token Architecture & `AppColors`

### 2.1 Palette Specifications

The reference implementation (`monsey-claude-html/tokens/colors.css`) enforces a dual-mode monochrome architecture where 95% of screens rely purely on grayscale tones, reserving color solely for functional signals.

| Token | Light Mode ("Paper") | Dark Mode ("LED" / OLED) | Usage / Context |
|---|---|---|---|
| **Background Base** | `#FFFFFF` | `#000000` | Root scaffold background |
| **Surface / Card** | `#F5F5F5` | `#0E0E0F` | Primary cards, list containers |
| **Surface Elevated** | `#EBEBEB` | `#18181A` | Floating bars, secondary tiles |
| **Surface Overlay** | `#D9D9D9` | `#232326` | Dialogs, bottom sheets, input fills |
| **Border Subtle** | `#E5E5E5` | `#262626` | Dividers, card strokes |
| **Border Strong** | `#737373` | `#3A3A3F` | Interactive controls, inputs (WCAG 1.4.11 ≥ 3:1) |
| **Text Primary** | `#0A0A0A` | `#F2F2F2` | Headings, hero readouts, primary labels |
| **Text Secondary** | `#525252` | `#A1A1A6` | Subtitles, helper text |
| **Text Muted / Pivot**| `#737373` | `#8E8E93` | Dates, placeholders, secondary captions (WCAG AA ≥ 4.5:1) |
| **Inverse Surface** | `#0A0A0A` | `#F2F2F2` | Center ⊕ FAB, dark badges, toasts |
| **Inverse Text** | `#FFFFFF` | `#0A0A0A` | Content on inverse surfaces |

### 2.2 The 4 Semantic Signals

Semantic colors must **never** be used decoratively. They convey immediate financial meaning:

1. **Positive Signal (Income / Cash In / Under Budget)**:
   - Base Hex: `#16A34A`
   - Light Mode Text: `#0A7A3D`
   - Dark Mode Text: `#3DDC84`
   - Background Tint: `Color(0x1A16A34A)` (10% opacity)
2. **Negative Signal (Expense / Overspent / Overdraft / Fuliza)**:
   - Base Hex: `#DC2626`
   - Light Mode Text: `#D12C2C`
   - Dark Mode Text: `#FF5A4F`
   - Background Tint: `Color(0x1ADC2626)` (10% opacity)
3. **Warning Signal (Budget ≥ 80% / Bill Due Soon / Quota Near)**:
   - Base Hex: `#EA580C`
   - Light Mode Text: `#8A6100`
   - Dark Mode Text: `#FFD60A`
   - Background Tint: `Color(0x1FEA580C)` (12% opacity)
4. **Accent / Action / Info Signal (Inter-Wallet Transfers / Active Focus / Links)**:
   - Base Hex: `#2563EB`
   - Light Mode Text: `#1F5FE0`
   - Dark Mode Text: `#5B8CFF`
   - Background Tint: `Color(0x142563EB)` (8% opacity)

### 2.3 `AppColors` Code Architecture (`lib/core/constants/app_colors.dart`)

```dart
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
```

---

## 3. Shape, Spacing & Typography Architecture: `AppTheme`

### 3.1 Shape & Spacing Tokens (`lib/core/constants/app_spacing.dart`)

"Soft Shell, Pixel Core" pairs rounded container silhouettes with sharp data readouts:

```dart
import 'package:flutter/material.dart';

class AppSpacing {
  AppSpacing._();

  // Base 4px Rhythm
  static const double space2 = 2.0;
  static const double space4 = 4.0;
  static const double space8 = 8.0;
  static const double space12 = 12.0;
  static const double space16 = 16.0;
  static const double space20 = 20.0;
  static const double space24 = 24.0;
  static const double space32 = 32.0;
  static const double space48 = 48.0;
  static const double space64 = 64.0;

  // Radius Hierarchy
  static const double radiusNone = 0.0;    // Charts, pixel blocks, receipt perforations
  static const double radiusXs = 4.0;      // Badges, tags
  static const double radiusSm = 8.0;      // Text fields, small thumbnails
  static const double radiusMd = 12.0;     // Dense cards, keypad keys
  static const double radiusLg = 16.0;     // Standard cards, dialogs
  static const double radiusXl = 24.0;     // Bottom sheets, navigation pill
  static const double radiusFull = 9999.0; // Stadium buttons, chips, FAB ⊕

  // Layout Dimensions
  static const double touchTargetMin = 48.0;
  static const double buttonHeight = 48.0;
  static const double navBarHeight = 64.0;
  static const double fabSize = 52.0;
}
```

### 3.2 Theme Extension for Semantic Signals

Flutter's `ThemeExtension` provides type-safe, theme-aware access to our 4 semantic signals:

```dart
import 'package:flutter/material.dart';
import '../constants/app_colors.dart';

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
```

### 3.3 `AppTheme` Definition (`lib/core/theme/app_theme.dart`)

```dart
import 'dart:ui';
import 'package:flutter/material.dart';
import '../constants/app_colors.dart';
import '../constants/app_spacing.dart';
import 'semantic_colors.dart';

class AppTheme {
  AppTheme._();

  // Tabular figures and slashed zero for financial numbers
  static const List<FontFeature> financialFontFeatures = [
    FontFeature.tabularFigures(),
    FontFeature.slashedZero(),
  ];

  static TextStyle financialStyle({
    required TextStyle baseStyle,
    bool isMonospace = true,
  }) {
    return baseStyle.copyWith(
      fontFamily: isMonospace ? 'monospace' : null,
      fontFeatures: financialFontFeatures,
    );
  }

  // --- Light Theme ("Paper") ---
  static ThemeData get lightTheme {
    final textTheme = _buildTextTheme(
      primaryColor: AppColors.lightTextPrimary,
      secondaryColor: AppColors.lightTextSecondary,
      mutedColor: AppColors.lightTextMuted,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: AppColors.lightBackground,
      colorScheme: const ColorScheme.light(
        primary: AppColors.lightTextPrimary,
        onPrimary: AppColors.lightInverseText,
        secondary: AppColors.lightTextSecondary,
        surface: AppColors.lightSurface,
        onSurface: AppColors.lightTextPrimary,
        error: AppColors.negative,
        onError: Colors.white,
      ),
      cardTheme: CardTheme(
        color: AppColors.lightSurface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
          side: const BorderSide(color: AppColors.lightBorder, width: 1),
        ),
        margin: EdgeInsets.zero,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.lightBackground,
        foregroundColor: AppColors.lightTextPrimary,
        elevation: 0,
        centerTitle: false,
        scrolledUnderElevation: 0,
      ),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: AppColors.lightBackground,
        modalBackgroundColor: AppColors.lightBackground,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AppSpacing.radiusXl),
          ),
        ),
        clipBehavior: Clip.antiAliasWithSaveLayer,
      ),
      floatingActionButtonTheme: const FloatingActionButtonThemeData(
        backgroundColor: AppColors.lightInverseSurface,
        foregroundColor: AppColors.lightInverseText,
        elevation: 2,
        focusElevation: 4,
        shape: CircleBorder(),
      ),
      dividerTheme: const DividerThemeData(
        color: AppColors.lightBorder,
        thickness: 1,
        space: 1,
      ),
      textTheme: textTheme,
      extensions: const [
        SemanticColors.light,
      ],
    );
  }

  // --- Dark Theme ("LED" / OLED) ---
  static ThemeData get darkTheme {
    final textTheme = _buildTextTheme(
      primaryColor: AppColors.darkTextPrimary,
      secondaryColor: AppColors.darkTextSecondary,
      mutedColor: AppColors.darkTextMuted,
    );

    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: AppColors.darkBackground,
      colorScheme: const ColorScheme.dark(
        primary: AppColors.darkTextPrimary,
        onPrimary: AppColors.darkInverseText,
        secondary: AppColors.darkTextSecondary,
        surface: AppColors.darkSurface,
        onSurface: AppColors.darkTextPrimary,
        error: AppColors.negative,
        onError: Colors.white,
      ),
      cardTheme: CardTheme(
        color: AppColors.darkElevated,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppSpacing.radiusLg),
          side: const BorderSide(color: AppColors.darkBorder, width: 1),
        ),
        margin: EdgeInsets.zero,
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.darkBackground,
        foregroundColor: AppColors.darkTextPrimary,
        elevation: 0,
        centerTitle: false,
        scrolledUnderElevation: 0,
      ),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: AppColors.darkSurface,
        modalBackgroundColor: AppColors.darkSurface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AppSpacing.radiusXl),
          ),
        ),
        clipBehavior: Clip.antiAliasWithSaveLayer,
      ),
      floatingActionButtonTheme: const FloatingActionButtonThemeData(
        backgroundColor: AppColors.darkInverseSurface,
        foregroundColor: AppColors.darkInverseText,
        elevation: 0,
        shape: CircleBorder(),
      ),
      dividerTheme: const DividerThemeData(
        color: AppColors.darkBorder,
        thickness: 1,
        space: 1,
      ),
      textTheme: textTheme,
      extensions: const [
        SemanticColors.dark,
      ],
    );
  }

  static TextTheme _buildTextTheme({
    required Color primaryColor,
    required Color secondaryColor,
    required Color mutedColor,
  }) {
    return TextTheme(
      displayLarge: TextStyle(
        fontSize: 40,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.5,
        color: primaryColor,
        fontFeatures: financialFontFeatures,
      ),
      displayMedium: TextStyle(
        fontSize: 32,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.25,
        color: primaryColor,
        fontFeatures: financialFontFeatures,
      ),
      displaySmall: TextStyle(
        fontSize: 24,
        fontWeight: FontWeight.w600,
        color: primaryColor,
        fontFeatures: financialFontFeatures,
      ),
      titleLarge: TextStyle(
        fontSize: 20,
        fontWeight: FontWeight.w600,
        color: primaryColor,
      ),
      titleMedium: TextStyle(
        fontSize: 16,
        fontWeight: FontWeight.w600,
        color: primaryColor,
      ),
      titleSmall: TextStyle(
        fontSize: 14,
        fontWeight: FontWeight.w600,
        color: primaryColor,
      ),
      bodyLarge: TextStyle(
        fontSize: 16,
        fontWeight: FontWeight.w400,
        color: primaryColor,
      ),
      bodyMedium: TextStyle(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        color: secondaryColor,
      ),
      bodySmall: TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        color: mutedColor,
      ),
      labelLarge: TextStyle(
        fontSize: 14,
        fontWeight: FontWeight.w500,
        color: primaryColor,
      ),
      labelMedium: TextStyle(
        fontSize: 12,
        fontWeight: FontWeight.w500,
        color: secondaryColor,
      ),
      labelSmall: TextStyle(
        fontSize: 11,
        fontWeight: FontWeight.w400,
        color: mutedColor,
      ),
    );
  }
}
```

---

## 4. `MainShell` Layout & Navigation Specification

### 4.1 Structure & Visual Hierarchy

In the reference implementation (`monsey-claude-html/components/navigation/TabBar.jsx`), navigation is housed in a floating pill with the Center ⊕ Action button nested between Tab 1 (Analysis) and Tab 2 (Plan):

```
+-------------------------------------------------------------+
|                                                             |
|                    ACTIVE TAB SCREEN BODY                   |
|                                                             |
+-------------------------------------------------------------+
|   +-----------------------------------------------------+   |
|   |  [ Home ]  [ Analysis ]   ( ⊕ )   [ Plan ]  [ Assets] |   |
|   +-----------------------------------------------------+   |
+-------------------------------------------------------------+
```

### 4.2 Key Visual Specs for `MainShell`:
1. **Container Dimensions**:
   - Height: `64px`
   - Horizontal Margins: `20px`
   - Bottom Margin: `12px` (wrapped in `SafeArea(bottom: true)`)
   - Border Radius: `9999px` (Full stadium pill)
   - Border: `1px solid AppColors.lightBorder` (Light) / `1px solid AppColors.darkBorder` (Dark)
   - Elevation / Shadow: Light mode uses `BoxShadow(color: Color(0x14000000), blurRadius: 20, offset: Offset(0, 4))`; Dark mode is flat OLED (elevation via surface contrast, no blur).
2. **Tab Slots (4 items)**:
   - **Tab 0: Home** (Dashboard, net cash line, safe-to-spend, recent transactions)
     - Inactive icon: `Icons.dashboard_outlined`
     - Active icon: `Icons.dashboard`
   - **Tab 1: Analysis** (Reports, breakdown, cashflow comparison)
     - Inactive icon: `Icons.bar_chart_outlined`
     - Active icon: `Icons.bar_chart`
   - **Tab 2: Plan** (Budgets, goals, waitlist, recurring bills)
     - Inactive icon: `Icons.calendar_today_outlined`
     - Active icon: `Icons.calendar_today`
   - **Tab 3: Assets** (Accounts list, Net Worth, Wealth Pyramid)
     - Inactive icon: `Icons.account_balance_wallet_outlined`
     - Active icon: `Icons.account_balance_wallet`
3. **Center ⊕ Action Button**:
   - Diameter: `50px`
   - Background: `AppColors.lightInverseSurface` (`#0A0A0A`) in Light / `AppColors.darkInverseSurface` (`#F2F2F2`) in Dark
   - Foreground: Pure white (`#FFFFFF`) in Light / Pure black (`#0A0A0A`) in Dark
   - Icon: `Icons.add` (stroke weight 2.5, size 26)
   - Touch Target: 56x56 minimum
   - Action: Opens `TransactionEntrySheet` modal bottom sheet.
4. **Active Tab Indicator & Feedback**:
   - Active tab text color matches `AppColors.lightTextPrimary` / `darkTextPrimary`.
   - Small 4px dot below the label/icon indicates active state.
   - Inactive tabs use `AppColors.lightTextMuted` / `darkTextMuted`.
   - Re-tapping the active tab resets scroll position to top.

### 4.3 `MainShell` Code Architecture (`lib/presentation/screens/shell/main_shell.dart`)

```dart
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../core/constants/app_spacing.dart';
import '../entry/transaction_entry_sheet.dart';

/// Persistent shell wrapping the 4 primary tabs (Home, Analysis, Plan, Assets)
/// with a floating pill navigation bar and a center floating action button ⊕.
class MainShell extends StatelessWidget {
  final StatefulNavigationShell navigationShell;

  const MainShell({
    super.key,
    required this.navigationShell,
  });

  void _onTabSelected(int index) {
    HapticFeedback.selectionClick();
    navigationShell.goBranch(
      index,
      initialLocation: index == navigationShell.currentIndex,
    );
  }

  void _openTransactionEntry(BuildContext context) {
    HapticFeedback.lightImpact();
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => const TransactionEntrySheet(),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final navBg = isDark ? AppColors.darkElevated : AppColors.lightBackground;
    final navBorder = isDark ? AppColors.darkBorder : AppColors.lightBorder;

    return Scaffold(
      extendBody: true,
      body: navigationShell,
      bottomNavigationBar: SafeArea(
        minimum: const EdgeInsets.only(bottom: 12),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Container(
            height: AppSpacing.navBarHeight,
            decoration: BoxDecoration(
              color: navBg,
              borderRadius: BorderRadius.circular(AppSpacing.radiusFull),
              border: Border.all(color: navBorder, width: 1),
              boxShadow: isDark
                  ? null
                  : [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.08),
                        blurRadius: 20,
                        offset: const Offset(0, 4),
                      ),
                    ],
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _TabItem(
                  index: 0,
                  label: 'Home',
                  icon: Icons.dashboard_outlined,
                  activeIcon: Icons.dashboard,
                  isSelected: navigationShell.currentIndex == 0,
                  onTap: () => _onTabSelected(0),
                ),
                _TabItem(
                  index: 1,
                  label: 'Analysis',
                  icon: Icons.bar_chart_outlined,
                  activeIcon: Icons.bar_chart,
                  isSelected: navigationShell.currentIndex == 1,
                  onTap: () => _onTabSelected(1),
                ),
                _CenterActionButton(
                  onTap: () => _openTransactionEntry(context),
                ),
                _TabItem(
                  index: 2,
                  label: 'Plan',
                  icon: Icons.calendar_today_outlined,
                  activeIcon: Icons.calendar_today,
                  isSelected: navigationShell.currentIndex == 2,
                  onTap: () => _onTabSelected(2),
                ),
                _TabItem(
                  index: 3,
                  label: 'Assets',
                  icon: Icons.account_balance_wallet_outlined,
                  activeIcon: Icons.account_balance_wallet,
                  isSelected: navigationShell.currentIndex == 3,
                  onTap: () => _onTabSelected(3),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _TabItem extends StatelessWidget {
  final int index;
  final String label;
  final IconData icon;
  final IconData activeIcon;
  final bool isSelected;
  final VoidCallback onTap;

  const _TabItem({
    required this.index,
    required this.label,
    required this.icon,
    required this.activeIcon,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final activeColor = isDark ? AppColors.darkTextPrimary : AppColors.lightTextPrimary;
    final inactiveColor = isDark ? AppColors.darkTextMuted : AppColors.lightTextMuted;

    return Expanded(
      child: Semantics(
        selected: isSelected,
        label: '$label tab',
        button: true,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(AppSpacing.radiusFull),
          splashColor: Colors.transparent,
          highlightColor: Colors.transparent,
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(
                isSelected ? activeIcon : icon,
                size: 22,
                color: isSelected ? activeColor : inactiveColor,
              ),
              const SizedBox(height: 2),
              Text(
                label,
                style: TextStyle(
                  fontSize: 10,
                  fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
                  color: isSelected ? activeColor : inactiveColor,
                ),
              ),
              const SizedBox(height: 2),
              AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                width: isSelected ? 4 : 0,
                height: isSelected ? 4 : 0,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: activeColor,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _CenterActionButton extends StatelessWidget {
  final VoidCallback onTap;

  const _CenterActionButton({required this.onTap});

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final fabBg = isDark ? AppColors.darkInverseSurface : AppColors.lightInverseSurface;
    final fabFg = isDark ? AppColors.darkInverseText : AppColors.lightInverseText;

    return Semantics(
      label: 'Add transaction',
      button: true,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          customBorder: const CircleBorder(),
          child: Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: fabBg,
            ),
            child: Icon(
              Icons.add,
              color: fabFg,
              size: 26,
            ),
          ),
        ),
      ),
    );
  }
}
```

---

## 5. Declarative Routing Architecture (`go_router`)

### 5.1 Route Tree & Branching

Memobill requires a structured route tree:
```
/splash (Top-level splash screen)
/shell (StatefulShellRoute.indexedStack)
  ├── /home (Branch 0: HomeScreen)
  ├── /analysis (Branch 1: AnalysisScreen)
  ├── /plan (Branch 2: PlanScreen)
  └── /assets (Branch 3: AssetsScreen)
/entry (Modal sheet or route for Transaction Entry)
/upgrade (Modal sheet or route for Pro Upgrade)
```

### 5.2 `AppRouter` Code Architecture (`lib/core/routes/app_router.dart` / `lib/app.dart`)

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/theme/app_theme.dart';
import '../../presentation/screens/splash/splash_screen.dart';
import '../../presentation/screens/shell/main_shell.dart';
import '../../presentation/screens/home/home_screen.dart';
import '../../presentation/screens/analysis/analysis_screen.dart';
import '../../presentation/screens/plan/plan_screen.dart';
import '../../presentation/screens/assets/assets_screen.dart';
import '../../presentation/screens/entry/transaction_entry_sheet.dart';
import '../../presentation/screens/pro/pro_upgrade_sheet.dart';

class AppRoutes {
  AppRoutes._();

  static const String splash = '/splash';
  static const String home = '/home';
  static const String analysis = '/analysis';
  static const String plan = '/plan';
  static const String assets = '/assets';
  static const String entry = '/entry';
  static const String upgrade = '/upgrade';
}

final GlobalKey<NavigatorState> _rootNavigatorKey =
    GlobalKey<NavigatorState>(debugLabel: 'rootNav');

final appRouterProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    navigatorKey: _rootNavigatorKey,
    initialLocation: AppRoutes.splash,
    debugLogDiagnostics: false,
    routes: [
      GoRoute(
        path: AppRoutes.splash,
        builder: (context, state) => const SplashScreen(),
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          return MainShell(navigationShell: navigationShell);
        },
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.home,
                builder: (context, state) => const HomeScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.analysis,
                builder: (context, state) => const AnalysisScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.plan,
                builder: (context, state) => const PlanScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.assets,
                builder: (context, state) => const AssetsScreen(),
              ),
            ],
          ),
        ],
      ),
      GoRoute(
        path: AppRoutes.entry,
        parentNavigatorKey: _rootNavigatorKey,
        pageBuilder: (context, state) => const ModalBottomSheetPage(
          child: TransactionEntrySheet(),
        ),
      ),
      GoRoute(
        path: AppRoutes.upgrade,
        parentNavigatorKey: _rootNavigatorKey,
        pageBuilder: (context, state) => const ModalBottomSheetPage(
          child: ProUpgradeSheet(),
        ),
      ),
    ],
  );
});

/// Page builder helper for sheet routes
class ModalBottomSheetPage<T> extends Page<T> {
  final Widget child;

  const ModalBottomSheetPage({required this.child, super.key});

  @override
  Route<T> createRoute(BuildContext context) {
    return ModalBottomSheetRoute<T>(
      settings: this,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => child,
    );
  }
}

/// Root Application widget
class MemobillApp extends ConsumerWidget {
  const MemobillApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(appRouterProvider);

    return MaterialApp.router(
      title: 'Memobill',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.system,
      routerConfig: router,
    );
  }
}
```

### 5.3 Milestone 1 Screen Placeholders

To ensure zero compiler errors in Milestone 1 while matching the `PROJECT.md` directory layout, clean, semantic placeholders must be provided:

- `lib/presentation/screens/home/home_screen.dart`:
  ```dart
  import 'package:flutter/material.dart';

  class HomeScreen extends StatelessWidget {
    const HomeScreen({super.key});

    @override
    Widget build(BuildContext context) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Memobill'),
        ),
        body: const Center(
          child: Text('Home Overview'),
        ),
      );
    }
  }
  ```

- `lib/presentation/screens/analysis/analysis_screen.dart`:
  ```dart
  import 'package:flutter/material.dart';

  class AnalysisScreen extends StatelessWidget {
    const AnalysisScreen({super.key});

    @override
    Widget build(BuildContext context) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Analysis'),
        ),
        body: const Center(
          child: Text('Cash Flow & Analysis'),
        ),
      );
    }
  }
  ```

- `lib/presentation/screens/plan/plan_screen.dart`:
  ```dart
  import 'package:flutter/material.dart';

  class PlanScreen extends StatelessWidget {
    const PlanScreen({super.key});

    @override
    Widget build(BuildContext context) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Plan & Budgets'),
        ),
        body: const Center(
          child: Text('Budgets & Goals'),
        ),
      );
    }
  }
  ```

- `lib/presentation/screens/assets/assets_screen.dart`:
  ```dart
  import 'package:flutter/material.dart';

  class AssetsScreen extends StatelessWidget {
    const AssetsScreen({super.key});

    @override
    Widget build(BuildContext context) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Assets & Accounts'),
        ),
        body: const Center(
          child: Text('Net Worth & Wealth Pyramid'),
        ),
      );
    }
  }
  ```

- `lib/presentation/screens/entry/transaction_entry_sheet.dart`:
  ```dart
  import 'package:flutter/material.dart';
  import '../../../core/constants/app_spacing.dart';

  class TransactionEntrySheet extends StatelessWidget {
    const TransactionEntrySheet({super.key});

    @override
    Widget build(BuildContext context) {
      final isDark = Theme.of(context).brightness == Brightness.dark;
      return Container(
        height: MediaQuery.of(context).size.height * 0.85,
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF0E0E0F) : Colors.white,
          borderRadius: const BorderRadius.vertical(
            top: Radius.circular(AppSpacing.radiusXl),
          ),
        ),
        padding: const EdgeInsets.all(AppSpacing.space16),
        child: Column(
          children: [
            Container(
              width: 36,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey.withOpacity(0.4),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Add Transaction',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
            const Spacer(),
            ElevatedButton(
              onPressed: () => Navigator.of(context).pop(),
              child: const Text('Close'),
            ),
            const SizedBox(height: 16),
          ],
        ),
      );
    }
  }
  ```

- `lib/presentation/screens/pro/pro_upgrade_sheet.dart`:
  ```dart
  import 'package:flutter/material.dart';
  import '../../../core/constants/app_spacing.dart';

  class ProUpgradeSheet extends StatelessWidget {
    const ProUpgradeSheet({super.key});

    @override
    Widget build(BuildContext context) {
      return Container(
        height: MediaQuery.of(context).size.height * 0.7,
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(
            top: Radius.circular(AppSpacing.radiusXl),
          ),
        ),
        padding: const EdgeInsets.all(AppSpacing.space16),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('Memobill Pro', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => Navigator.of(context).pop(),
                child: const Text('Close'),
              ),
            ],
          ),
        ),
      );
    }
  }
  ```

---

## 6. Automated Widget Testing Specifications

### 6.1 `test/widget/main_shell_test.dart`

```dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

import 'package:memobill/core/theme/app_theme.dart';
import 'package:memobill/presentation/screens/shell/main_shell.dart';
import 'package:memobill/presentation/screens/entry/transaction_entry_sheet.dart';

void main() {
  Widget buildTestShell({int initialIndex = 0}) {
    final router = GoRouter(
      initialLocation: '/tab$initialIndex',
      routes: [
        StatefulShellRoute.indexedStack(
          builder: (context, state, navigationShell) {
            return MainShell(navigationShell: navigationShell);
          },
          branches: [
            StatefulShellBranch(
              routes: [
                GoRoute(
                  path: '/tab0',
                  builder: (context, state) => const Scaffold(
                    body: Center(child: Text('Home Content')),
                  ),
                ),
              ],
            ),
            StatefulShellBranch(
              routes: [
                GoRoute(
                  path: '/tab1',
                  builder: (context, state) => const Scaffold(
                    body: Center(child: Text('Analysis Content')),
                  ),
                ),
              ],
            ),
            StatefulShellBranch(
              routes: [
                GoRoute(
                  path: '/tab2',
                  builder: (context, state) => const Scaffold(
                    body: Center(child: Text('Plan Content')),
                  ),
                ),
              ],
            ),
            StatefulShellBranch(
              routes: [
                GoRoute(
                  path: '/tab3',
                  builder: (context, state) => const Scaffold(
                    body: Center(child: Text('Assets Content')),
                  ),
                ),
              ],
            ),
          ],
        ),
      ],
    );

    return ProviderScope(
      child: MaterialApp.router(
        theme: AppTheme.lightTheme,
        darkTheme: AppTheme.darkTheme,
        routerConfig: router,
      ),
    );
  }

  group('MainShell Navigation Tests', () {
    testWidgets('renders all 4 navigation tabs with correct labels and icons',
        (tester) async {
      await tester.pumpWidget(buildTestShell());
      await tester.pumpAndSettle();

      expect(find.text('Home'), findsOneWidget);
      expect(find.text('Analysis'), findsOneWidget);
      expect(find.text('Plan'), findsOneWidget);
      expect(find.text('Assets'), findsOneWidget);
      expect(find.text('Home Content'), findsOneWidget);
    });

    testWidgets('renders center floating action button with ⊕ add icon',
        (tester) async {
      await tester.pumpWidget(buildTestShell());
      await tester.pumpAndSettle();

      expect(find.byIcon(Icons.add), findsOneWidget);
      expect(find.bySemanticsLabel('Add transaction'), findsOneWidget);
    });

    testWidgets('switching tabs updates active branch and view',
        (tester) async {
      await tester.pumpWidget(buildTestShell());
      await tester.pumpAndSettle();

      // Start on Home
      expect(find.text('Home Content'), findsOneWidget);

      // Tap Analysis
      await tester.tap(find.text('Analysis'));
      await tester.pumpAndSettle();
      expect(find.text('Analysis Content'), findsOneWidget);

      // Tap Plan
      await tester.tap(find.text('Plan'));
      await tester.pumpAndSettle();
      expect(find.text('Plan Content'), findsOneWidget);

      // Tap Assets
      await tester.tap(find.text('Assets'));
      await tester.pumpAndSettle();
      expect(find.text('Assets Content'), findsOneWidget);

      // Tap Home back
      await tester.tap(find.text('Home'));
      await tester.pumpAndSettle();
      expect(find.text('Home Content'), findsOneWidget);
    });

    testWidgets('tapping center action button opens modal transaction entry sheet',
        (tester) async {
      await tester.pumpWidget(buildTestShell());
      await tester.pumpAndSettle();

      // Tap ⊕ button
      await tester.tap(find.byIcon(Icons.add));
      await tester.pumpAndSettle();

      // Verify bottom sheet appeared
      expect(find.byType(TransactionEntrySheet), findsOneWidget);
      expect(find.text('Add Transaction'), findsOneWidget);

      // Dismiss sheet
      await tester.tap(find.text('Close'));
      await tester.pumpAndSettle();
      expect(find.byType(TransactionEntrySheet), findsNothing);
    });
  });
}
```

### 6.2 `test/widget/app_theme_test.dart`

```dart
import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:memobill/core/constants/app_colors.dart';
import 'package:memobill/core/constants/app_spacing.dart';
import 'package:memobill/core/theme/app_theme.dart';
import 'package:memobill/core/theme/semantic_colors.dart';

void main() {
  group('AppColors & AppTheme Specification Tests', () {
    test('Light theme adheres to monochrome Paper palette', () {
      final theme = AppTheme.lightTheme;

      expect(theme.scaffoldBackgroundColor, AppColors.lightBackground);
      expect(theme.scaffoldBackgroundColor, const Color(0xFFFFFFFF));
      expect(theme.colorScheme.surface, AppColors.lightSurface);
      expect(theme.colorScheme.onSurface, AppColors.lightTextPrimary);
      expect(theme.colorScheme.primary, AppColors.lightTextPrimary);
    });

    test('Dark theme adheres to OLED black palette', () {
      final theme = AppTheme.darkTheme;

      expect(theme.scaffoldBackgroundColor, AppColors.darkBackground);
      expect(theme.scaffoldBackgroundColor, const Color(0xFF000000));
      expect(theme.colorScheme.surface, AppColors.darkSurface);
      expect(theme.colorScheme.onSurface, AppColors.darkTextPrimary);
    });

    test('Semantic signal tokens match four defined functional states', () {
      // 1. Positive
      expect(AppColors.positive, const Color(0xFF16A34A));
      // 2. Negative
      expect(AppColors.negative, const Color(0xFFDC2626));
      // 3. Warning
      expect(AppColors.warning, const Color(0xFFEA580C));
      // 4. Accent
      expect(AppColors.accent, const Color(0xFF2563EB));
    });

    test('SemanticColors extension is registered and accessible via BuildContext',
        (tester) async {
      late SemanticColors retrievedSemantic;

      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: Builder(
            builder: (context) {
              retrievedSemantic = context.semantic;
              return const SizedBox();
            },
          ),
        ),
      );

      expect(retrievedSemantic.positive, AppColors.positive);
      expect(retrievedSemantic.negative, AppColors.negative);
      expect(retrievedSemantic.warning, AppColors.warning);
      expect(retrievedSemantic.accent, AppColors.accent);
    });

    test('Numerical typography features tabular digits and slashed zero', () {
      final displayStyle = AppTheme.lightTheme.textTheme.displayLarge;
      expect(displayStyle?.fontFeatures, contains(const FontFeature.tabularFigures()));
      expect(displayStyle?.fontFeatures, contains(const FontFeature.slashedZero()));
    });

    test('Shape tokens conform to Soft Shell geometry', () {
      expect(AppSpacing.radiusSm, 8.0);
      expect(AppSpacing.radiusMd, 12.0);
      expect(AppSpacing.radiusLg, 16.0);
      expect(AppSpacing.radiusXl, 24.0);
      expect(AppSpacing.radiusFull, 9999.0);
    });
  });
}
```

---

## 7. Implementation Checklist & Coordination

To coordinate seamlessly with Worker, Explorer 1, and Explorer 2:

1. **Step 1 (Dependencies - Explorer 1)**:
   - Ensure `flutter_riverpod: ^2.5.1` and `go_router: ^14.2.0` are installed.
2. **Step 2 (Theme & Constants - Explorer 3)**:
   - Create `lib/core/constants/app_colors.dart`.
   - Create `lib/core/constants/app_spacing.dart`.
   - Create `lib/core/theme/semantic_colors.dart`.
   - Create `lib/core/theme/app_theme.dart`.
3. **Step 3 (Placeholders & Entry Sheet - Explorer 3)**:
   - Create `lib/presentation/screens/home/home_screen.dart`.
   - Create `lib/presentation/screens/analysis/analysis_screen.dart`.
   - Create `lib/presentation/screens/plan/plan_screen.dart`.
   - Create `lib/presentation/screens/assets/assets_screen.dart`.
   - Create `lib/presentation/screens/entry/transaction_entry_sheet.dart`.
   - Create `lib/presentation/screens/pro/pro_upgrade_sheet.dart`.
4. **Step 4 (Navigation Shell & Router - Explorer 3)**:
   - Create `lib/presentation/screens/shell/main_shell.dart`.
   - Create `lib/core/routes/app_router.dart` (or `lib/app.dart`).
   - Wire with `SplashScreen` created by Explorer 2.
5. **Step 5 (Tests - Explorer 3)**:
   - Create `test/widget/app_theme_test.dart`.
   - Create `test/widget/main_shell_test.dart`.
   - Run `flutter test test/widget/` to ensure 100% pass rate.
