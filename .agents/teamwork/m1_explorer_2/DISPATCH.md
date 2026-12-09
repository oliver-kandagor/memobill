# Task Assignment: M1 Explorer 2 — Brand & Logo Integration

## Context
Milestone 1: App Foundation, Theme & Brand Integration.
Integrating `memobills_logo.svg` into app branding, splash screen, and navigation headers.

## Relevant Files
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/memobills_logo.svg`
- `/Users/kanda/Music/memobill/.agents/teamwork/explorer_survey_env/env_report.md`

## Mission
1. Design the `BrandLogo` reusable widget (`lib/presentation/widgets/brand_logo.dart`):
   - Supports custom dimensions (e.g. 24x24 for app bar, 48x48 for cards, 120x120 for splash).
   - Renders `assets/images/memobills_logo.svg` cleanly via `flutter_svg`.
2. Design the `SplashScreen` (`lib/presentation/screens/splash/splash_screen.dart`):
   - Features `memobills_logo.svg`, app title "Memobill", and Kenyan localization tagline ("Personal Finance & Expense Tracker").
   - Navigates smoothly to main shell.
3. Define the widget tests (`test/widget/brand_logo_test.dart` and `test/widget/splash_screen_test.dart`) to verify that the SVG asset loads and renders without exceptions.

## Output
Write findings and recommendations to `.agents/teamwork/m1_explorer_2/analysis.md` and `handoff.md`.


## 2026-11-02T11:02:58Z
You are teamwork_explorer investigating Milestone 1 (App Foundation, Theme & Brand Integration).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_2
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_2/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Analyze the integration of the brand asset `memobills_logo.svg` into the Flutter app:
1. Moving/copying `memobills_logo.svg` to `assets/images/memobills_logo.svg` and registering it in `pubspec.yaml`.
2. Architecture of reusable `BrandLogo` widget with `flutter_svg`.
3. Architecture of `SplashScreen` showcasing the logo and Kenyan tagline.
4. Widget tests for verifying logo rendering.
Write your analysis to:
/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_2/analysis.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_2/handoff.md

Send a completion message when finished.
