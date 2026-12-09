import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:memobill/presentation/screens/splash/splash_screen.dart';
import 'package:memobill/presentation/widgets/brand_logo.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('SplashScreen Widget Tests', () {
    testWidgets('renders brand logo, title, and Kenyan localization tagline',
        (WidgetTester tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: SplashScreen(
            autoNavigate: false, // Freeze auto-navigation for visual assertions
          ),
        ),
      );

      await tester.pump();

      // Verify Hero Brand Logo is rendered
      expect(find.byType(BrandLogo), findsOneWidget);

      // Verify App Title
      expect(find.text('Memobill'), findsOneWidget);

      // Verify Kenyan Localization Tagline
      expect(find.text('Personal Finance & Expense Tracker'), findsOneWidget);

      // Verify Kenyan Shilling / Localization Badge
      expect(find.text('🇰🇪 Localized for Kenya • KES'), findsOneWidget);
      expect(find.text('Strict KES Financial Engine'), findsOneWidget);
    });

    testWidgets('executes onComplete callback after duration finishes',
        (WidgetTester tester) async {
      bool completed = false;

      await tester.pumpWidget(
        MaterialApp(
          home: SplashScreen(
            duration: const Duration(milliseconds: 300),
            autoNavigate: true,
            onComplete: () {
              completed = true;
            },
          ),
        ),
      );

      // Before timer expires
      await tester.pump(const Duration(milliseconds: 100));
      expect(completed, isFalse);

      // Advance past duration
      await tester.pump(const Duration(milliseconds: 250));
      expect(completed, isTrue);
    });

    testWidgets('navigates to next route via GoRouter upon splash completion',
        (WidgetTester tester) async {
      final router = GoRouter(
        initialLocation: '/splash',
        routes: [
          GoRoute(
            path: '/splash',
            builder: (context, state) => const SplashScreen(
              duration: Duration(milliseconds: 100),
              nextRoute: '/home',
            ),
          ),
          GoRoute(
            path: '/home',
            builder: (context, state) => const Scaffold(
              body: Text('Main Shell Screen'),
            ),
          ),
        ],
      );

      await tester.pumpWidget(
        MaterialApp.router(
          routerConfig: router,
        ),
      );

      // Initially on Splash
      expect(find.text('Memobill'), findsOneWidget);
      expect(find.text('Main Shell Screen'), findsNothing);

      // Advance timer
      await tester.pump(const Duration(milliseconds: 150));
      await tester.pumpAndSettle();

      // Successfully transitioned to Main Shell
      expect(find.text('Main Shell Screen'), findsOneWidget);
    });
  });
}
