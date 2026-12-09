import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import '../../core/constants/app_strings.dart';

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
  static const String defaultAssetPath = AppStrings.logoAssetPath;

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

    return svgContent;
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
      Text(AppStrings.appName, style: textStyle ?? defaultStyle),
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
