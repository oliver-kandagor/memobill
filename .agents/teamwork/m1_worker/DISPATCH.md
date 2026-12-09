# Milestone 1: Worker Implementation Brief

## Objective
Implement Milestone 1 (App Foundation, Theme & Brand Integration):
1. Initialize Flutter project in `/Users/kanda/Music/memobill/` using:
   `flutter create --org com.memobill --project-name memobill --platforms=android,ios,macos,web .`
   (Ensure existing `.agents/`, `PROJECT.md`, `monsey-claude-html/`, and `memobills_logo.svg` are preserved).
2. Configure `pubspec.yaml` with all required dependencies:
   - `flutter_riverpod: ^2.5.1`
   - `go_router: ^14.2.0`
   - `flutter_svg: ^2.0.10+1`
   - `intl: ^0.19.0`
   - `fl_chart: ^0.68.0`
   - `shared_preferences: ^2.3.2`
   - `sqflite: ^2.3.3`
   - `sqflite_common_ffi: ^2.3.3`
   - `path_provider: ^2.1.2`
   - `path: ^1.9.0`
   - `uuid: ^4.4.0`
   - dev_dependencies: `flutter_test`, `flutter_lints: ^3.0.0` (or `^4.0.0`), `mocktail: ^1.0.4`
   - Assets:
     ```yaml
     flutter:
       uses-material-design: true
       assets:
         - assets/images/
     ```
3. Set up brand assets:
   - Create `assets/images/` directory.
   - Copy `memobills_logo.svg` into `assets/images/memobills_logo.svg` (do not delete the root copy).
4. Implement Brand widgets & Splash screen:
   - `lib/presentation/widgets/brand_logo.dart`: Reusable `BrandLogo` and `BrandLockup` with presets (`appBar: 28`, `compact: 32`, `medium: 48`, `large: 72`, `hero: 120`) using `flutter_svg`.
   - `lib/presentation/screens/splash/splash_screen.dart`: Hero logo, "Memobill", Kenyan localization tagline ("Personal Finance & Expense Tracker"), and auto-navigation to `/home`.
5. Implement Monochrome Theme & Navigation Shell:
   - `lib/core/constants/app_colors.dart` & `lib/core/theme/app_theme.dart`: Strict monochrome palette (`#0A0A0A`, `#FFFFFF`, `#E5E5E5`, `#737373`), 4 semantic signals (`#16A34A`, `#DC2626`, `#EA580C`, `#2563EB`), tabular numbers via `FontFeature.tabularFigures()`.
   - `lib/core/routes/app_router.dart`: `go_router` configuration with `/splash` and `StatefulShellRoute.indexedStack` for tabs `/home`, `/analysis`, `/plan`, `/assets`.
   - `lib/presentation/screens/shell/main_shell.dart`: Floating pill bottom navigation bar with 4 tabs and center ⊕ FAB.
   - Placeholders for 4 tab screens (`home_screen.dart`, `analysis_screen.dart`, `plan_screen.dart`, `assets_screen.dart`).
   - `lib/app.dart` and `lib/main.dart` with `ProviderScope`.
6. Automated Tests:
   - `test/widget/brand_logo_test.dart`
   - `test/widget/splash_screen_test.dart`
   - `test/widget/app_theme_test.dart`
   - `test/widget/main_shell_test.dart`
7. Verification:
   - Export `PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"` to avoid system cache permission issues.
   - Run `flutter analyze` and ensure ZERO errors/warnings.
   - Run `flutter test` and ensure 100% pass rate.

## Reference Explorer Reports
- `/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_1/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_2/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3/analysis.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)

## Mandatory Integrity Warning
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.


## 2026-11-02T11:10:47Z
You are teamwork_worker assigned to implement Milestone 1 (App Foundation, Theme & Brand Integration).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m1_worker
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m1_worker/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Also carefully review the three Explorer analysis files:
- /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_1/analysis.md
- /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_2/analysis.md
- /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3/analysis.md

MANDATORY INTEGRITY WARNING:
DO NOT CHEAT. All implementations must be genuine. DO NOT hardcode test results, create dummy/facade implementations, or circumvent the intended task. A teamwork_auditor will independently verify your work. Integrity violations WILL be detected and your work WILL be rejected.

Tasks to implement:
1. Initialize Flutter app:
   `flutter create --org com.memobill --project-name memobill --platforms=android,ios,macos,web .`
   (Preserve .agents, PROJECT.md, monsey-claude-html, and memobills_logo.svg).
2. Configure pubspec.yaml with all dependencies specified in m1_explorer_1 report.
3. Create assets/images/ and copy memobills_logo.svg into assets/images/memobills_logo.svg. Register assets in pubspec.yaml.
4. Implement BrandLogo, BrandLockup, SplashScreen, AppColors, SemanticColors, AppTheme, AppRouter, MainShell, placeholders for 4 tabs, and ProviderScope in main.dart.
5. Implement widget tests in test/widget/ (brand_logo_test.dart, splash_screen_test.dart, app_theme_test.dart, main_shell_test.dart).
6. Crucial environmental rule: export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" when running pub commands and tests to prevent root permission errors.
7. Run `flutter analyze` and ensure zero errors. Run `flutter test` and ensure 100% pass rate.
8. Document all commands and results in your handoff.md.
