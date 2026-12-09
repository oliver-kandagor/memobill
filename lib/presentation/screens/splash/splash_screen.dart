import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_strings.dart';
import '../../widgets/brand_logo.dart';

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
                    AppStrings.appName,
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
                    AppStrings.appTagline,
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
                      AppStrings.kenyanBadge,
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
                      AppStrings.financialEngineNotice,
                      style: TextStyle(
                        fontFamily: 'Inter',
                        fontSize: 11,
                        color: subtitleColor.withAlpha(204),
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
