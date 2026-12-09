import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:memobill/presentation/widgets/brand_logo.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('BrandLogo Widget Tests', () {
    testWidgets('renders BrandLogo with default parameters without errors',
        (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: Center(
              child: BrandLogo(),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLogo), findsOneWidget);
      expect(find.byType(SvgPicture), findsOneWidget);
    });

    testWidgets('applies standard size presets correctly',
        (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              child: Column(
                children: [
                  BrandLogo.appBar(),
                  BrandLogo.compact(),
                  BrandLogo.medium(),
                  BrandLogo.large(),
                  BrandLogo.hero(),
                ],
              ),
            ),
          ),
        ),
      );

      expect(find.byType(BrandLogo), findsNWidgets(5));
      expect(find.byType(SvgPicture), findsNWidgets(5));

      final appBarLogo = tester.widget<BrandLogo>(
        find.byType(BrandLogo).first,
      );
      expect(appBarLogo.size, equals(28));
    });

    testWidgets('applies custom width and height parameters',
        (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: BrandLogo(
              width: 96,
              height: 48,
            ),
          ),
        ),
      );

      final svg = tester.widget<SvgPicture>(find.byType(SvgPicture));
      expect(svg.width, equals(96));
      expect(svg.height, equals(48));
    });

    testWidgets('renders with accessibility semantics label',
        (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: BrandLogo(
              size: 48,
              semanticsLabel: 'Custom Accessible Logo',
            ),
          ),
        ),
      );

      expect(find.bySemanticsLabel('Custom Accessible Logo'), findsOneWidget);
    });

    testWidgets('BrandLockup renders both logo and Memobill text',
        (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: BrandLockup(),
          ),
        ),
      );

      expect(find.byType(BrandLockup), findsOneWidget);
      expect(find.byType(BrandLogo), findsOneWidget);
      expect(find.text('Memobill'), findsOneWidget);
    });
  });
}
