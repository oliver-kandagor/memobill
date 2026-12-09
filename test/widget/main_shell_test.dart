import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

import 'package:memobill/core/theme/app_theme.dart';
import 'package:memobill/presentation/screens/shell/main_shell.dart';
import 'package:memobill/presentation/screens/entry/transaction_entry_sheet.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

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

    testWidgets(
        'tapping center action button opens modal transaction entry sheet',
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
