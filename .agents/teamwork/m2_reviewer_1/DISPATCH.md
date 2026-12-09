# Task Assignment: M2 Reviewer 1 — Models, Database & Repository Review

## Objective
Review Milestone 2 implementation:
1. Inspect domain models in `lib/data/models/` (`account_model.dart`, `transaction_model.dart`, `category_model.dart`, `budget_model.dart`, `goal_model.dart`, `monetization_state.dart`). Verify fields, serialization, and invariants.
2. Inspect `DatabaseHelper` in `lib/data/datasources/database_helper.dart` (tables, indexes, foreign keys, transactions, and `sqflite_common_ffi` support).
3. Inspect `FinanceRepository` & `FinanceRepositoryImpl` in `lib/data/repositories/` (atomic balance updates and rollbacks on delete).
4. Inspect Riverpod providers in `lib/presentation/providers/finance_providers.dart`.
5. Execute verification commands:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"
   flutter analyze
   flutter test
   ```
6. Confirm code quality, zero errors, zero warnings.

## Files to inspect
- `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md` (MUST read first)
- `/Users/kanda/Music/memobill/PROJECT.md`
- `/Users/kanda/Music/memobill/.agents/teamwork/m2_worker/handoff.md`

## Output
Write findings to `.agents/teamwork/m2_reviewer_1/review.md` and self-contained `handoff.md` with explicit APPROVE or REQUEST_CHANGES verdict.

## 2026-11-02T12:05:07Z
You are teamwork_reviewer reviewing Milestone 2 (Core Financial Engine & Kenyan Localization Models).
Your working directory is: /Users/kanda/Music/memobill/.agents/teamwork/m2_reviewer_1
Your task dispatch brief is in: /Users/kanda/Music/memobill/.agents/teamwork/m2_reviewer_1/DISPATCH.md

CRITICAL: You MUST read /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md and /Users/kanda/Music/memobill/PROJECT.md before doing anything else.

Inspect the M2 worker handoff (/Users/kanda/Music/memobill/.agents/teamwork/m2_worker/handoff.md) and the code in /Users/kanda/Music/memobill:
- Domain models in lib/data/models/
- DatabaseHelper in lib/data/datasources/database_helper.dart
- FinanceRepository and implementations in lib/data/repositories/
- Riverpod providers in lib/presentation/providers/finance_providers.dart

Run verification:
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter analyze
export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test

Write your review report to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_reviewer_1/review.md
Write your self-contained handoff to:
/Users/kanda/Music/memobill/.agents/teamwork/m2_reviewer_1/handoff.md
Provide an explicit APPROVE or REQUEST_CHANGES verdict in your handoff.

Send a completion message when finished.
