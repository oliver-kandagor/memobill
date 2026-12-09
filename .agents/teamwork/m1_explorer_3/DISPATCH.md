# Task Assignment: M1 Explorer 3 — Monochrome Theme & Shell Navigation

## Context
Milestone 1: App Foundation, Theme & Brand Integration.
Adapting the minimalist monochrome design system ("soft shell, pixel core") and setting up the 4-tab shell navigation.

## Relevant Files
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md`

## Mission
1. Design `AppTheme` and `AppColors` (`lib/core/theme/app_theme.dart` and `lib/core/constants/app_colors.dart`):
   - Strict monochrome palette: black (`#0A0A0A`), crisp white (`#FFFFFF`), borders (`#E5E5E5` / `#262626`), muted text (`#737373`).
   - 4 semantic signals: positive/income (`#16A34A`), expense/negative (`#DC2626`), warning/budget alert (`#EA580C`), accent/action (`#2563EB`).
   - Clean typography with tabular figures for numbers.
2. Design `MainShell` navigation (`lib/presentation/screens/shell/main_shell.dart`):
   - 4 primary tabs: Home, Analysis, Plan, Assets.
   - Persistent bottom navigation bar with icons and labels.
   - Center floating action button ⊕ for quick capture.
3. Design routing architecture using `go_router` (`lib/app.dart` or `lib/core/routes/app_router.dart`).
4. Define widget tests (`test/widget/main_shell_test.dart`) verifying tab navigation and FAB presence.

## Output
Write findings and recommendations to `.agents/teamwork/m1_explorer_3/analysis.md` and `handoff.md`.


## 2026-11-02T11:03:05Z
You are teamwork_explorer investigating Milestone 1 (App Foundation, Theme & Brand Integration).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Analyze the theme and navigation shell for Milestone 1:
1. Design `AppTheme` and `AppColors` adhering to the minimalist monochrome design system ("soft shell, pixel core") with 4 semantic signals.
2. Design `MainShell` layout with 4 primary tabs (Home, Analysis, Plan, Assets) and center floating action button ⊕.
3. Design declarative routing via `go_router` supporting both splash, shell, and placeholders for future sheets.
4. Define test plan for widget testing the navigation shell and theme.
Write your analysis to:
/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3/analysis.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_3/handoff.md

Send a completion message when finished.
