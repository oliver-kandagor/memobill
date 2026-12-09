import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:memobill/core/constants/app_colors.dart';
import 'package:memobill/core/constants/app_spacing.dart';
import 'package:memobill/core/theme/app_theme.dart';
import 'package:memobill/core/theme/semantic_colors.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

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

    testWidgets('SemanticColors extension is registered and accessible via BuildContext',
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
