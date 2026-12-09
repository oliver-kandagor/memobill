# Dispatch Assignment: M3 Explorer 1 (Home Dashboard & Safe-to-Spend Widget)

**Target Milestone**: Milestone 3 — Financial UI Views, Screens & Workflows
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/m3_explorer_1`
**Authoritative Request**: `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md`
**Project Architecture**: `/Users/kanda/Music/memobill/PROJECT.md`
**Reference Spec**: `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md`
**Kenya Spec**: `/Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_kenya/kenya_monetization_spec.md`

## Your Task
1. Explore and plan the complete implementation for **Feature 11 (Home Dashboard View)**:
   - Header with `BrandLogo` and Net Worth / Total Balance in KES.
   - Quick Account Chips / Cards (M-Pesa with Fuliza indicator, Equity Bank, Cash, Stima Sacco) showing balances formatted in KES.
   - Safe-to-Spend 20-Block Pacing Widget (`lib/presentation/widgets/safe_to_spend_card.dart`):
     * Visual 20-block bar (2 rows of 10 or 1 row of 20) with active/inactive block states.
     * Displays daily discretionary allowance, spent today, and pacing status (e.g., On Track, Warning, Over Budget).
   - Recent Transactions Feed:
     * List of recent transactions with category icons, account tags, formatted signed KES amounts (`+KES 5,000.00`, `−KES 1,200.00`).
     * Tap to view/edit, swipe/action to delete.
     * Empty state with helpful prompt when no transactions exist.
2. Inspect existing Riverpod providers in `lib/presentation/providers/finance_providers.dart`:
   - Identify what state is provided and what additional providers or state notifiers are needed for Home screen reactivity.
3. Recommend exact widget structure, files to create/modify, and widget test specifications (`test/widget/home_screen_test.dart`).
4. Write your comprehensive exploration report in `handoff.md` and send a message back.


## 2026-11-02T12:49:02Z
You are M3 Home & State Explorer.
Your working directory is /Users/kanda/Music/memobill/.agents/teamwork/m3_explorer_1.
Read /Users/kanda/Music/memobill/.agents/teamwork/m3_explorer_1/DISPATCH.md, /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md, /Users/kanda/Music/memobill/PROJECT.md, /Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_ref/reference_spec.md, and /Users/kanda/Music/memobill/.agents/teamwork/spec_miner_survey_kenya/kenya_monetization_spec.md.
Investigate and design the Home Dashboard View (Feature 11), BrandLogo integration, Account cards (with Fuliza indicators), Safe-to-Spend 20-block widget, recent transactions feed, and Riverpod state wiring.
Write your detailed report in /Users/kanda/Music/memobill/.agents/teamwork/m3_explorer_1/handoff.md and send a message back when complete.
