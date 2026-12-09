# Handoff Report: Milestone 1 Theme & Shell Navigation Architecture

**Agent**: teamwork_explorer (`m1_explorer_3`)  
**Mission**: Analyze and design `AppColors`, `AppTheme`, `MainShell` layout, declarative `go_router` routing, and widget test specifications for Milestone 1.  
**Deliverable Document**: `/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3/analysis.md`  
**Handoff Type**: Hard (Investigation complete and self-contained)  

---

## 1. Observation

1. **Monsey Reference Navigation Architecture**:
   - In `/Users/kanda/Music/memobill/monsey-claude-html/components/navigation/TabBar.jsx`:
     - Lines 5-10:
       ```javascript
       export const DEFAULT_TABS = [
         { value: "home", label: "Tổng quan", icon: "dashboard" },
         { value: "analysis", label: "Phân tích", icon: "chart-bar" },
         { value: "plan", label: "Kế hoạch", icon: "calendar-month" },
         { value: "assets", label: "Tài sản", icon: "buildings" },
       ];
       ```
     - Line 81:
       ```javascript
       gridTemplateColumns: onCenter ? "repeat(" + half + ",1fr) 64px repeat(" + (tabs.length - half) + ",1fr)" : "repeat(" + tabs.length + ",1fr)"
       ```
       Specifies a floating pill navigation bar with 2 tabs left, 64px center action slot for ⊕, and 2 tabs right.
     - Lines 88-105: Center action button with circular geometry, inverse background, and morphing plus icon.
   - In `/Users/kanda/Music/memobill/monsey-claude-html/ui_kits/monsey-full/Shell.jsx`:
     - Line 34: `const TABS = ["home", "analysis", "plan", "assets"];`
     - Line 37: `const SHEETS = ["manual", "walletNew", "budgetNew", "goalNew", "debtNew", "fixedAdd", "assetNew", "wallet"];`
     - Lines 183-189: Re-tapping the active root tab scrolls to the top or resets to tab root.
2. **Color Palette & Semantic Tokens**:
   - In `/Users/kanda/Music/memobill/monsey-claude-html/tokens/colors.css`:
     - Lines 4-15: Grayscale primitive scale (`--black: #000000; --white: #FFFFFF; --gray-50: #F5F5F5; --gray-500: #767676; --gray-800: #262626`).
     - Lines 64-67 (Light mode signals):
       - Positive: text `#0A7A3D`, signal `#12A150`, fill `#0A7A3D`, tint `rgba(18, 161, 80, 0.10)`
       - Negative: text `#D12C2C`, signal `#FF3B30`, fill `#D12C2C`, tint `rgba(255, 59, 48, 0.10)`
       - Warning: text/signal `#8A6100`, fill `#FFC800`, tint `rgba(255, 200, 0, 0.12)`
       - Info/Accent: text/signal `#1F5FE0`, tint `rgba(31, 95, 224, 0.08)`
     - Lines 115-118 (Dark mode signals):
       - Positive: `#3DDC84`, Negative: `#FF5A4F`, Warning: `#FFD60A`, Info: `#5B8CFF`
   - In `/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3/DISPATCH.md`:
     - Lines 14-16: Strict monochrome palette with `#0A0A0A`, `#FFFFFF`, `#E5E5E5` / `#262626`, `#737373`, and 4 semantic signals (`#16A34A`, `#DC2626`, `#EA580C`, `#2563EB`).
3. **Typography & Shape System**:
   - In `/Users/kanda/Music/memobill/monsey-claude-html/tokens/typography.css`:
     - Line 38: `--numeric: tabular-nums slashed-zero;`
   - In `/Users/kanda/Music/memobill/monsey-claude-html/tokens/spacing.css`:
     - Lines 23-30: Soft shell radius tokens (`radiusSm: 8px`, `radiusMd: 12px`, `radiusLg: 16px`, `radiusXl: 24px`, `radiusFull: 9999px`).
4. **Project Requirements & Layout**:
   - In `/Users/kanda/Music/memobill/PROJECT.md`:
     - Lines 8-11: `main_shell.dart` with 4 tabs + Center ⊕ FAB; `go_router` declarative routing; `flutter_riverpod` state management.
     - Lines 21-79: Prescribed file structure with `lib/core/constants/app_colors.dart`, `lib/core/theme/app_theme.dart`, `lib/presentation/screens/shell/main_shell.dart`, and placeholders.
5. **Environment Readiness**:
   - In `/Users/kanda/Music/memobill/.agents/teamwork/explorer_survey_env/env_report.md`:
     - Flutter 3.47.2, Dart 3.13.2, host locale `en-KE`, macOS 15.7.8 x86_64. No initial Flutter files created yet.

---

## 2. Logic Chain

1. **Color Token Mapping**:
   - From Observation 2, Monsey uses a strict monochrome base (95% of UI) with 4 functional signals.
   - The dispatch brief requires: Positive `#16A34A`, Negative `#DC2626`, Warning `#EA580C`, Accent `#2563EB`.
   - In Light Mode ("Paper"), surfaces range from `#FFFFFF` to `#F5F5F5` and `#E5E5E5`. Text is `#0A0A0A` with pivot gray `#737373` passing WCAG AA 4.5:1 contrast.
   - In Dark Mode ("LED"), background is true `#000000` (OLED black), surface elevation is achieved via luminance (`#0E0E0F`, `#18181A`, `#232326`) and subtle borders (`#262626`) with zero drop shadows.
   - To make these 4 semantic signals theme-aware and accessible to Flutter widgets without hardcoding, `SemanticColors extends ThemeExtension<SemanticColors>` is designed.
2. **Typography with Tabular Digits**:
   - From Observation 3, financial ledgers require fixed-width numbers to prevent digit jittering.
   - Flutter's `TextStyle(fontFeatures: [FontFeature.tabularFigures(), FontFeature.slashedZero()])` natively provides OpenType tabular numbers across fonts.
   - `AppTheme.financialStyle()` and `financialFontFeatures` ensure all numerical headers and amounts are rendered with tabular alignment.
3. **Floating Navigation Shell Layout**:
   - From Observation 1, Monsey uses a floating pill navigation container with 4 tabs and a center action button.
   - By structuring `MainShell` with a `SafeArea` and floating pill `Container(height: 64, borderRadius: BorderRadius.circular(9999))` at the bottom, we reproduce the signature Monsey look-and-feel.
   - The Center ⊕ button is an inverse circle (Black with white plus in Light; White with black plus in Dark, 48px diameter) with minimum 48x48 touch target.
   - Tapping ⊕ opens `TransactionEntrySheet` modal bottom sheet with `showModalBottomSheet`.
4. **Stateful Navigation with `go_router`**:
   - From Observation 1 & 4, switching between Home, Analysis, Plan, and Assets must not destroy the scroll position or state.
   - `StatefulShellRoute.indexedStack` with 4 `StatefulShellBranch`es (`/home`, `/analysis`, `/plan`, `/assets`) preserves branch state seamlessly.
   - Top-level `/splash` route renders `SplashScreen` before navigating to `/home`.
   - Riverpod `appRouterProvider` allows injecting router overrides during widget testing.
5. **Widget Test Verification**:
   - Both `test/widget/main_shell_test.dart` and `test/widget/app_theme_test.dart` are designed with complete executable code:
     - Testing 4 tabs presence and navigation switching.
     - Testing Center ⊕ FAB presence, semantics label, and modal sheet invocation.
     - Testing light/dark color definitions, semantic signal tokens, and tabular font features.

---

## 3. Caveats

1. **Custom Font Files (.woff2 vs TTF)**:
   - The reference repo currently includes `.woff2` files in `monsey-claude-html/assets/fonts/`. Flutter web supports web fonts, but Flutter mobile typically requires `.ttf` or `.otf` assets or uses system fonts.
   - *Mitigation*: Our `AppTheme` uses standard Flutter typography with `fontFeatures: [FontFeature.tabularFigures(), FontFeature.slashedZero()]` which works with system fonts and fallback monospace, guaranteeing zero compilation errors even before custom TTF font files are loaded.
2. **Initial Codebase Initialization**:
   - No `pubspec.yaml` exists yet in the workspace root. Explorer 1 is documenting the initialization commands and pubspec configuration.
   - *Mitigation*: The code designs provided in `analysis.md` use only packages specified in `PROJECT.md` (`flutter_riverpod: ^2.5.1`, `go_router: ^14.2.0`).

---

## 4. Conclusion

The architectural designs for `AppColors`, `AppTheme`, `MainShell`, and `go_router` routing are fully finalized and documented in `/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3/analysis.md`. The design faithfully captures the Monsey "soft shell, pixel core" monochrome aesthetic, WCAG AA contrast compliance, the 4 semantic signals, persistent 4-tab shell navigation with center ⊕ FAB, and 100% testable declarative routing.

Worker can implement these specifications directly into:
- `lib/core/constants/app_colors.dart`
- `lib/core/constants/app_spacing.dart`
- `lib/core/theme/semantic_colors.dart`
- `lib/core/theme/app_theme.dart`
- `lib/presentation/screens/shell/main_shell.dart`
- `lib/core/routes/app_router.dart` (or `lib/app.dart`)
- `lib/presentation/screens/home/home_screen.dart` (and placeholder screens)
- `test/widget/app_theme_test.dart`
- `test/widget/main_shell_test.dart`

---

## 5. Verification Method

Once Worker implements the files:

1. **Static Analysis**:
   ```bash
   flutter analyze
   ```
   *Expected Result*: Zero errors and zero warnings.
2. **Widget Tests**:
   ```bash
   flutter test test/widget/main_shell_test.dart
   flutter test test/widget/app_theme_test.dart
   ```
   *Expected Result*: 100% pass rate across all navigation, theme, color, and tabular figure tests.
3. **Invalidation Conditions**:
   - If `AppColors.positive != Color(0xFF16A34A)` or `AppColors.negative != Color(0xFFDC2626)`.
   - If tab switching does not maintain branch state (e.g. using `ShellRoute` instead of `StatefulShellRoute.indexedStack`).
   - If Center FAB does not trigger modal transaction entry.
