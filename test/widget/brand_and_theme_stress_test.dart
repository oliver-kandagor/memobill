import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:memobill/core/constants/app_colors.dart';
import 'package:memobill/core/theme/app_theme.dart';
import 'package:memobill/core/theme/semantic_colors.dart';
import 'package:memobill/presentation/widgets/brand_logo.dart';

/// Exact WCAG 2.1 Relative Luminance and Contrast Ratio Oracle
double relativeLuminance(Color color) {
  double channelTransform(double s) {
    return s <= 0.04045
        ? s / 12.92
        : math.pow((s + 0.055) / 1.055, 2.4).toDouble();
  }

  final r = channelTransform(color.r);
  final g = channelTransform(color.g);
  final b = channelTransform(color.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

double contrastRatio(Color foreground, Color background) {
  final l1 = relativeLuminance(foreground);
  final l2 = relativeLuminance(background);
  final lighter = math.max(l1, l2);
  final darker = math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('BrandLogo Adversarial Stress Tests', () {
    testWidgets('Zero size (size: 0) renders gracefully without crash',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: Center(
              child: BrandLogo(size: 0),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLogo), findsOneWidget);
      expect(find.byType(SvgPicture), findsOneWidget);

      final renderBox = tester.renderObject<RenderBox>(find.byType(BrandLogo));
      expect(renderBox.size, equals(Size.zero));
    });

    testWidgets('Microscopic size (0.1 x 0.1) renders without overflow',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: Center(
              child: BrandLogo(size: 0.1),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLogo), findsOneWidget);
      final renderBox = tester.renderObject<RenderBox>(find.byType(BrandLogo));
      expect(renderBox.size.width, closeTo(0.1, 0.01));
      expect(renderBox.size.height, closeTo(0.1, 0.01));
    });

    testWidgets('Huge size (10000 x 10000) renders without memory failure',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: SingleChildScrollView(
                child: BrandLogo(size: 10000),
              ),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLogo), findsOneWidget);
      final renderBox = tester.renderObject<RenderBox>(find.byType(BrandLogo));
      expect(renderBox.size, equals(const Size(10000, 10000)));
    });

    testWidgets('Extreme non-square aspect ratio (1000 x 1 and 1 x 1000)',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: SingleChildScrollView(
                child: Column(
                  children: [
                    BrandLogo(width: 1000, height: 1),
                    BrandLogo(width: 1, height: 1000),
                  ],
                ),
              ),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLogo), findsNWidgets(2));
      expect(tester.takeException(), isNull);
    });

    testWidgets('Unspecified size yields intrinsic 1024x1024 SVG dimensions',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: SingleChildScrollView(
                child: BrandLogo(), // Null size, width, height
              ),
            ),
          ),
        ),
      );

      final renderBox = tester.renderObject<RenderBox>(find.byType(BrandLogo));
      expect(renderBox.size, equals(const Size(1024, 1024)));
    });

    testWidgets('BrandLogo withBorder edge cases (size 0, explicit borderRadius)',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              child: Column(
                children: [
                  BrandLogo(size: 0, withBorder: true),
                  BrandLogo(size: 40, withBorder: true, borderRadius: 0),
                  BrandLogo(
                    size: 64,
                    withBorder: true,
                    borderColor: Colors.red,
                    borderRadius: 32,
                  ),
                  BrandLogo(size: 80, withBorder: true), // explicit sized
                ],
              ),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLogo), findsNWidgets(4));
      expect(tester.takeException(), isNull);
    });

    testWidgets('BrandLogo with negative size triggers assertion in debug mode',
        (tester) async {
      Object? caughtError;
      try {
        await tester.pumpWidget(
          const MaterialApp(
            home: Scaffold(
              body: BrandLogo(size: -10),
            ),
          ),
        );
      } catch (e) {
        caughtError = e;
      }

      expect(
        caughtError != null || tester.takeException() != null,
        isTrue,
        reason: 'Negative size should trigger assertion in debug mode',
      );
    });

    testWidgets('BrandLogo bounded tight box constraint scaling',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SizedBox(
              width: 30,
              height: 30,
              child: BrandLogo.hero(), // Requested 120x120 placed in 30x30 box
            ),
          ),
        ),
      );

      expect(find.byType(BrandLogo), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('BrandLogo with custom ColorFilter renders properly',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: BrandLogo.medium(
              colorFilter: ColorFilter.mode(Colors.green, BlendMode.srcIn),
            ),
          ),
        ),
      );

      final svg = tester.widget<SvgPicture>(find.byType(SvgPicture));
      expect(svg.colorFilter, isNotNull);
    });
  });

  group('BrandLockup Adversarial Stress Tests', () {
    testWidgets('BrandLockup renders correctly in vertical axis',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: BrandLockup(
              axis: Axis.vertical,
              logoSize: 48,
              spacing: 16,
            ),
          ),
        ),
      );

      expect(find.byType(BrandLockup), findsOneWidget);
      expect(find.byType(Column), findsWidgets);
      expect(find.text('Memobill'), findsOneWidget);
    });

    testWidgets('BrandLockup handles zero and extreme spacing', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              child: Column(
                children: [
                  BrandLockup(spacing: 0),
                  BrandLockup(spacing: 200),
                ],
              ),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLockup), findsNWidgets(2));
      expect(tester.takeException(), isNull);
    });

    testWidgets('BrandLockup under high text scaling (2.0x, 3.0x)',
        (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: MediaQuery(
            data: MediaQueryData(
              textScaler: TextScaler.linear(3.0),
            ),
            child: Scaffold(
              body: Center(
                child: BrandLockup(logoSize: 32),
              ),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLockup), findsOneWidget);
      expect(find.text('Memobill'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets(
        'BrandLockup under extreme width constraints (boundary overflow detection)',
        (tester) async {
      // Stress test: Put BrandLockup into an extremely narrow container (40px)
      // Since BrandLockup uses un-flexed Row, this empirically confirms whether it overflows
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SizedBox(
              width: 40,
              child: BrandLockup(logoSize: 24),
            ),
          ),
        ),
      );

      final exception = tester.takeException();
      // Verifies that unconstrained Row will trigger RenderFlex overflow if width < ~100px
      expect(exception, isNotNull);
      expect(exception.toString(), contains('overflowed'));
    });
  });

  group('AppTheme & SemanticColors Invariants & Stress Tests', () {
    test('All text styles in light and dark themes have valid non-null properties',
        () {
      for (final theme in [AppTheme.lightTheme, AppTheme.darkTheme]) {
        final textTheme = theme.textTheme;
        expect(textTheme.displayLarge?.fontSize, equals(40));
        expect(textTheme.displayMedium?.fontSize, equals(32));
        expect(textTheme.displaySmall?.fontSize, equals(24));
        expect(textTheme.titleLarge?.fontSize, equals(20));
        expect(textTheme.titleMedium?.fontSize, equals(16));
        expect(textTheme.titleSmall?.fontSize, equals(14));
        expect(textTheme.bodyLarge?.fontSize, equals(16));
        expect(textTheme.bodyMedium?.fontSize, equals(14));
        expect(textTheme.bodySmall?.fontSize, equals(12));
        expect(textTheme.labelLarge?.fontSize, equals(14));
        expect(textTheme.labelMedium?.fontSize, equals(12));
        expect(textTheme.labelSmall?.fontSize, equals(11));

        // Display styles must have financial font features
        for (final style in [
          textTheme.displayLarge,
          textTheme.displayMedium,
          textTheme.displaySmall,
        ]) {
          expect(style?.fontFeatures, contains(const FontFeature.tabularFigures()));
          expect(style?.fontFeatures, contains(const FontFeature.slashedZero()));
        }
      }
    });

    test('SemanticColors lerp mathematical invariants', () {
      const light = SemanticColors.light;
      const dark = SemanticColors.dark;

      // Invariant 1: lerp with null returns self
      expect(light.lerp(null, 0.5), equals(light));

      // Invariant 2: lerp with t = 0.0 returns light
      final at0 = light.lerp(dark, 0.0);
      expect(at0.positive, equals(light.positive));
      expect(at0.negative, equals(light.negative));
      expect(at0.warning, equals(light.warning));
      expect(at0.accent, equals(light.accent));
      expect(at0.positiveText, equals(light.positiveText));
      expect(at0.negativeText, equals(light.negativeText));
      expect(at0.warningText, equals(light.warningText));
      expect(at0.accentText, equals(light.accentText));

      // Invariant 3: lerp with t = 1.0 returns dark
      final at1 = light.lerp(dark, 1.0);
      expect(at1.positive, equals(dark.positive));
      expect(at1.negative, equals(dark.negative));
      expect(at1.warning, equals(dark.warning));
      expect(at1.accent, equals(dark.accent));
      expect(at1.positiveText, equals(dark.positiveText));
      expect(at1.negativeText, equals(dark.negativeText));
      expect(at1.warningText, equals(dark.warningText));
      expect(at1.accentText, equals(dark.accentText));

      // Invariant 4: lerp with t = 0.5 returns midpoints
      final atHalf = light.lerp(dark, 0.5);
      expect(atHalf.positiveText,
          equals(Color.lerp(light.positiveText, dark.positiveText, 0.5)));
      expect(atHalf.negativeText,
          equals(Color.lerp(light.negativeText, dark.negativeText, 0.5)));
      expect(atHalf.warningText,
          equals(Color.lerp(light.warningText, dark.warningText, 0.5)));
      expect(atHalf.accentText,
          equals(Color.lerp(light.accentText, dark.accentText, 0.5)));
    });

    test('SemanticColors copyWith overrides only specified parameters', () {
      const original = SemanticColors.light;
      final modified = original.copyWith(
        positive: Colors.purple,
        positiveText: Colors.teal,
      );

      expect(modified.positive, equals(Colors.purple));
      expect(modified.positiveText, equals(Colors.teal));
      expect(modified.negative, equals(original.negative));
      expect(modified.warning, equals(original.warning));
      expect(modified.accent, equals(original.accent));
    });

    testWidgets('Rapid theme switching (50 toggles) maintains stability',
        (tester) async {
      bool isDark = false;

      await tester.pumpWidget(
        StatefulBuilder(
          builder: (context, setState) {
            return MaterialApp(
              theme: isDark ? AppTheme.darkTheme : AppTheme.lightTheme,
              home: Scaffold(
                body: Builder(
                  builder: (ctx) {
                    final semantic = ctx.semantic;
                    return Center(
                      child: Text(
                        isDark ? 'Dark Mode' : 'Light Mode',
                        style: TextStyle(color: semantic.positiveText),
                      ),
                    );
                  },
                ),
                floatingActionButton: FloatingActionButton(
                  onPressed: () => setState(() => isDark = !isDark),
                  child: const Icon(Icons.refresh),
                ),
              ),
            );
          },
        ),
      );

      for (int i = 0; i < 50; i++) {
        await tester.tap(find.byType(FloatingActionButton));
        await tester.pump();
      }

      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
    });

    testWidgets('SemanticThemeContext fallback when extension missing',
        (tester) async {
      late SemanticColors fallbackSemantic;

      await tester.pumpWidget(
        MaterialApp(
          theme: ThemeData.light(),
          home: Builder(
            builder: (context) {
              fallbackSemantic = context.semantic;
              return const SizedBox();
            },
          ),
        ),
      );

      expect(fallbackSemantic, equals(SemanticColors.light));
    });
  });

  group('WCAG 2.1 AA Contrast Ratio Verification Oracle', () {
    test('Light mode text contrast against Paper background (#FFFFFF)', () {
      const bg = AppColors.lightBackground; // #FFFFFF

      final primaryRatio = contrastRatio(AppColors.lightTextPrimary, bg);
      expect(primaryRatio, greaterThanOrEqualTo(4.5),
          reason: 'Primary text must exceed 4.5:1 (actual: $primaryRatio)');

      final secondaryRatio = contrastRatio(AppColors.lightTextSecondary, bg);
      expect(secondaryRatio, greaterThanOrEqualTo(4.5),
          reason: 'Secondary text must exceed 4.5:1 (actual: $secondaryRatio)');

      final mutedRatio = contrastRatio(AppColors.lightTextMuted, bg);
      expect(mutedRatio, greaterThanOrEqualTo(4.5),
          reason: 'Muted text must satisfy WCAG AA 4.5:1 (actual: $mutedRatio)');
    });

    test('Light mode text contrast against Surface (#F5F5F5) and Elevated (#EBEBEB)', () {
      const surface = AppColors.lightSurface;
      const elevated = AppColors.lightElevated;

      final primaryOnSurface = contrastRatio(AppColors.lightTextPrimary, surface);
      final secondaryOnSurface = contrastRatio(AppColors.lightTextSecondary, surface);
      final mutedOnSurface = contrastRatio(AppColors.lightTextMuted, surface);

      expect(primaryOnSurface, greaterThanOrEqualTo(4.5));
      expect(secondaryOnSurface, greaterThanOrEqualTo(4.5));
      expect(mutedOnSurface, greaterThanOrEqualTo(4.0),
          reason: 'Muted text on surface ratio: $mutedOnSurface');

      final primaryOnElevated = contrastRatio(AppColors.lightTextPrimary, elevated);
      expect(primaryOnElevated, greaterThanOrEqualTo(4.5));
    });

    test('Dark mode text contrast against OLED background (#000000)', () {
      const bg = AppColors.darkBackground; // #000000

      final primaryRatio = contrastRatio(AppColors.darkTextPrimary, bg);
      expect(primaryRatio, greaterThanOrEqualTo(4.5),
          reason: 'Dark primary text must exceed 4.5:1 (actual: $primaryRatio)');

      final secondaryRatio = contrastRatio(AppColors.darkTextSecondary, bg);
      expect(secondaryRatio, greaterThanOrEqualTo(4.5),
          reason: 'Dark secondary text must exceed 4.5:1 (actual: $secondaryRatio)');

      final mutedRatio = contrastRatio(AppColors.darkTextMuted, bg);
      expect(mutedRatio, greaterThanOrEqualTo(4.5),
          reason: 'Dark muted text must exceed 4.5:1 (actual: $mutedRatio)');
    });

    test('Dark mode text contrast against Surface (#0E0E0F) and Elevated (#18181A)', () {
      const surface = AppColors.darkSurface;
      const elevated = AppColors.darkElevated;

      final primaryOnSurface = contrastRatio(AppColors.darkTextPrimary, surface);
      final secondaryOnSurface = contrastRatio(AppColors.darkTextSecondary, surface);
      final mutedOnSurface = contrastRatio(AppColors.darkTextMuted, surface);

      expect(primaryOnSurface, greaterThanOrEqualTo(4.5));
      expect(secondaryOnSurface, greaterThanOrEqualTo(4.5));
      expect(mutedOnSurface, greaterThanOrEqualTo(4.5));

      final primaryOnElevated = contrastRatio(AppColors.darkTextPrimary, elevated);
      expect(primaryOnElevated, greaterThanOrEqualTo(4.5));
    });

    test('Semantic text tokens against their respective backgrounds (WCAG AA 4.5:1)', () {
      const lightBg = AppColors.lightBackground;
      final posLightRatio = contrastRatio(AppColors.positiveLightText, lightBg);
      final negLightRatio = contrastRatio(AppColors.negativeLightText, lightBg);
      final warnLightRatio = contrastRatio(AppColors.warningLightText, lightBg);
      final accLightRatio = contrastRatio(AppColors.accentLightText, lightBg);

      expect(posLightRatio, greaterThanOrEqualTo(4.5),
          reason: 'positiveLightText (#0A7A3D) ratio: $posLightRatio');
      expect(negLightRatio, greaterThanOrEqualTo(4.5),
          reason: 'negativeLightText (#D12C2C) ratio: $negLightRatio');
      expect(warnLightRatio, greaterThanOrEqualTo(4.5),
          reason: 'warningLightText (#8A6100) ratio: $warnLightRatio');
      expect(accLightRatio, greaterThanOrEqualTo(4.5),
          reason: 'accentLightText (#1F5FE0) ratio: $accLightRatio');

      const darkBg = AppColors.darkBackground;
      final posDarkRatio = contrastRatio(AppColors.positiveDarkText, darkBg);
      final negDarkRatio = contrastRatio(AppColors.negativeDarkText, darkBg);
      final warnDarkRatio = contrastRatio(AppColors.warningDarkText, darkBg);
      final accDarkRatio = contrastRatio(AppColors.accentDarkText, darkBg);

      expect(posDarkRatio, greaterThanOrEqualTo(4.5),
          reason: 'positiveDarkText (#3DDC84) ratio: $posDarkRatio');
      expect(negDarkRatio, greaterThanOrEqualTo(4.5),
          reason: 'negativeDarkText (#FF5A4F) ratio: $negDarkRatio');
      expect(warnDarkRatio, greaterThanOrEqualTo(4.5),
          reason: 'warningDarkText (#FFD60A) ratio: $warnDarkRatio');
      expect(accDarkRatio, greaterThanOrEqualTo(4.5),
          reason: 'accentDarkText (#5B8CFF) ratio: $accDarkRatio');
    });

    test('Raw semantic signal colors for non-text UI elements (WCAG AA 3.0:1)', () {
      const lightBg = AppColors.lightBackground;
      const darkBg = AppColors.darkBackground;

      final posLightUi = contrastRatio(AppColors.positive, lightBg);
      final negLightUi = contrastRatio(AppColors.negative, lightBg);
      final warnLightUi = contrastRatio(AppColors.warning, lightBg);
      final accLightUi = contrastRatio(AppColors.accent, lightBg);

      expect(posLightUi, greaterThanOrEqualTo(3.0),
          reason: 'positive (#16A34A) on light UI ratio: $posLightUi');
      expect(negLightUi, greaterThanOrEqualTo(3.0),
          reason: 'negative (#DC2626) on light UI ratio: $negLightUi');
      expect(warnLightUi, greaterThanOrEqualTo(3.0),
          reason: 'warning (#EA580C) on light UI ratio: $warnLightUi');
      expect(accLightUi, greaterThanOrEqualTo(3.0),
          reason: 'accent (#2563EB) on light UI ratio: $accLightUi');

      final posDarkUi = contrastRatio(AppColors.positive, darkBg);
      final negDarkUi = contrastRatio(AppColors.negative, darkBg);
      final warnDarkUi = contrastRatio(AppColors.warning, darkBg);
      final accDarkUi = contrastRatio(AppColors.accent, darkBg);

      expect(posDarkUi, greaterThanOrEqualTo(3.0),
          reason: 'positive (#16A34A) on dark UI ratio: $posDarkUi');
      expect(negDarkUi, greaterThanOrEqualTo(3.0),
          reason: 'negative (#DC2626) on dark UI ratio: $negDarkUi');
      expect(warnDarkUi, greaterThanOrEqualTo(3.0),
          reason: 'warning (#EA580C) on dark UI ratio: $warnDarkUi');
      expect(accDarkUi, greaterThanOrEqualTo(3.0),
          reason: 'accent (#2563EB) on dark UI ratio: $accDarkUi');
    });
  });
}
