# Dispatch Assignment: M2 Challenger 2 (Database & Repository Invariant Stress)

**Target Milestone**: Milestone 2 — Core Financial Engine & Kenyan Localization Models (Iteration 2 Gate)
**Working Directory**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_r2_2`
**Authoritative Request**: `/Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md`
**Project Architecture**: `/Users/kanda/Music/memobill/PROJECT.md`
**Previous Worker Handoff**: `/Users/kanda/Music/memobill/.agents/teamwork/m2_worker_r2/handoff.md`

## Your Task
1. Run the database and repository tests:
   ```bash
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/finance_repository_test.dart
   export PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}" && flutter test test/unit/kenyan_categories_test.dart
   ```
2. Empirically verify:
   - Atomic balance updates on transaction insert, update, and delete.
   - Transfer transactions updating both source and destination balances atomically.
   - Default Kenyan categories and accounts seeded correctly.
3. Deliver your verdict (`APPROVE` or `REJECT`) in `handoff.md` and send a message back.

## 2026-11-02T12:36:00Z
You are M2 DB Invariant Challenger.
Your working directory is /Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_r2_2.
Read /Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_r2_2/DISPATCH.md, /Users/kanda/Music/memobill/.agents/teamwork/ORIGINAL_REQUEST.md, and /Users/kanda/Music/memobill/.agents/teamwork/m2_worker_r2/handoff.md.
Execute repository and category tests (exporting PUB_CACHE="${PUB_CACHE:-$HOME/.pub-cache-user}"). Verify atomic transactions, account balances, and default seed data. Write your verdict (APPROVE or REJECT) in /Users/kanda/Music/memobill/.agents/teamwork/m2_challenger_r2_2/handoff.md. Send a completion message back with your verdict.
