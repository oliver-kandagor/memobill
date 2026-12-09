/// Spacing, radius, and sizing constants following the 4px rhythm
/// and Soft Shell geometry.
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
  static const double radiusNone = 0.0; // Charts, pixel blocks
  static const double radiusXs = 4.0; // Badges, tags
  static const double radiusSm = 8.0; // Text fields, small thumbnails
  static const double radiusMd = 12.0; // Dense cards, keypad keys
  static const double radiusLg = 16.0; // Standard cards, dialogs
  static const double radiusXl = 24.0; // Bottom sheets, navigation pill
  static const double radiusFull = 9999.0; // Stadium buttons, chips, FAB ⊕

  // Layout Dimensions
  static const double touchTargetMin = 48.0;
  static const double buttonHeight = 48.0;
  static const double navBarHeight = 64.0;
  static const double fabSize = 52.0;
}
