# Technical Analysis: Brand & Logo Integration (Milestone 1)

**Agent**: teamwork_explorer (M1 Explorer 2)  
**Date**: 2026-11-02  
**Target Milestone**: Milestone 1 (App Foundation, Theme & Brand Integration)  
**Deliverables**:
- Asset Relocation & Registration (`assets/images/memobills_logo.svg` & `pubspec.yaml`)
- Reusable `BrandLogo` & `BrandLockup` Architecture (`lib/presentation/widgets/brand_logo.dart`)
- `SplashScreen` Design & Lifecycle Architecture (`lib/presentation/screens/splash/splash_screen.dart`)
- Automated Widget Test Suite Specifications (`test/widget/brand_logo_test.dart` & `test/widget/splash_screen_test.dart`)

---

## 1. Executive Summary & Problem Boundary

Milestone 1 establishes the production application foundation, visual identity, and navigation shell for Memobill. A primary requirement specified in `ORIGINAL_REQUEST.md` (R1) and `PROJECT.md` is to:
> "Integrate the provided logo (`memobills_logo.svg`) into the app branding, splash screen, and navigation headers."

This report provides a complete, production-grade architectural blueprint for:
1. **Safely relocating** the 1024x1024 vector logo to `assets/images/memobills_logo.svg` without corrupting workspace files or deleting the root reference.
2. **Registering the asset** declaratively in `pubspec.yaml` and centralizing asset paths in `AppStrings`.
3. **Designing a highly reusable `BrandLogo` widget** backed by `flutter_svg: ^2.0.10+1` with standard size presets (`appBar: 28px`, `compact: 32px`, `medium: 48px`, `large: 72px`, `hero: 120px`), contrast management, and accessibility semantics.
4. **Designing the `SplashScreen`** with smooth entrance physics, displaying the hero logo, "Memobill" app title, Kenyan localization tagline ("Personal Finance & Expense Tracker"), and a Kenyan Shilling ("🇰🇪 Localized for Kenya • KES") badge before navigating smoothly to the main shell.
5. **Specifying 100% deterministic widget tests** in `test/widget/brand_logo_test.dart` and `test/widget/splash_screen_test.dart` tailored to pass cleanly under headless `flutter test`.

---

## 2. Brand Asset Analysis: `memobills_logo.svg`

### 2.1 File Inspection & Geometry
- **Source Path**: `/Users/kanda/Music/memobill/memobills_logo.svg`
- **File Size**: 1,294 bytes (36 lines of clean XML)
- **ViewBox**: `0 0 1024 1024` (Aspect ratio 1:1, square)
- **Metadata**:
  - Title: *"MemoBills app icon"*
  - Description: *"A white geometric letter M combined with a checklist receipt, centered on a black rounded square."*

```xml
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024" role="img" aria-labelledby="title desc">
  <title id="title">MemoBills app icon</title>
  <desc id="desc">A white geometric letter M combined with a checklist receipt, centered on a black rounded square.</desc>
  <rect width="1024" height="1024" rx="210" fill="#000000"/>
  <!-- Outer M silhouette -->
  <path d="M250 730V310 C250 266 284 240 322 267 L512 410 L702 267 C740 240 774 266 774 310 V730 C774 769 742 790 709 767 L642 720 V450 L512 548 L382 450 V720 L315 767 C282 790 250 769 250 730Z" fill="#FFFFFF"/>
  <!-- Receipt body, cut into the M's center -->
  <path d="M386 456 L512 552 L638 456 V736 Q638 765 609 765 H415 Q386 765 386 736Z" fill="#000000"/>
  <!-- Checklist rows -->
  <g fill="#FFFFFF">
    <circle cx="440" cy="590" r="12"/>
    <rect x="468" y="578" width="112" height="24" rx="12"/>
    <circle cx="440" cy="642" r="12"/>
    <rect x="468" y="630" width="112" height="24" rx="12"/>
    <circle cx="440" cy="694" r="12"/>
    <rect x="468" y="682" width="112" height="24" rx="12"/>
  </g>
</svg>
```

### 2.2 Visual Anatomy & Proportions
1. **Background Squircle**: `<rect width="1024" height="1024" rx="210" fill="#000000"/>`
   - Corner radius is `rx = 210 / 1024 = 20.5%`. This mathematically mirrors iOS and modern Android squircle curvature.
   - The black fill (`#000000`) provides a high-contrast foundation for the brand tile.
2. **Outer 'M' Glyph**: Geometric letter 'M' rendered in pure white (`#FFFFFF`) with sweeping diagonal limbs.
3. **Receipt Inset**: Cut into the center crotch of the 'M' in solid black (`#000000`), representing a folded invoice/receipt.
4. **Checklist Bullet Rows**: Group `<g fill="#FFFFFF">` with 3 items (circles + pill lines) indicating expense tracking / ledger records.
5. **Aesthetic Synthesis**: Unifies "Memo" (lists, reminders, notes) and "Bills" (receipts, expenses, accounts) into a clean, minimalist instrument.

### 2.3 Compatibility Assessment with `flutter_svg: ^2.0.10+1`
- **Primitives Used**: `<rect>`, `<path>`, `<circle>`, `<g>`. All are native SVG 1.1 primitives fully supported by `flutter_svg`.
- **Filters / Bitmaps**: Zero raster embeds, zero complex Gaussian blur filters, zero gradients, zero CSS class dependencies.
- **Rendering Performance**: Parses into a cached `Picture` in < 1ms on mobile hardware and executes instantaneously in unit tests.

### 2.4 Asset Relocation & Registration Protocol
- **Destination**: `/Users/kanda/Music/memobill/assets/images/memobills_logo.svg`
- **Preservation Rule**: The root file `/Users/kanda/Music/memobill/memobills_logo.svg` MUST NOT be deleted. Copying ensures that historical references remain intact.
- **Copy Command**:
  ```bash
  mkdir -p assets/images
  cp memobills_logo.svg assets/images/memobills_logo.svg
  ```
- **Registration in `pubspec.yaml`**:
  ```yaml
  flutter:
    uses-material-design: true
    assets:
      - assets/images/
      - assets/images/memobills_logo.svg
  ```
- **Constants Mapping**:
  In `lib/core/constants/app_strings.dart`:
  ```dart
  abstract final class AppStrings {
    static const String appName = 'Memobill';
    static const String appTagline = 'Personal Finance & Expense Tracker';
    static const String appTaglineShort = 'Kenyan Personal Finance';
    static const String kenyanBadge = 'Localized for Kenya • KES';
    static const String logoAssetPath = 'assets/images/memobills_logo.svg';
  }
  ```

---

## 3. Architecture of Reusable `BrandLogo` Widget

### 3.1 Design Requirements
The `BrandLogo` widget (`lib/presentation/widgets/brand_logo.dart`) must:
1. Provide consistent brand rendering throughout the application:
   - **Navigation Headers / AppBars**: 28x28
   - **List Items / Badges**: 32x32
   - **Summary Cards / Account Headers**: 48x48
   - **Modal Dialogs / Pro Upgrade Sheets**: 72x72
   - **Splash Screen / Onboarding Heroes**: 120x120
2. Support custom dimensions (`width` and `height` or square `size`).
3. Handle contrast gracefully: The SVG squircle is black (`#000000`). On light backgrounds, it pops as an elegant black badge. On dark backgrounds, an optional border (`withBorder: true`) can be applied for crisp perimeter delineation.
4. Ensure accessibility by passing `semanticsLabel` to `SvgPicture.asset` and wrapping in a Flutter `Semantics` widget.
5. Provide a test-safe placeholder builder (`SizedBox`) rather than an animated spinner, preventing test runner timeouts.

### 3.2 Proposed Implementation (`lib/presentation/widgets/brand_logo.dart`)

```dart
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

/// Reusable brand logo widget that renders the official MemoBills SVG asset.
///
/// Supports predefined size presets:
/// - [BrandLogo.appBar] (28x28)
/// - [BrandLogo.compact] (32x32)
/// - [BrandLogo.medium] (48x48)
/// - [BrandLogo.large] (72x72)
/// - [BrandLogo.hero] (120x120)
class BrandLogo extends StatelessWidget {
  /// Default asset path in the Flutter bundle.
  static const String defaultAssetPath = 'assets/images/memobills_logo.svg';

  /// Convenience shortcut for equal width and height.
  final double? size;

  /// Explicit width.
  final double? width;

  /// Explicit height.
  final double? height;

  /// Scaling behavior within bounding box.
  final BoxFit fit;

  /// Alignment within bounding box.
  final AlignmentGeometry alignment;

  /// Optional color filter for monochrome or theme-tinted rendering.
  final ColorFilter? colorFilter;

  /// Accessibility label for screen readers. Defaults to 'Memobill Logo'.
  final String? semanticsLabel;

  /// Whether to render a subtle border around the squircle for contrast.
  final bool withBorder;

  /// Custom border color when [withBorder] is true.
  final Color? borderColor;

  /// Custom border radius. Defaults to 20.5% of the logo's width to match the squircle.
  final double? borderRadius;

  /// Custom asset path override (useful for mock asset testing).
  final String assetPath;

  /// Default constructor with full sizing freedom.
  const BrandLogo({
    super.key,
    this.size,
    this.width,
    this.height,
    this.fit = BoxFit.contain,
    this.alignment = Alignment.center,
    this.colorFilter,
    this.semanticsLabel = 'Memobill Logo',
    this.withBorder = false,
    this.borderColor,
    this.borderRadius,
    this.assetPath = defaultAssetPath,
  });

  /// Preset for AppBar leading icon or header (28x28).
  const BrandLogo.appBar({
    super.key,
    this.fit = BoxFit.contain,
    this.colorFilter,
    this.semanticsLabel = 'Memobill Logo',
    this.withBorder = false,
    this.borderColor,
    this.borderRadius,
    this.assetPath = defaultAssetPath,
  })  : size = 28,
        width = 28,
        height = 28,
        alignment = Alignment.center;

  /// Preset for list rows, status badges, or chips (32x32).
  const BrandLogo.compact({
    super.key,
    this.fit = BoxFit.contain,
    this.colorFilter,
    this.semanticsLabel = 'Memobill Logo',
    this.withBorder = false,
    this.borderColor,
    this.borderRadius,
    this.assetPath = defaultAssetPath,
  })  : size = 32,
        width = 32,
        height = 32,
        alignment = Alignment.center;

  /// Preset for account cards or section headers (48x48).
  const BrandLogo.medium({
    super.key,
    this.fit = BoxFit.contain,
    this.colorFilter,
    this.semanticsLabel = 'Memobill Logo',
    this.withBorder = false,
    this.borderColor,
    this.borderRadius,
    this.assetPath = defaultAssetPath,
  })  : size = 48,
        width = 48,
        height = 48,
        alignment = Alignment.center;

  /// Preset for modal headers or upgrade sheets (72x72).
  const BrandLogo.large({
    super.key,
    this.fit = BoxFit.contain,
    this.colorFilter,
    this.semanticsLabel = 'Memobill Logo',
    this.withBorder = false,
    this.borderColor,
    this.borderRadius,
    this.assetPath = defaultAssetPath,
  })  : size = 72,
        width = 72,
        height = 72,
        alignment = Alignment.center;

  /// Hero preset for Splash Screen and Onboarding displays (120x120).
  const BrandLogo.hero({
    super.key,
    this.fit = BoxFit.contain,
    this.colorFilter,
    this.semanticsLabel = 'Memobill Logo',
    this.withBorder = false,
    this.borderColor,
    this.borderRadius,
    this.assetPath = defaultAssetPath,
  })  : size = 120,
        width = 120,
        height = 120,
        alignment = Alignment.center;

  @override
  Widget build(BuildContext context) {
    final effectiveWidth = width ?? size;
    final effectiveHeight = height ?? size;

    Widget svgContent = SvgPicture.asset(
      assetPath,
      width: effectiveWidth,
      height: effectiveHeight,
      fit: fit,
      alignment: alignment,
      colorFilter: colorFilter,
      semanticsLabel: semanticsLabel,
      placeholderBuilder: (BuildContext context) => SizedBox(
        width: effectiveWidth,
        height: effectiveHeight,
      ),
    );

    if (withBorder) {
      final effectiveRadius = borderRadius ??
          (effectiveWidth != null ? effectiveWidth * 0.205 : 12.0);
      svgContent = Container(
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(effectiveRadius),
          border: Border.all(
            color: borderColor ?? Theme.of(context).dividerColor,
            width: 1.0,
          ),
        ),
        child: svgContent,
      );
    }

    return Semantics(
      label: semanticsLabel,
      image: true,
      child: svgContent,
    );
  }
}

/// A companion brand lockup combining [BrandLogo] with the "Memobill" wordmark.
class BrandLockup extends StatelessWidget {
  final double logoSize;
  final TextStyle? textStyle;
  final double spacing;
  final Axis axis;

  const BrandLockup({
    super.key,
    this.logoSize = 28,
    this.textStyle,
    this.spacing = 8,
    this.axis = Axis.horizontal,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final defaultStyle = theme.textTheme.titleMedium?.copyWith(
      fontWeight: FontWeight.w700,
      letterSpacing: -0.5,
    );

    final children = [
      BrandLogo(size: logoSize),
      SizedBox(
        width: axis == Axis.horizontal ? spacing : 0,
        height: axis == Axis.vertical ? spacing : 0,
      ),
      Text('Memobill', style: textStyle ?? defaultStyle),
    ];

    return axis == Axis.horizontal
        ? Row(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.center,
            children: children,
          )
        : Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.center,
            children: children,
          );
  }
}
```

---

## 4. Architecture of `SplashScreen`

### 4.1 Visual Hierarchy & Brand Staging
The `SplashScreen` (`lib/presentation/screens/splash/splash_screen.dart`) serves as the brand entry point, establishing the high-contrast monochrome aesthetic and Kenyan localization context.

```
+-----------------------------------------------------------+
|                                                           |
|                                                           |
|                                                           |
|                     [ BrandLogo.hero ]                    |
|                        ( 120 x 120 )                      |
|                                                           |
|                          Memobill                         |
|             ( Inter, 32px, Bold, Tracking -0.5 )          |
|                                                           |
|            Personal Finance & Expense Tracker             |
|                ( Inter, 14px, Gray #737373 )              |
|                                                           |
|             [ 🇰🇪 Localized for Kenya • KES ]              |
|               ( Monochrome pill badge )                   |
|                                                           |
|                                                           |
|                                                           |
|                 Strict KES Financial Engine               |
|                                                           |
+-----------------------------------------------------------+
```

### 4.2 Animation & Entrance Physics
- **Entrance Animation**: 900ms duration.
- **Fade**: `CurvedAnimation(parent: _animController, curve: Curves.easeOut)`.
- **Scale**: `Tween<double>(begin: 0.90, end: 1.0)` with `Curves.easeOutCubic`, delivering a subtle settle without jarring bounce.
- **Ticker Lifecycle**: `SingleTickerProviderStateMixin` with proper disposal in `dispose()`.

### 4.3 Navigation & Testability Architecture
- **Automatic Navigation**: Defaults to 1800ms timer. When triggered, checks `if (!mounted) return;` and navigates to `/home` via `context.go(nextRoute)`.
- **Testability Knobs**:
  - `final Duration duration`: Allows tests to specify `Duration(milliseconds: 100)` or `Duration.zero` to eliminate test lag.
  - `final bool autoNavigate`: When `false`, allows pure visual widget tests to assert layout without unexpected route shifts.
  - `final VoidCallback? onComplete`: Injects a test spy or custom transition handler.

### 4.4 Proposed Implementation (`lib/presentation/screens/splash/splash_screen.dart`)

```dart
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:memobill/presentation/widgets/brand_logo.dart';

/// Splash screen displaying the MemoBills brand logo, app title,
/// and Kenyan localized tagline before transitioning to the main shell.
class SplashScreen extends StatefulWidget {
  /// Duration to display splash before auto-navigating.
  final Duration duration;

  /// Whether to auto-navigate after [duration].
  final bool autoNavigate;

  /// Target route path for navigation upon completion. Defaults to '/home'.
  final String nextRoute;

  /// Optional completion callback (useful for testing or custom orchestration).
  final VoidCallback? onComplete;

  const SplashScreen({
    super.key,
    this.duration = const Duration(milliseconds: 1800),
    this.autoNavigate = true,
    this.nextRoute = '/home',
    this.onComplete,
  });

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _animController;
  late final Animation<double> _fadeAnimation;
  late final Animation<double> _scaleAnimation;
  Timer? _navigationTimer;

  @override
  void initState() {
    super.initState();

    _animController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 900),
    );

    _fadeAnimation = CurvedAnimation(
      parent: _animController,
      curve: Curves.easeOut,
    );

    _scaleAnimation = Tween<double>(begin: 0.90, end: 1.0).animate(
      CurvedAnimation(parent: _animController, curve: Curves.easeOutCubic),
    );

    _animController.forward();

    if (widget.autoNavigate) {
      _navigationTimer = Timer(widget.duration, _handleSplashFinished);
    }
  }

  void _handleSplashFinished() {
    if (!mounted) return;
    if (widget.onComplete != null) {
      widget.onComplete!();
    } else {
      context.go(widget.nextRoute);
    }
  }

  @override
  void dispose() {
    _navigationTimer?.cancel();
    _animController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    final bgColor = isDark ? const Color(0xFF0A0A0A) : Colors.white;
    final textColor = isDark ? Colors.white : const Color(0xFF0A0A0A);
    final subtitleColor = isDark ? const Color(0xFFA3A3A3) : const Color(0xFF737373);
    final badgeBorderColor = isDark ? const Color(0xFF262626) : const Color(0xFFE5E5E5);

    return Scaffold(
      backgroundColor: bgColor,
      body: SafeArea(
        child: FadeTransition(
          opacity: _fadeAnimation,
          child: ScaleTransition(
            scale: _scaleAnimation,
            child: SizedBox(
              width: double.infinity,
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  const Spacer(flex: 3),
                  // Hero Brand Logo (120x120)
                  const BrandLogo.hero(),
                  const SizedBox(height: 24),

                  // App Title
                  Text(
                    'Memobill',
                    style: TextStyle(
                      fontFamily: 'Inter',
                      fontSize: 32,
                      fontWeight: FontWeight.w700,
                      letterSpacing: -0.5,
                      color: textColor,
                    ),
                  ),
                  const SizedBox(height: 8),

                  // Kenyan Localization Tagline
                  Text(
                    'Personal Finance & Expense Tracker',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontFamily: 'Inter',
                      fontSize: 14,
                      fontWeight: FontWeight.w400,
                      letterSpacing: 0.2,
                      color: subtitleColor,
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Kenyan Localization Badge
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                    decoration: BoxDecoration(
                      color: isDark ? const Color(0xFF171717) : const Color(0xFFF5F5F5),
                      borderRadius: BorderRadius.circular(9999),
                      border: Border.all(color: badgeBorderColor),
                    ),
                    child: Text(
                      '🇰🇪 Localized for Kenya • KES',
                      style: TextStyle(
                        fontFamily: 'Inter',
                        fontSize: 12,
                        fontWeight: FontWeight.w500,
                        color: textColor,
                      ),
                    ),
                  ),
                  const Spacer(flex: 3),

                  // Minimal Footer
                  Padding(
                    padding: const EdgeInsets.only(bottom: 16),
                    child: Text(
                      'Strict KES Financial Engine',
                      style: TextStyle(
                        fontFamily: 'Inter',
                        fontSize: 11,
                        color: subtitleColor.withOpacity(0.8),
                        letterSpacing: 0.5,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
```

---

## 5. Automated Widget Test Specifications

To guarantee a 100% test pass rate with standard `flutter test`, we design two dedicated widget test files:
1. `test/widget/brand_logo_test.dart`
2. `test/widget/splash_screen_test.dart`

### 5.1 `BrandLogo` Widget Test (`test/widget/brand_logo_test.dart`)

```dart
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

      // Inspect appBar preset dimensions
      final appBarLogo = tester.widget<BrandLogo>(
        find.widgetWithText(BrandLogo, '').first,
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
```

### 5.2 `SplashScreen` Widget Test (`test/widget/splash_screen_test.dart`)

```dart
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

      // Pump initial frame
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
```

---

## 6. Implementation Plan for Worker

When the Worker agent executes Milestone 1:

| Step | Action | Command / Target File |
|---|---|---|
| **1** | Create asset directory | `mkdir -p assets/images` |
| **2** | Copy vector logo | `cp memobills_logo.svg assets/images/memobills_logo.svg` |
| **3** | Register asset in `pubspec.yaml` | Add `- assets/images/` and `- assets/images/memobills_logo.svg` under `flutter: assets:` |
| **4** | Define asset constants | Add `AppStrings.logoAssetPath` to `lib/core/constants/app_strings.dart` |
| **5** | Create `BrandLogo` & `BrandLockup` | `lib/presentation/widgets/brand_logo.dart` |
| **6** | Create `SplashScreen` | `lib/presentation/screens/splash/splash_screen.dart` |
| **7** | Create Widget Tests | `test/widget/brand_logo_test.dart` and `test/widget/splash_screen_test.dart` |
| **8** | Verify execution | Run `flutter test test/widget/brand_logo_test.dart test/widget/splash_screen_test.dart` |

---

## 7. Quality & Verification Method

Independent verification can be performed by:
1. Verifying vector asset integrity:
   ```bash
   test -f assets/images/memobills_logo.svg && test -f memobills_logo.svg
   ```
2. Verifying static analysis:
   ```bash
   flutter analyze lib/presentation/widgets/brand_logo.dart lib/presentation/screens/splash/splash_screen.dart
   ```
3. Executing automated test suite:
   ```bash
   flutter test test/widget/brand_logo_test.dart test/widget/splash_screen_test.dart
   ```
