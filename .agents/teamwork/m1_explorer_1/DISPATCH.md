# Task Assignment: M1 Explorer 1 — Project Initialization & Dependencies

## Context
Milestone 1: App Foundation, Theme & Brand Integration.
Must initialize a production-ready Flutter app in `/Users/kanda/Music/memobill/` without overwriting `.agents/`, `monsey-claude-html/`, or `memobills_logo.svg`.

## Relevant Files
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/explorer_survey_env/env_report.md`

## Mission
1. Investigate the exact flags for `flutter create` (e.g. `flutter create --org com.memobill --project-name memobill --platforms=android,ios,macos,web .`).
2. Specify exact dependencies in `pubspec.yaml`:
   - `flutter_riverpod: ^2.5.1`
   - `go_router: ^14.2.0`
   - `flutter_svg: ^2.0.10+1`
   - `intl: ^0.19.0`
   - `fl_chart: ^0.68.0`
   - `shared_preferences: ^2.3.2`
   - `sqflite: ^2.3.3`
   - `sqflite_common_ffi: ^2.3.3`
   - `uuid: ^4.4.0`
   - dev_dependencies: `flutter_test`, `flutter_lints: ^3.0.0` or `^4.0.0`, `mocktail: ^1.0.4`
3. Define the asset declaration in `pubspec.yaml` for `assets/images/memobills_logo.svg`.
4. Provide a step-by-step implementation plan for Worker.

## Output
Write findings and recommended implementation plan to `.agents/teamwork/m1_explorer_1/analysis.md` and `handoff.md`.

## 2026-11-02T11:02:51Z
You are teamwork_explorer investigating Milestone 1 (App Foundation, Theme & Brand Integration).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_1
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_1/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Analyze Flutter project initialization requirements and dependencies configuration.
Recommend the exact CLI commands, pubspec.yaml dependencies and versions, asset registrations, and folder setup so the Worker can implement M1 cleanly without errors.
Write your analysis to:
/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_1/analysis.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m1_explorer_1/handoff.md

Send a completion message when finished.
