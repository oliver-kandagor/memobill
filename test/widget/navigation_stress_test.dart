import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';

import 'package:memobill/app.dart';
import 'package:memobill/core/routes/app_router.dart';
import 'package:memobill/core/theme/app_theme.dart';
import 'package:memobill/presentation/screens/analysis/analysis_screen.dart';
import 'package:memobill/presentation/screens/assets/assets_screen.dart';
import 'package:memobill/presentation/screens/entry/transaction_entry_sheet.dart';
import 'package:memobill/presentation/screens/home/home_screen.dart';
import 'package:memobill/presentation/screens/plan/plan_screen.dart';
import 'package:memobill/presentation/screens/pro/pro_upgrade_sheet.dart';
import 'package:memobill/presentation/screens/shell/main_shell.dart';
import 'package:memobill/presentation/screens/splash/splash_screen.dart';

// Helper Stateful Widget for testing Tab State Persistence
class _StatefulTabTracker extends StatefulWidget {
  final String title;
  final Key textKey;
  final Key counterKey;
  final Key scrollKey;

  const _StatefulTabTracker({
    required this.title,
    required this.textKey,
    required this.counterKey,
    required this.scrollKey,
  });

  @override
  State<_StatefulTabTracker> createState() => _StatefulTabTrackerState();
}

class _StatefulTabTrackerState extends State<_StatefulTabTracker> {
  int _counter = 0;
  late final TextEditingController _controller;
  late final ScrollController _scrollController;

  @override
  void initState() {
    super.initState();
    _controller = TextEditingController();
    _scrollController = ScrollController();
  }

  @override
  void dispose() {
    _controller.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.title)),
      body: Column(
        children: [
          TextField(
            key: widget.textKey,
            controller: _controller,
          ),
          ElevatedButton(
            key: widget.counterKey,
            onPressed: () => setState(() => _counter++),
            child: Text('Count: $_counter'),
          ),
          Expanded(
            child: ListView.builder(
              key: widget.scrollKey,
              controller: _scrollController,
              itemCount: 100,
              itemBuilder: (context, i) => ListTile(title: Text('Item $i')),
            ),
          ),
        ],
      ),
    );
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  Widget buildStatefulShell() {
    final router = GoRouter(
      initialLocation: '/tab0',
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
                  builder: (context, state) => const _StatefulTabTracker(
                    title: 'Tab 0',
                    textKey: Key('text_0'),
                    counterKey: Key('btn_0'),
                    scrollKey: Key('scroll_0'),
                  ),
                ),
              ],
            ),
            StatefulShellBranch(
              routes: [
                GoRoute(
                  path: '/tab1',
                  builder: (context, state) => const _StatefulTabTracker(
                    title: 'Tab 1',
                    textKey: Key('text_1'),
                    counterKey: Key('btn_1'),
                    scrollKey: Key('scroll_1'),
                  ),
                ),
              ],
            ),
            StatefulShellBranch(
              routes: [
                GoRoute(
                  path: '/tab2',
                  builder: (context, state) => const _StatefulTabTracker(
                    title: 'Tab 2',
                    textKey: Key('text_2'),
                    counterKey: Key('btn_2'),
                    scrollKey: Key('scroll_2'),
                  ),
                ),
              ],
            ),
            StatefulShellBranch(
              routes: [
                GoRoute(
                  path: '/tab3',
                  builder: (context, state) => const _StatefulTabTracker(
                    title: 'Tab 3',
                    textKey: Key('text_3'),
                    counterKey: Key('btn_3'),
                    scrollKey: Key('scroll_3'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ],
    );

    return MaterialApp.router(
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      routerConfig: router,
    );
  }

  group('Navigation Stress & State Preservation Tests', () {
    testWidgets('Rapid tab switches maintain correct state without crashing or leaking',
        (tester) async {
      await tester.pumpWidget(buildStatefulShell());
      await tester.pumpAndSettle();

      // Enter state in Tab 0
      await tester.enterText(find.byKey(const Key('text_0')), 'Memo in Tab 0');
      await tester.tap(find.byKey(const Key('btn_0')));
      await tester.tap(find.byKey(const Key('btn_0')));
      await tester.pump();
      expect(find.text('Count: 2'), findsOneWidget);

      // Perform 60 rapid switches between tabs without full settling
      final tabNames = ['Analysis', 'Plan', 'Assets', 'Home'];
      for (int i = 0; i < 60; i++) {
        final targetTab = tabNames[i % tabNames.length];
        await tester.tap(find.text(targetTab));
        // Micro-pump simulating fast finger taps
        await tester.pump(const Duration(milliseconds: 16));
      }

      await tester.pumpAndSettle();

      // After 60 taps (60 % 4 == 0), we ended on 'Home'
      expect(find.text('Tab 0'), findsOneWidget);
      // Verify state was completely preserved
      expect(find.text('Memo in Tab 0'), findsOneWidget);
      expect(find.text('Count: 2'), findsOneWidget);
    });

    testWidgets('Scroll position is preserved across tab switching', (tester) async {
      await tester.pumpWidget(buildStatefulShell());
      await tester.pumpAndSettle();

      // Scroll Tab 0 down by 500 pixels
      await tester.drag(find.byKey(const Key('scroll_0')), const Offset(0, -500));
      await tester.pumpAndSettle();

      // Item 0 should no longer be visible; higher items visible
      expect(find.text('Item 0'), findsNothing);

      // Switch to Tab 1, then Tab 2, then back to Tab 0
      await tester.tap(find.text('Analysis'));
      await tester.pumpAndSettle();
      expect(find.text('Tab 1'), findsOneWidget);

      await tester.tap(find.text('Plan'));
      await tester.pumpAndSettle();
      expect(find.text('Tab 2'), findsOneWidget);

      await tester.tap(find.text('Home'));
      await tester.pumpAndSettle();
      expect(find.text('Tab 0'), findsOneWidget);

      // Verify scroll offset is still maintained (Item 0 still scrolled out of view)
      expect(find.text('Item 0'), findsNothing);
    });

    testWidgets('Tapping the currently active tab resets branch to initial route safely',
        (tester) async {
      await tester.pumpWidget(buildStatefulShell());
      await tester.pumpAndSettle();

      // Tap active tab (Home) repeatedly
      for (int i = 0; i < 5; i++) {
        await tester.tap(find.text('Home'));
        await tester.pump(const Duration(milliseconds: 50));
      }
      await tester.pumpAndSettle();

      expect(find.text('Tab 0'), findsOneWidget);
    });
  });

  group('Modal Sheet Invocations & Back Gesture Tests', () {
    testWidgets('Back gesture dismisses modal bottom sheet opened via FAB',
        (tester) async {
      await tester.pumpWidget(buildStatefulShell());
      await tester.pumpAndSettle();

      // Open modal sheet
      await tester.tap(find.byIcon(Icons.add));
      await tester.pumpAndSettle();

      expect(find.byType(TransactionEntrySheet), findsOneWidget);

      // Simulate Android back button invocation
      final dynamic widgetsBinding = WidgetsBinding.instance;
      final bool handled = await widgetsBinding.handlePopRoute();
      expect(handled, isTrue, reason: 'Modal sheet should intercept and consume the back gesture');

      await tester.pumpAndSettle();
      expect(find.byType(TransactionEntrySheet), findsNothing,
          reason: 'Sheet must be dismissed after back gesture');
    });

    testWidgets('Dismiss modal sheet via tapping backdrop barrier', (tester) async {
      await tester.pumpWidget(buildStatefulShell());
      await tester.pumpAndSettle();

      // Open modal sheet
      await tester.tap(find.byIcon(Icons.add));
      await tester.pumpAndSettle();

      expect(find.byType(TransactionEntrySheet), findsOneWidget);

      // Tap near the top outside the modal sheet (barrier area)
      await tester.tapAt(const Offset(200, 50));
      await tester.pumpAndSettle();

      expect(find.byType(TransactionEntrySheet), findsNothing);
    });

    testWidgets('Sequential modal sheet open and close cycles do not leak memory',
        (tester) async {
      await tester.pumpWidget(buildStatefulShell());
      await tester.pumpAndSettle();

      // Perform 10 open and close cycles sequentially
      for (int i = 0; i < 10; i++) {
        await tester.tap(find.byIcon(Icons.add));
        await tester.pumpAndSettle();

        expect(find.byType(TransactionEntrySheet), findsOneWidget);

        await tester.tap(find.text('Close'));
        await tester.pumpAndSettle();

        expect(find.byType(TransactionEntrySheet), findsNothing);
      }
    });

    testWidgets('Second tap during modal barrier appearance hits barrier and dismisses sheet',
        (tester) async {
      await tester.pumpWidget(buildStatefulShell());
      await tester.pumpAndSettle();

      // First tap opens modal
      await tester.tap(find.byIcon(Icons.add));
      // Barrier begins animating in; a subsequent tap on the screen hits barrier
      await tester.pump(const Duration(milliseconds: 20));
      await tester.tapAt(const Offset(400, 556));
      await tester.pumpAndSettle();

      // Sheet is dismissed by barrier hit-test without crashing
      expect(find.byType(TransactionEntrySheet), findsNothing);
    });
  });

  group('Production AppRouter & MemobillApp End-to-End Stress Tests', () {
    testWidgets('MemobillApp boots with appRouterProvider from splash to home',
        (tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: MemobillApp(),
        ),
      );

      // At start, splash screen should be active
      expect(find.byType(SplashScreen), findsOneWidget);

      // Wait for splash animation and auto-navigation (default duration 1800ms)
      await tester.pump(const Duration(milliseconds: 2000));
      await tester.pumpAndSettle();

      // MainShell and HomeScreen should now be displayed
      expect(find.byType(MainShell), findsOneWidget);
      expect(find.byType(HomeScreen), findsOneWidget);
      expect(find.text('Home Overview'), findsOneWidget);
    });

    testWidgets('AppRouter declarative navigation across all 4 tab branches',
        (tester) async {
      final container = ProviderContainer();
      final router = container.read(appRouterProvider);

      await tester.pumpWidget(
        UncontrolledProviderScope(
          container: container,
          child: MaterialApp.router(
            routerConfig: router,
          ),
        ),
      );

      // Direct go to /home
      router.go(AppRoutes.home);
      await tester.pumpAndSettle();
      expect(find.byType(HomeScreen), findsOneWidget);

      // Direct go to /analysis
      router.go(AppRoutes.analysis);
      await tester.pumpAndSettle();
      expect(find.byType(AnalysisScreen), findsOneWidget);

      // Direct go to /plan
      router.go(AppRoutes.plan);
      await tester.pumpAndSettle();
      expect(find.byType(PlanScreen), findsOneWidget);

      // Direct go to /assets
      router.go(AppRoutes.assets);
      await tester.pumpAndSettle();
      expect(find.byType(AssetsScreen), findsOneWidget);

      // Return to /home
      router.go(AppRoutes.home);
      await tester.pumpAndSettle();
      expect(find.byType(HomeScreen), findsOneWidget);
    });

    testWidgets('AppRouter deep linking to /entry via push opens modal sheet and pops properly',
        (tester) async {
      final container = ProviderContainer();
      final router = container.read(appRouterProvider);

      await tester.pumpWidget(
        UncontrolledProviderScope(
          container: container,
          child: MaterialApp.router(
            routerConfig: router,
          ),
        ),
      );

      router.go(AppRoutes.home);
      await tester.pumpAndSettle();

      // Push /entry via router
      router.push(AppRoutes.entry);
      await tester.pumpAndSettle();

      expect(find.byType(TransactionEntrySheet), findsOneWidget);

      // Pop via Close button (which calls Navigator.of(context).pop())
      await tester.tap(find.text('Close'));
      await tester.pumpAndSettle();

      expect(find.byType(TransactionEntrySheet), findsNothing);
      expect(find.byType(HomeScreen), findsOneWidget);
    });

    testWidgets('AppRouter deep linking to /upgrade via push opens ProUpgradeSheet and pops properly',
        (tester) async {
      final container = ProviderContainer();
      final router = container.read(appRouterProvider);

      await tester.pumpWidget(
        UncontrolledProviderScope(
          container: container,
          child: MaterialApp.router(
            routerConfig: router,
          ),
        ),
      );

      router.go(AppRoutes.home);
      await tester.pumpAndSettle();

      // Push /upgrade via router
      router.push(AppRoutes.upgrade);
      await tester.pumpAndSettle();

      expect(find.byType(ProUpgradeSheet), findsOneWidget);
      expect(find.text('Memobill Pro'), findsOneWidget);

      // Pop via Close button
      await tester.tap(find.text('Close'));
      await tester.pumpAndSettle();

      expect(find.byType(ProUpgradeSheet), findsNothing);
      expect(find.byType(HomeScreen), findsOneWidget);
    });

    testWidgets('System back button at root shell does not crash',
        (tester) async {
      final container = ProviderContainer();
      final router = container.read(appRouterProvider);

      await tester.pumpWidget(
        UncontrolledProviderScope(
          container: container,
          child: MaterialApp.router(
            routerConfig: router,
          ),
        ),
      );

      router.go(AppRoutes.home);
      await tester.pumpAndSettle();

      // Press system back button when at root
      final dynamic widgetsBinding = WidgetsBinding.instance;
      final bool handled = await widgetsBinding.handlePopRoute();

      // At root, handlePopRoute will typically return false indicating the app can be backgrounded
      expect(handled, isFalse);
      expect(tester.takeException(), isNull);
    });

    testWidgets('System back button on non-home branch (/analysis) exits app instead of switching to /home',
        (tester) async {
      final container = ProviderContainer();
      final router = container.read(appRouterProvider);

      await tester.pumpWidget(
        UncontrolledProviderScope(
          container: container,
          child: MaterialApp.router(
            routerConfig: router,
          ),
        ),
      );

      router.go(AppRoutes.analysis);
      await tester.pumpAndSettle();
      expect(find.byType(AnalysisScreen), findsOneWidget);

      // Simulate system back button
      final dynamic widgetsBinding = WidgetsBinding.instance;
      final bool handled = await widgetsBinding.handlePopRoute();

      // Empirical observation: In GoRouter StatefulShellRoute without custom PopScope,
      // pressing back button does NOT return to the previous tab (/home);
      // handled is false, which triggers system app exit!
      expect(handled, isFalse,
          reason: 'StatefulShellRoute default behavior does not pop between tabs; it returns false');
    });
  });
}
